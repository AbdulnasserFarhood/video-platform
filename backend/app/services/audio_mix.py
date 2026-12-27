import os
from pathlib import Path
from typing import List, Dict, Any, Optional
from pydub import AudioSegment
from app.core.config import OUTPUT_DIR, UPLOAD_DIR

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


def mix_audio(voice_path: str, sfx_paths: List[str], output_path: str, sfx_volume: float = -20.0) -> str:
    """Mix voiceover with optional sound effects. All paths are WAV-compatible."""
    if not os.path.exists(voice_path):
        raise FileNotFoundError(f"Voice file not found: {voice_path}")

    voice = AudioSegment.from_file(voice_path)
    mixed = voice

    for sfx_path in sfx_paths:
        if not os.path.exists(sfx_path):
            continue
        sfx = AudioSegment.from_file(sfx_path)
        sfx = sfx.apply_gain(sfx_volume)
        # Loop or trim sfx to match voice length
        if len(sfx) < len(voice):
            repeats = int(len(voice) / len(sfx)) + 1
            sfx = (sfx * repeats)[: len(voice)]
        else:
            sfx = sfx[: len(voice)]
        mixed = mixed.overlay(sfx)

    mixed.export(output_path, format="wav")
    return output_path


def normalize_audio(input_path: str, output_path: str, target_dbfs: float = -20.0) -> str:
    audio = AudioSegment.from_file(input_path)
    change = target_dbfs - audio.dBFS
    normalized = audio.apply_gain(change)
    normalized.export(output_path, format="wav")
    return output_path
