from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from app.services.tts import list_voices, synthesize
from app.core.config import OUTPUT_DIR

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


class VoiceSelect(BaseModel):
    voice_id: str
    rate: float = 1.0
    pitch: float = 1.0


class SynthesizeRequest(BaseModel):
    text: str
    voice: VoiceSelect


class SynthesizeResponse(BaseModel):
    audio_path: str
    voice_id: str


router = APIRouter()


@router.get("/voices", response_model=List[Dict[str, Any]])
async def get_voices():
    return list_voices()


@router.post("/synthesize", response_model=SynthesizeResponse)
async def synthesize_voice(req: SynthesizeRequest):
    output_path = str(OUTPUT_DIR / f"voice_{abs(hash(req.text))}.wav")
    path = synthesize(req.text, req.voice.voice_id, output_path, req.voice.rate, req.voice.pitch)
    return SynthesizeResponse(audio_path=path, voice_id=req.voice.voice_id)
