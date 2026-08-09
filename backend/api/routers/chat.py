from fastapi import APIRouter
from pydantic import BaseModel
import chat_cache

router = APIRouter(prefix="/api/chat", tags=["Chat"])

class CacheSearchRequest(BaseModel):
    query: str

class CacheSaveRequest(BaseModel):
    question: str
    answer: str

@router.post("/search")
def search_chat_cache(req: CacheSearchRequest):
    result = chat_cache.search_qa(req.query)
    if result:
        return {"found": True, "data": result}
    return {"found": False}

@router.post("/save")
def save_chat_cache(req: CacheSaveRequest):
    chat_cache.save_qa(req.question, req.answer)
    return {"success": True}
