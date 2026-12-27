from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any
from app.services.soundfx import list_sfx, select_sfx, get_sfx_path

router = APIRouter()


class SFXSelectRequest(BaseModel):
    context_words: List[str]
    limit: int = 3


class SFXSelectResponse(BaseModel):
    selected: List[Dict[str, Any]]
    paths: List[str]


@router.get("/sfx", response_model=List[Dict[str, Any]])
async def get_sfx():
    return list_sfx()


@router.post("/sfx/select", response_model=SFXSelectResponse)
async def pick_sfx(req: SFXSelectRequest):
    selected = select_sfx(req.context_words, req.limit)
    paths = []
    for s in selected:
        p = get_sfx_path(s["id"])
        paths.append(p if p else "")
    return SFXSelectResponse(selected=selected, paths=paths)
