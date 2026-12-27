from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime


class CaptionSegment(BaseModel):
    start: float
    end: float
    text: str


class BrandBase(BaseModel):
    name: str
    primary_color: str = "#2563eb"
    secondary_color: str = "#1e40af"
    accent_color: str = "#f59e0b"
    font: str = "Inter"
    caption_style: str = "modern"
    caption_position: str = "bottom"
    animation_preset: str = "fade-in"


class BrandCreate(BrandBase):
    pass


class BrandUpdate(BrandBase):
    pass


class BrandOut(BrandBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class VoiceSelect(BaseModel):
    voice_id: str
    rate: float = 1.0
    pitch: float = 1.0


class ProjectCreate(BaseModel):
    idea: str
    language: str = "ar"
    brand_id: Optional[int] = None
    voice: Optional[VoiceSelect] = None


class ProjectOut(BaseModel):
    id: int
    idea: str
    language: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class SoundEffect(BaseModel):
    id: str
    name: str
    category: str
    duration: float
    file_path: str


class ExportRequest(BaseModel):
    project_id: int
    brand_id: Optional[int] = None
    include_captions: bool = True
    include_sfx: bool = True
    quality: str = "high"
