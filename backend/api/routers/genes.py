from fastapi import APIRouter, HTTPException, Query, UploadFile, File
from pydantic import BaseModel
from typing import Optional
import io
import pandas as pd
import re

# We will import the existing services for now
import ncbi_service
import advanced_seq_service
import advanced_tools
import primer_designer

router = APIRouter(prefix="/api/genes", tags=["Genes"])

@router.get("/search")
def search_genes(q: str = Query(..., min_length=1), field: str = Query("all")):
    try:
        genes = ncbi_service.search_genes(q, field)
        for g in genes:
            if "ncbi_url" not in g:
                g["ncbi_url"] = f"https://www.ncbi.nlm.nih.gov/gene/{g.get('uid', '')}"
        return genes
    except Exception as e:
        return [{
            "uid": q,
            "name": f"Gene {q}",
            "description": f"Lỗi tìm kiếm NCBI: {str(e)[:80]}...",
            "organism": {"scientificname": "Unknown"}
        }]

@router.get("/all")
def get_all_genes(page: int = 1, limit: int = 50):
    try:
        data = ncbi_service.get_popular_genes(limit)
        if "genes" in data:
            for g in data["genes"]:
                if "ncbi_url" not in g:
                    g["ncbi_url"] = f"https://www.ncbi.nlm.nih.gov/gene/{g.get('uid', '')}"
        return data
    except Exception as e:
        return {"total": 0, "page": page, "limit": limit, "genes": []}

@router.get("/{gene_id}/fasta")
def get_gene_fasta(gene_id: str):
    try:
        return ncbi_service.get_fasta(gene_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{gene_id}/analyze")
def analyze_gene_sequence(gene_id: str):
    try:
        fasta_data = ncbi_service.get_fasta(gene_id)
        fasta_text = fasta_data["fasta"]
        
        if '\\n' in fasta_text and '\n' not in fasta_text:
            lines = fasta_text.strip().split('\\n')
        else:
            lines = fasta_text.strip().split('\n')
        
        header = lines[0]
        sequence = "".join(lines[1:]).replace(" ", "").replace("\r", "").replace("\\r", "").upper()
        sequence = re.sub(r'[^A-Z]', '', sequence)
        
        result = advanced_seq_service.analyze_sequence(sequence, gene_id, header)
        result["accession"] = fasta_data.get("accession")
        result["chr_start"] = fasta_data.get("chr_start")
        result["chr_stop"] = fasta_data.get("chr_stop")
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/analyze")
async def analyze_gene_file(file: UploadFile = File(...)):
    if not file.filename.endswith(('.csv', '.xlsx', '.xls')):
        raise HTTPException(status_code=400, detail="Chỉ hỗ trợ định dạng CSV hoặc Excel (.xlsx, .xls)")

    try:
        contents = await file.read()
        if file.filename.endswith('.csv'):
            df = pd.read_csv(io.BytesIO(contents))
        else:
            df = pd.read_excel(io.BytesIO(contents))
            
        total_rows = len(df)
        columns = df.columns.tolist()
        missing_values = int(df.isnull().sum().sum())
        
        detected_gene_ids = ncbi_service.detect_gene_ids_in_dataframe(df)
        ncbi_genes = []
        if detected_gene_ids:
            try:
                ncbi_genes = ncbi_service.batch_gene_summary(detected_gene_ids)
            except Exception as e:
                print(f"NCBI batch lookup failed: {e}")
        
        return {
            "message": "Phân tích thành công!",
            "filename": file.filename,
            "total_rows": total_rows,
            "total_genes": total_rows,
            "columns": columns,
            "missing_values": missing_values,
            "detected_gene_ids": detected_gene_ids,
            "detected_count": len(detected_gene_ids),
            "ncbi_genes": ncbi_genes,
            "preview": df.head(5).fillna("").to_dict(orient="records")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lỗi xử lý file: {str(e)}")

@router.get("/{gene_name}/literature")
def get_literature(gene_name: str):
    return ncbi_service.get_pubmed_literature(gene_name)

@router.get("/{gene_name}/network")
def get_network(gene_name: str):
    return ncbi_service.get_string_network(gene_name)

@router.get("/{gene_name}/expression")
def get_expression(gene_name: str):
    return ncbi_service.get_geo_expression(gene_name)

@router.get("/{gene_id}/domains")
def get_domains(gene_id: str):
    return ncbi_service.get_protein_domains(gene_id)

@router.get("/stats")
def get_gene_stats():
    try:
        return advanced_tools.get_database_stats()
    except Exception as e:
        return {"total_searches_cached": 0, "total_genes_indexed": 0, "total_fastas_downloaded": 0, "error": str(e)}

class BlastRequest(BaseModel):
    sequence: str
    threshold: Optional[int] = 40

@router.post("/blast")
def blast_search(req: BlastRequest):
    try:
        return advanced_tools.local_blast(req.sequence, req.threshold)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class PrimerDesignRequest(BaseModel):
    sequence: str
    productMinSize: int
    productMaxSize: int
    primerMinSize: int
    primerMaxSize: int
    primerOptSize: int
    primerMinTm: float
    primerMaxTm: float
    primerOptTm: float
    primerMinGC: float
    primerMaxGC: float
    maxTmDiff: float

@router.post("/primer-design")
def primer_design(req: PrimerDesignRequest):
    try:
        results = primer_designer.design_primers(
            sequence=req.sequence,
            product_min_size=req.productMinSize,
            product_max_size=req.productMaxSize,
            primer_min_size=req.primerMinSize,
            primer_max_size=req.primerMaxSize,
            primer_opt_size=req.primerOptSize,
            primer_min_tm=req.primerMinTm,
            primer_max_tm=req.primerMaxTm,
            primer_opt_tm=req.primerOptTm,
            primer_min_gc=req.primerMinGC,
            primer_max_gc=req.primerMaxGC,
            max_tm_diff=req.maxTmDiff
        )
        return {"matches": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
