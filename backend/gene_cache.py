import sqlite3
import os
import json
import time

DB_PATH = os.path.join(os.path.dirname(__file__), 'gene_cache.db')

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    # Table for search queries
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS search_cache (
            query TEXT PRIMARY KEY,
            results_json TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    # Table for individual gene summaries
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS gene_summary_cache (
            uid TEXT PRIMARY KEY,
            data_json TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    # Table for gene FASTA sequences
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS gene_fasta_cache (
            uid TEXT PRIMARY KEY,
            fasta_text TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Tables for external APIs
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS gene_literature_cache (
            query TEXT PRIMARY KEY,
            data_json TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS gene_network_cache (
            query TEXT PRIMARY KEY,
            data_json TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS gene_expression_cache (
            query TEXT PRIMARY KEY,
            data_json TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS gene_domains_cache (
            uid TEXT PRIMARY KEY,
            data_json TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()

def get_search_cache(query: str):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('SELECT results_json FROM search_cache WHERE query = ?', (query,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return json.loads(row[0])
    return None

def set_search_cache(query: str, results: list):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        INSERT OR REPLACE INTO search_cache (query, results_json, timestamp) 
        VALUES (?, ?, CURRENT_TIMESTAMP)
    ''', (query, json.dumps(results)))
    conn.commit()
    conn.close()

def get_gene_summary(uid: str):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('SELECT data_json FROM gene_summary_cache WHERE uid = ?', (uid,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return json.loads(row[0])
    return None

def search_local_genes(query: str, field: str = "all", limit: int = 20):
    """Search for genes locally in the gene_summary_cache by specific field"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    query_param = f"%{query}%"
    
    if field == "id":
        cursor.execute('''
            SELECT data_json FROM gene_summary_cache 
            WHERE uid LIKE ?
            LIMIT ?
        ''', (query_param, limit))
    elif field == "name":
        cursor.execute('''
            SELECT data_json FROM gene_summary_cache 
            WHERE json_extract(data_json, '$.name') LIKE ? 
               OR json_extract(data_json, '$.locus_tag') LIKE ?
            LIMIT ?
        ''', (query_param, query_param, limit))
    elif field == "description":
        cursor.execute('''
            SELECT data_json FROM gene_summary_cache 
            WHERE json_extract(data_json, '$.description') LIKE ? 
               OR json_extract(data_json, '$.summary') LIKE ?
            LIMIT ?
        ''', (query_param, query_param, limit))
    elif field == "chromosome":
        cursor.execute('''
            SELECT data_json FROM gene_summary_cache 
            WHERE json_extract(data_json, '$.chromosome') LIKE ?
            LIMIT ?
        ''', (query_param, limit))
    else: # all
        cursor.execute('''
            SELECT data_json FROM gene_summary_cache 
            WHERE uid LIKE ? OR data_json LIKE ?
            LIMIT ?
        ''', (query_param, query_param, limit))
        
    rows = cursor.fetchall()
    conn.close()
    
    results = []
    for row in rows:
        results.append(json.loads(row[0]))
    return results

def set_gene_summary(uid: str, data: dict):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        INSERT OR REPLACE INTO gene_summary_cache (uid, data_json, timestamp) 
        VALUES (?, ?, CURRENT_TIMESTAMP)
    ''', (uid, json.dumps(data)))
    conn.commit()
    conn.close()

def get_gene_fasta(uid: str):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('SELECT fasta_text FROM gene_fasta_cache WHERE uid = ?', (uid,))
    row = cursor.fetchone()
    conn.close()
    if row:
        try:
            return json.loads(row[0])
        except json.JSONDecodeError:
            return row[0]
    return None

def set_gene_fasta(uid: str, fasta_data):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    fasta_str = json.dumps(fasta_data) if isinstance(fasta_data, dict) else fasta_data
    cursor.execute('''
        INSERT OR REPLACE INTO gene_fasta_cache (uid, fasta_text, timestamp) 
        VALUES (?, ?, CURRENT_TIMESTAMP)
    ''', (uid, fasta_str))
    conn.commit()
    conn.close()

def get_stats():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute('SELECT COUNT(*) FROM search_cache')
    total_searches = cursor.fetchone()[0]
    
    cursor.execute('SELECT COUNT(*) FROM gene_summary_cache')
    total_genes = cursor.fetchone()[0]
    
    cursor.execute('SELECT COUNT(*) FROM gene_fasta_cache')
    total_fastas = cursor.fetchone()[0]
    
    conn.close()
    
    return {
        "total_searches_cached": total_searches,
        "total_genes_indexed": total_genes,
        "total_fastas_downloaded": total_fastas
    }

def get_all_cached_genes():
    """Retrieve a list of all genes in the cache for the BLAST local search"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    # Join summary and fasta
    cursor.execute('''
        SELECT s.uid, s.data_json, f.fasta_text 
        FROM gene_summary_cache s
        LEFT JOIN gene_fasta_cache f ON s.uid = f.uid
    ''')
    rows = cursor.fetchall()
    conn.close()
    
    results = []
    for row in rows:
        summary = json.loads(row[1])
        fasta = row[2]
        summary['fasta'] = fasta
        results.append(summary)
    return results

# Generic external cache handlers
def get_external_cache(table: str, key_col: str, key_val: str):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute(f'SELECT data_json FROM {table} WHERE {key_col} = ?', (key_val,))
    row = cursor.fetchone()
    conn.close()
    if row:
        return json.loads(row[0])
    return None

def set_external_cache(table: str, key_col: str, key_val: str, data):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute(f'''
        INSERT OR REPLACE INTO {table} ({key_col}, data_json, timestamp) 
        VALUES (?, ?, CURRENT_TIMESTAMP)
    ''', (key_val, json.dumps(data)))
    conn.commit()
    conn.close()

# Initialize db on module load
init_db()
