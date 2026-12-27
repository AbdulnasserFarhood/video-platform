import os
import tempfile
import shutil
from typing import List, Dict, Any
from faster_whisper import WhisperModel
from app.core.config import (
    WHISPER_MODEL,
    WHISPER_DEVICE,
    WHISPER_COMPUTE_TYPE,
    UPLOAD_DIR,
)

_model = None


def get_model() -> WhisperModel:
    global _model
    if _model is None:
        _model = WhisperModel(
            WHISPER_MODEL, device=WHISPER_DEVICE, compute_type=WHISPER_COMPUTE_TYPE
        )
    return _model


def transcribe_file(file_path: str, language: str = "ar") -> Dict[str, Any]:
    model = get_model()
    segments, info = model.transcribe(file_path, language=language, word_timestamps=False)

    captions = [
        {
            "start": round(s.start, 2),
            "end": round(s.end, 2),
            "text": s.text.strip(),
        }
        for s in segments
    ]

    return {
        "language": info.language,
        "language_probability": round(float(info.language_probability), 3),
        "duration": round(float(info.duration), 2),
        "captions": captions,
    }


def save_upload(file_obj, destination: str) -> str:
    with open(destination, "wb") as buffer:
        shutil.copyfileobj(file_obj, buffer)
    return destination
