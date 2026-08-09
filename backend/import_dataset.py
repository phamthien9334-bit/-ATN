import csv
import sys
import os
import sqlite3
import json

# Ensure the backend directory is in the path so we can import gene_cache
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
import gene_cache

def import_csv_to_db():
    csv_file = r"c:\Users\Admin\OneDrive\Documents\ĐATN\data\cassava_all_genes_cleaned.csv"
    if not os.path.exists(csv_file):
        print(f"Error: Could not find file {csv_file}")
        return

    print("Importing dataset into local SQLite database in bulk...")
    conn = sqlite3.connect(gene_cache.DB_PATH)
    cursor = conn.cursor()
    
    count = 0
    records_to_insert = []
    
    with open(csv_file, mode="r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            uid = row.get("Gene ID")
            if not uid:
                continue
                
            summary = {
                "uid": uid,
                "name": row.get("Name", ""),
                "description": row.get("Description", ""),
                "organism": "Manihot esculenta",
                "chromosome": row.get("Chromosome", "")
            }
            
            records_to_insert.append((uid, json.dumps(summary)))
            count += 1
            
            # Batch commit every 10000 records
            if len(records_to_insert) >= 10000:
                cursor.executemany('''
                    INSERT OR REPLACE INTO gene_summary_cache (uid, data_json, timestamp) 
                    VALUES (?, ?, CURRENT_TIMESTAMP)
                ''', records_to_insert)
                records_to_insert = []
                print(f"Imported {count} records...")

    # Insert remaining records
    if records_to_insert:
        cursor.executemany('''
            INSERT OR REPLACE INTO gene_summary_cache (uid, data_json, timestamp) 
            VALUES (?, ?, CURRENT_TIMESTAMP)
        ''', records_to_insert)
        
    conn.commit()
    conn.close()
            
    print(f"Successfully imported {count} genes into the local database (gene_summary_cache).")

if __name__ == "__main__":
    import_csv_to_db()
