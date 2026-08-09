import requests
import json
import csv
import time

NCBI_BASE = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils"

def generate_cassava_dataset():
    print("Searching for Manihot esculenta genes...")
    search_url = f"{NCBI_BASE}/esearch.fcgi"
    params = {
        "db": "gene",
        "term": '"Manihot esculenta"[Organism]',
        "retmode": "json",
        "retmax": 1000
    }
    
    res = requests.get(search_url, params=params)
    data = res.json()
    ids = data.get("esearchresult", {}).get("idlist", [])
    
    print(f"Found {len(ids)} genes. Fetching details...")
    
    dataset = []
    chunk_size = 200
    
    for i in range(0, len(ids), chunk_size):
        chunk_ids = ids[i:i + chunk_size]
        print(f"Fetching chunk {i} to {i + len(chunk_ids)}...")
        
        summary_url = f"{NCBI_BASE}/esummary.fcgi"
        sum_params = {
            "db": "gene",
            "id": ",".join(chunk_ids),
            "retmode": "json"
        }
        
        time.sleep(0.5) # rate limiting
        sum_res = requests.get(summary_url, params=sum_params)
        sum_data = sum_res.json()
        
        for uid in chunk_ids:
            gene_info = sum_data.get("result", {}).get(uid, {})
            if not gene_info or "error" in gene_info:
                continue
                
            name = gene_info.get("name", "")
            desc = gene_info.get("description", "")
            
            genomicinfo = gene_info.get("genomicinfo", [])
            chromosome = ""
            if genomicinfo:
                chr_acc = genomicinfo[0].get("chraccver", "")
                chr_loc = genomicinfo[0].get("chrloc", "")
                chromosome = chr_loc if chr_loc else chr_acc
                
            dataset.append({
                "Gene ID": uid,
                "Name": name,
                "Description": desc,
                "Chromosome": chromosome
            })
            
    print(f"Successfully retrieved {len(dataset)} genes.")
    
    csv_file = r"c:\Users\Admin\OneDrive\Documents\ĐATN\data\cassava_all_genes.csv"
    with open(csv_file, mode="w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["Gene ID", "Name", "Description", "Chromosome"])
        writer.writeheader()
        writer.writerows(dataset)
        
    print(f"Dataset saved to: {csv_file}")

if __name__ == "__main__":
    generate_cassava_dataset()
