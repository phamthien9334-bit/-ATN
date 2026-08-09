from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from api.routers import genes, chat, workspace
from db.database import Base, engine

# Create SQLite tables if they don't exist
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Cassava Hub AI API - Refactored")

# Configure CORS so the React frontend can communicate with this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with the frontend's actual URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(genes.router)
app.include_router(chat.router)
app.include_router(workspace.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to the Cassava Hub Backend API"}

@app.get("/api/status")
def get_status():
    return {"status": "ok", "service": "Cassava Hub Backend"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
