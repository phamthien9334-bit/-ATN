import base64
import logging
import os
import re
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

import chat_cache
from api.routers.auth import get_current_user

router = APIRouter(prefix="/api/chat", tags=["Chat"])
logger = logging.getLogger(__name__)

GEMINI_MODEL = "gemini-3.6-flash"
MAX_HISTORY_MESSAGES = 12
MAX_IMAGE_BYTES = 5 * 1024 * 1024
IMAGE_DATA_URL_PATTERN = re.compile(
    r"^data:(image/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$"
)


class CacheSearchRequest(BaseModel):
    query: str = Field(min_length=1, max_length=8000)


class ChatHistoryMessage(BaseModel):
    role: Literal["user", "model"]
    content: str = Field(min_length=1, max_length=8000)


class GenerateChatRequest(BaseModel):
    message: str = Field(default="", max_length=8000)
    history: list[ChatHistoryMessage] = Field(default_factory=list, max_length=MAX_HISTORY_MESSAGES)
    image: str | None = Field(default=None, max_length=MAX_IMAGE_BYTES * 2)
    language: str = Field(default="vi", max_length=10)


def _image_part(data_url: str) -> types.Part:
    match = IMAGE_DATA_URL_PATTERN.fullmatch(data_url)
    if not match:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Unsupported image format.",
        )

    encoded_data = match.group(2)
    if len(encoded_data) > (MAX_IMAGE_BYTES * 4 // 3) + 4:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Image is too large.",
        )

    try:
        image_bytes = base64.b64decode(encoded_data, validate=True)
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Invalid image data.",
        ) from error

    return types.Part.from_bytes(data=image_bytes, mime_type=match.group(1))


def _validate_history(history: list[ChatHistoryMessage]) -> None:
    for index, item in enumerate(history):
        expected_role = "user" if index % 2 == 0 else "model"
        if item.role != expected_role:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Chat history must alternate user and model messages.",
            )

    if len(history) % 2:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Chat history must end with a model message.",
        )


def _system_instruction(language: str) -> str:
    response_language = "Vietnamese" if language.lower().startswith("vi") else "English"
    return (
        "You are Cassava Hub's expert assistant for cassava (Manihot esculenta). "
        "Give accurate, practical, well-structured Markdown answers. State uncertainty "
        "when evidence is limited and recommend expert confirmation for high-stakes advice. "
        f"Respond in {response_language}."
    )


@router.post("/search")
def search_chat_cache(
    req: CacheSearchRequest,
    _current_user=Depends(get_current_user),
):
    result = chat_cache.search_qa(req.query)
    if result:
        return {"found": True, "data": result}
    return {"found": False}


@router.post("/generate")
def generate_chat_response(
    req: GenerateChatRequest,
    _current_user=Depends(get_current_user),
):
    if not req.message.strip() and not req.image:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="A message or image is required.",
        )

    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        logger.error("Gemini is not configured: GEMINI_API_KEY is missing.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI service is unavailable.",
        )

    _validate_history(req.history)
    contents = [
        types.Content(
            role=item.role,
            parts=[types.Part.from_text(text=item.content)],
        )
        for item in req.history
    ]

    current_parts = [
        types.Part.from_text(text=req.message.strip() or "Please analyze the attached image.")
    ]
    if req.image:
        current_parts.append(_image_part(req.image))
    contents.append(types.Content(role="user", parts=current_parts))

    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=_system_instruction(req.language),
                max_output_tokens=8192,
            ),
        )
        answer = (response.text or "").strip()
        if not answer:
            raise ValueError("Gemini returned an empty response.")
    except HTTPException:
        raise
    except Exception as error:
        logger.exception("Gemini request failed: %s", type(error).__name__)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI service is unavailable.",
        ) from error

    if not req.image:
        chat_cache.save_qa(req.message.strip(), answer)

    return {"answer": answer}
