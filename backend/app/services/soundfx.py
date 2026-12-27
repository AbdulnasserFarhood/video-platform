import os
import random
from pathlib import Path
from typing import List, Dict, Any, Optional
from app.core.config import SFX_DIR

SFX_DIR.mkdir(parents=True, exist_ok=True)

SFX_LIBRARY: List[Dict[str, Any]] = [
    {"id": "sfx_click", "name": "Button Click", "category": "ui", "file": "click.wav", "tags": ["click", "tap", "ui", "interface"]},
    {"id": "sfx_whoosh", "name": "Whoosh", "category": "transition", "file": "whoosh.wav", "tags": ["whoosh", "swish", "transition", "move"]},
    {"id": "sfx_ding", "name": "Notification Ding", "category": "ui", "file": "ding.wav", "tags": ["ding", "notify", "alert", "success"]},
    {"id": "sfx_paper", "name": "Paper Rustle", "category": "ambient", "file": "paper.wav", "tags": ["paper", "rustle", "page", "book"]},
    {"id": "sfx_chalk", "name": "Chalk on Board", "category": "education", "file": "chalk.wav", "tags": ["chalk", "board", "write", "school", "classroom"]},
    {"id": "sfx_bell", "name": "School Bell", "category": "education", "file": "bell.wav", "tags": ["bell", "school", "class", "period"]},
    {"id": "sfx_type", "name": "Typing", "category": "ui", "file": "type.wav", "tags": ["type", "keyboard", "writing", "computer"]},
    {"id": "sfx_swipe", "name": "Swipe", "category": "transition", "file": "swipe.wav", "tags": ["swipe", "slide", "transition"]},
    {"id": "sfx_pop", "name": "Pop", "category": "ui", "file": "pop.wav", "tags": ["pop", "bubble", "appear", "ui"]},
    {"id": "sfx_soft_chime", "name": "Soft Chime", "category": "ambient", "file": "chime.wav", "tags": ["chime", "soft", "calm", "ambient"]},
]


def list_sfx() -> List[Dict[str, Any]]:
    return SFX_LIBRARY


def select_sfx(context_words: List[str], limit: int = 3) -> List[Dict[str, Any]]:
    """Select sound effects contextually based on keywords from the video idea/transcript."""
    context = " ".join(context_words).lower()
    scored = []
    for sfx in SFX_LIBRARY:
        score = sum(1 for tag in sfx["tags"] if tag in context)
        if score > 0:
            scored.append((score, sfx))
    scored.sort(key=lambda x: x[0], reverse=True)
    selected = [s for _, s in scored[:limit]]
    if not selected:
        selected = random.sample(SFX_LIBRARY, min(limit, len(SFX_LIBRARY)))
    return selected


def get_sfx_path(sfx_id: str) -> Optional[str]:
    for sfx in SFX_LIBRARY:
        if sfx["id"] == sfx_id:
            path = SFX_DIR / sfx["file"]
            return str(path) if path.exists() else None
    return None
