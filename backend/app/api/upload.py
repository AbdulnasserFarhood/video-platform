from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.core.config import UPLOAD_DIR
from app.services.transcription import save_upload

router = APIRouter()


class UploadResponse(BaseModel):
    filename: str
    file_path: str
    size: int


@router.post("/upload", response_model=UploadResponse)
async def upload_video(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided")
    dest = UPLOAD_DIR / file.filename
    save_upload(file.file, str(dest))
    size = dest.stat().st_size
    return UploadResponse(filename=file.filename, file_path=str(dest), size=size)
