from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any
from app.services.transcription import transcribe_file


class TranscribeRequest(BaseModel):
    file_path: str
    language: str = "ar"


class CaptionSegment(BaseModel):
    start: float
    end: float
    text: str


class TranscribeResponse(BaseModel):
    language: str
    language_probability: float
    duration: float
    captions: List[CaptionSegment]


router = APIRouter()


@router.post("/captions", response_model=TranscribeResponse)
async def generate_captions(req: TranscribeRequest):
    if not __import__("os").path.exists(req.file_path):
        raise HTTPException(status_code=404, detail="File not found")
    result = transcribe_file(req.file_path, language=req.language)
    return TranscribeResponse(**result)
