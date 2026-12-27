from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import os
from pathlib import Path
from app.core.config import OUTPUT_DIR
from app.services.video_edit import export_video
from app.services.brand import get_brand

router = APIRouter()


class ExportRequest(BaseModel):
    video_path: str
    audio_path: str
    captions: Optional[List[Dict[str, Any]]] = None
    brand_id: Optional[int] = None
    output_name: Optional[str] = "final.mp4"


class ExportResponse(BaseModel):
    output_path: str
    download_url: str


@router.post("/export", response_model=ExportResponse)
async def export(req: ExportRequest):
    if not os.path.exists(req.video_path):
        raise HTTPException(status_code=404, detail="Video not found")
    if not os.path.exists(req.audio_path):
        raise HTTPException(status_code=404, detail="Audio not found")

    brand = None
    if req.brand_id is not None:
        brand = get_brand(req.brand_id)

    output_path = str(OUTPUT_DIR / req.output_name)
    export_video(req.video_path, req.audio_path, output_path, captions=req.captions, brand=brand or {})

    return ExportResponse(output_path=output_path, download_url=f"/files/{os.path.basename(output_path)}")
