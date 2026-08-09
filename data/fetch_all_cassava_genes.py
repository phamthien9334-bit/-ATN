import json
import urllib.request
import urllib.parse
import csv
import time
import os

OUTPUT_FILE = 'cassava_all_genes.csv'
EMAIL = 'example@example.com' # Replace with a real email if requested by NCBI

def get_cassava_gene_ids():
    print("Searching for Manihot esculenta genes in NCBI...")
    url = f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=gene&term=%22Manihot+esculenta%22%5BOrganism%5D&retmax=50000&retmode=json"
    
    # Use a realistic User-Agent as NCBI might block default urllib agents sometimes, though eutils is an API.
    req = urllib.request.Request(url, headers={'User-Agent': 'Python script'})
    with urllib.request.urlopen(req) as response:
        data = json.loads(response.read().decode('utf-8'))
        
    id_list = data.get('esearchresult', {}).get('idlist', [])
    print(f"Found {len(id_list)} genes.")
    return id_list

def fetch_gene_summaries(id_list, batch_size=300):
    genes_info = []
    total = len(id_list)
    
    for i in range(0, total, batch_size):
        batch = id_list[i:i+batch_size]
        print(f"Fetching batch {i//batch_size + 1} / {(total + batch_size - 1)//batch_size} (genes {i+1} to {i+len(batch)})...")
        
        ids_str = ",".join(batch)
        url = f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=gene&id={ids_str}&retmode=json"
        
        max_retries = 3
        for attempt in range(max_retries):
            try:
                req = urllib.request.Request(url, headers={'User-Agent': 'Python script'})
                with urllib.request.urlopen(req) as response:
                    data = json.loads(response.read().decode('utf-8'))
                
                result = data.get('result', {})
                for gene_id in batch:
                    gene_data = result.get(str(gene_id), {})
                    if not gene_data or 'error' in gene_data:
                        continue
                        
                    name = gene_data.get('name', '')
                    description = gene_data.get('description', '')
                    chromosome = gene_data.get('chromosome', '')
                    
                    genes_info.append({
                        'Gene ID': gene_id,
                        'Name': name,
                        'Description': description,
                        'Chromosome': chromosome
                    })
                
                break # Success, break retry loop
            except Exception as e:
                print(f"Error fetching batch: {e}. Retrying in 2 seconds...")
                time.sleep(2)
        
        # Rate limiting: NCBI recommends max 3 requests per second without API key
        time.sleep(0.5) 
        
    return genes_info

def save_to_csv(genes, filepath):
    if not genes:
        print("No genes to save.")
        return
        
    keys = ['Gene ID', 'Name', 'Description', 'Chromosome']
    with open(filepath, 'w', newline='', encoding='utf-8') as f:
        dict_writer = csv.DictWriter(f, fieldnames=keys)
        dict_writer.writeheader()
        dict_writer.writerows(genes)
    print(f"Successfully saved {len(genes)} genes to {filepath}")

def main():
    id_list = get_cassava_gene_ids()
    if not id_list:
        print("No IDs found. Exiting.")
        return
        
    genes_data = fetch_gene_summaries(id_list)
    
    # Save to the same directory as script
    script_dir = os.path.dirname(os.path.abspath(__file__))
    output_path = os.path.join(script_dir, OUTPUT_FILE)
    
    save_to_csv(genes_data, output_path)
    print("All done!")

if __name__ == "__main__":
    main()
