from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import advanced_seq_service
import ncbi_service

router = APIRouter(prefix="/api", tags=["Workspace"])

class SequenceAnalyzeRequest(BaseModel):
    sequence: str

@router.post("/sequence/analyze")
def analyze_custom_sequence(req: SequenceAnalyzeRequest):
    try:
        return advanced_seq_service.analyze_sequence(req.sequence, "Custom", "Custom Sequence")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class BulkFastaRequest(BaseModel):
    gene_ids: list

@router.post("/workspace/bulk-fasta")
def bulk_fasta_download(req: BulkFastaRequest):
    results = []
    for gid in req.gene_ids[:20]:
        try:
            fasta = ncbi_service.get_fasta(str(gid))
            results.append({"gene_id": gid, "fasta": fasta.get("fasta", ""), "gene_name": fasta.get("gene_name", gid)})
        except Exception as e:
            results.append({"gene_id": gid, "fasta": "", "error": str(e)})
    return {"results": results}
