import os
from pathlib import Path
from typing import List, Dict, Any, Optional
from app.core.config import ASSETS_DIR

VOICES_DIR = ASSETS_DIR / "voices"
VOICES_DIR.mkdir(parents=True, exist_ok=True)

AVAILABLE_VOICES = [
    {"id": "en_female_1", "name": "English Female", "language": "en", "gender": "female"},
    {"id": "en_male_1", "name": "English Male", "language": "en", "gender": "male"},
    {"id": "ar_female_1", "name": "\u0627\u0644\u0627\u062b\u0646\u064a\u0629 \u0627\u0644\u0623\u0646\u0648\u062b\u064a\u0629", "language": "ar", "gender": "female"},
    {"id": "ar_male_1", "name": "\u0627\u0644\u0623\u062b\u0646\u064a \u0627\u0644\u0623\u0644\u0643", "language": "ar", "gender": "male"},
]


def list_voices() -> List[Dict[str, Any]]:
    return AVAILABLE_VOICES


def synthesize(text: str, voice_id: str, output_path: str, rate: float = 1.0, pitch: float = 1.0) -> str:
    """Synthesize text to speech using Piper TTS. Falls back to silent audio if unavailable."""
    try:
        from piper import PiperVoice  # type: ignore
    except Exception:
        # Create a silent placeholder WAV so the pipeline keeps working
        import wave
        import numpy as np

        sample_rate = 22050
        duration = max(1.0, len(text) * 0.06)
        t = np.linspace(0, duration, int(sample_rate * duration), False)
        audio = np.zeros_like(t)
        with wave.open(output_path, "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sample_rate)
            wf.writeframes((audio * 32767).astype("<i2").tobytes())
        return output_path

    model_path = VOICES_DIR / f"{voice_id}.onnx"
    if not model_path.exists():
        # placeholder silent output
        import wave
        import numpy as np

        sample_rate = 22050
        duration = max(1.0, len(text) * 0.06)
        t = np.linspace(0, duration, int(sample_rate * duration), False)
        audio = np.zeros_like(t)
        with wave.open(output_path, "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sample_rate)
            wf.writeframes((audio * 32767).astype("<i2").tobytes())
        return output_path

    voice = PiperVoice.load(str(model_path))
    with open(output_path, "wb") as f:
        voice.synthesize(text, f)
    return output_path
