import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]
MEDIA_DIR = BASE_DIR / "media"
UPLOAD_DIR = MEDIA_DIR / "uploads"
OUTPUT_DIR = MEDIA_DIR / "outputs"
SFX_DIR = MEDIA_DIR / "sfx"
ASSETS_DIR = MEDIA_DIR / "assets"

for d in (UPLOAD_DIR, OUTPUT_DIR, SFX_DIR, ASSETS_DIR):
    d.mkdir(parents=True, exist_ok=True)

WHISPER_MODEL = os.getenv("WHISPER_MODEL", "small")
WHISPER_DEVICE = os.getenv("WHISPER_DEVICE", "cpu")
WHISPER_COMPUTE_TYPE = os.getenv("WHISPER_COMPUTE_TYPE", "int8")

API_HOST = os.getenv("API_HOST", "0.0.0.0")
API_PORT = int(os.getenv("API_PORT", "8000"))

DEFAULT_BRAND = {
    "name": "default",
    "primary_color": "#2563eb",
    "secondary_color": "#1e40af",
    "accent_color": "#f59e0b",
    "font": "Inter",
    "caption_style": "modern",
    "caption_position": "bottom",
    "animation_preset": "fade-in",
}
