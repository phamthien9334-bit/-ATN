# 🌿 Cassava Hub (Trung Tâm Tri Thức & Hệ Gen Cây Sắn)

<div align="center">

![License](https://img.shields.io/badge/license-MIT-green.svg)
![Python](https://img.shields.io/badge/python-3.11%20%7C%203.12-blue.svg)
![React](https://img.shields.io/badge/react-18.x-61dafb.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100%2B-009688.svg)
![Docker](https://img.shields.io/badge/docker-compose-2496ed.svg)
![Status](https://img.shields.io/badge/status-production--ready-brightgreen.svg)

**A Modern, Full-Stack Bioinformatics Platform & Knowledge Hub for Cassava (*Manihot esculenta*)**

*Nền tảng tra cứu hệ gen, phân tích tin sinh học chuyên sâu và quản lý tri thức cây sắn toàn diện.*

[Features](#-key-features) • [Architecture](#-architecture) • [Quick Start](#-quick-start) • [Offline Mode](#-100-offline-bioinformatics) • [API Documentation](#-api-endpoints) • [Tech Stack](#-tech-stack)

</div>

---

## 🌟 Overview / Tổng Quan

**Cassava Hub** is a comprehensive biological and agricultural platform dedicated to *Manihot esculenta* (Cassava), one of the world's most vital staple crops. It integrates full-scale genomics data with 36,299 curated cassava genes, an interactive **IGV.js Genome Browser**, advanced sequence physicochemical analyzers, PCR primer design tools, local BLAST search, and an AI-driven agricultural consultant.

**Cassava Hub** là hệ thống web chuyên biệt phục vụ nghiên cứu di truyền học và canh tác nông nghiệp cây sắn. Nền tảng tích hợp hơn **36.299 gen**, trình duyệt bản đồ gen tương tác **IGV.js**, công cụ thiết kế mồi PCR, tìm kiếm tương đồng cục bộ **Local BLAST**, và trợ lý trí tuệ nhân tạo chuyên sâu về sâu bệnh và giống sắn.

---

## 🚀 Key Features / Tính Năng Nổi Bật

### 🧬 1. Genomic Browser & Analysis (Trình Duyệt Gen & Tin Sinh Học)
- **36,299+ Indexed Cassava Genes**: Fast lookup by NCBI UID, Locus Tag (e.g., `Manes.01G000100`), Gene Symbol, or Chromosome (Chr 1 - Chr 18).
- **Interactive IGV.js Genome Browser**: Real-time nucleotide visualization, chromosome location track, and coordinate zooming.
- **Deep Sequence Analytics**: Instant calculation of GC content, melting temperature ($T_m$), length, and amino acid composition.
- **Protein Profiling**: Isoelectric point ($pI$), Molecular Weight, Gravy, Aromaticity, and Instability Index.
- **Bioinformatics Utilities**: Codon Usage frequency calculation, restriction enzyme digest mapping (EcoRI, BamHI, HindIII, TaqI, NotI, XhoI).
- **Experimental Suite**: PCR Primer Designer (optimal $T_m$, GC%, size limits), Local BLAST homology search, and AlphaFold 3D structure links.

### 🧪 2. Custom Sequence Analyzer (Phân Tích Tùy Chỉnh)
- Input arbitrary DNA/RNA sequences to calculate GC content, nucleotide counts, Reverse Complement, and RNA transcripts directly on-premise without external dependencies.

### 🌾 3. Cassava Varieties & Disease Encyclopedia (Bệnh Hại & Giống Cây Trồng)
- Comprehensive database of high-yield varieties (KM94, KM419, HN3, HN5, etc.) and major diseases (Cassava Mosaic Disease - CMD, Witches' Broom, Anthracnose, Root Rot).

### 🤖 4. AI Agricultural & Biological Assistant (Trợ Lý AI Chuyên Sâu)
- Multi-turn AI Chat system with local caching and domain knowledge in crop disease diagnosis and genetics.

---

## ⚡ 100% Offline Bioinformatics (Khả Năng Chạy Ngoại Tuyến)

Cassava Hub is architected for zero-latency (<5ms) and 100% offline resilience:
- **Pre-cached Database**: All 36,299 genes have pre-generated FASTA nucleotide sequences, protein domain profiles, and genomic coordinates in SQLite (`backend/gene_cache.db`).
- **Zero API Dependency for Core Features**: If NCBI/UniProt APIs are down or rate-limited, all genome exploration, sequence analysis, restriction mapping, and primer design continue to operate without disruption.

---

## 🏗️ Architecture / Kiến Trúc Hệ Thống

```mermaid
graph TD
    User([User Browser]) -->|HTTP / HTTPS| NGINX[NGINX Reverse Proxy / Port 80]
    NGINX -->|/| Frontend[React 18 + Vite SPA]
    NGINX -->|/api| Backend[FastAPI Async Server / Gunicorn]
    Backend --> LocalDB[(SQLite Local Database\n36,299 Genes, FASTA, Domains)]
    Backend --> Redis[(Redis Cache / Optional)]
    Backend --> BioPython[Biopython Computational Engine]
    Backend -.->|Optional Online Fallback| NCBI[NCBI Entrez / UniProt / STRING-DB]
```

---

## 💻 Tech Stack / Công Nghệ Sử Dụng

### Frontend
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS & Modern Glassmorphism Design System
- **Visuals & Charts**: IGV.js, Chart.js, Framer Motion, Lucide & FontAwesome Icons
- **Internationalization**: `i18next` with English (EN) & Vietnamese (VI) support

### Backend
- **Framework**: FastAPI (Python 3.11+)
- **Bioinformatics**: Biopython (`Bio.SeqUtils`, `Bio.Seq`, `ProtParam`)
- **Database & Cache**: SQLite3 (optimized with B-tree indices) + In-memory RAM cache
- **Server**: Uvicorn / Gunicorn WSGI

---

## 🛠️ Quick Start / Hướng Dẫn Cài Đặt

### Option 1: Docker Compose (Recommended for Production)

```bash
# 1. Clone the repository
git clone https://github.com/phamthien9334-bit/-ATN.git
cd -ATN

# 2. Configure environment variables
cp .env.example .env

# 3. Build and run with Docker Compose
docker compose up --build -d
```
The app will be accessible at: `http://localhost`

---

### Option 2: Local Development Setup

#### Backend Setup:
```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv .venv
# On Windows:
.venv\Scripts\activate
# On Linux/macOS:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# (Optional) Verify or regenerate offline data
python scripts/pregenerate_offline_data.py

# Start FastAPI server
python -m uvicorn main:app --reload --port 8000
```

#### Frontend Setup:
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm ci

# Start Vite development server
npm run dev
```
Frontend development server runs on: `http://localhost:5173`

---

## 📡 API Endpoints / Danh Sách API Chính

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/genes/all` | Paginated list of genes with chromosome filtering |
| `GET` | `/api/genes/search?q={query}` | Search genes by UID, Symbol, Locus, or Name |
| `GET` | `/api/genes/{gene_id}/fasta` | Retrieve gene FASTA sequence |
| `GET` | `/api/genes/{gene_id}/analyze` | Deep physicochemical & sequence properties analysis |
| `GET` | `/api/genes/{gene_id}/domains` | Conserved protein functional domains |
| `POST` | `/api/sequence/analyze` | Analyze custom raw DNA/RNA sequences |
| `POST` | `/api/genes/blast` | Run local BLAST sequence alignment search |
| `POST` | `/api/genes/primer-design` | PCR Primer design optimization |
| `POST` | `/api/genes/analyze` | Batch file upload analysis (.csv, .xlsx) |

---

## 📄 License & Attribution

This project is open-source under the [MIT License](LICENSE).  
Data sources and references include **NCBI Gene/Nuccore**, **Phytozome (Manihot esculenta v6.1)**, **UniProt**, and **STRING-DB**.

---

<div align="center">
Developed with ❤️ for Agricultural Genomics & Biotechnology Research.
</div>
