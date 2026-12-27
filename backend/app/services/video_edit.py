import os
from pathlib import Path
from typing import List, Dict, Any, Optional
from moviepy.editor import VideoFileClip, AudioFileClip, TextClip, CompositeVideoClip, concatenate_videoclips
from app.core.config import OUTPUT_DIR

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


def _make_caption_clips(captions: List[Dict[str, Any]], video_size, brand: Dict[str, Any]) -> List[Any]:
    clips = []
    font = brand.get("font", "Inter")
    color = brand.get("primary_color", "#2563eb")
    position = brand.get("caption_position", "bottom")
    style = brand.get("caption_style", "modern")

    for cap in captions:
        try:
            txt = TextClip(
                cap["text"],
                fontsize=24,
                color=color,
                font=font,
                method="caption",
                size=(int(video_size[0] * 0.9), None),
                align="center",
            )
            txt = txt.set_start(cap["start"]).set_end(cap["end"])
            if position == "bottom":
                txt = txt.set_position(("center", "bottom"))
            elif position == "top":
                txt = txt.set_position(("center", "top"))
            else:
                txt = txt.set_position(("center", "center"))
            clips.append(txt)
        except Exception:
            continue
    return clips


def export_video(video_path: str, audio_path: str, output_path: str,
                 captions: Optional[List[Dict[str, Any]]] = None,
                 brand: Optional[Dict[str, Any]] = None) -> str:
    """Combine video, mixed audio, and captions into a final MP4."""
    if not os.path.exists(video_path):
        raise FileNotFoundError(f"Video not found: {video_path}")
    if not os.path.exists(audio_path):
        raise FileNotFoundError(f"Audio not found: {audio_path}")

    brand = brand or {}
    video = VideoFileClip(video_path)
    audio = AudioFileClip(audio_path)

    # Trim audio/video to the shorter duration
    duration = min(video.duration, audio.duration)
    video = video.subclip(0, duration)
    audio = audio.subclip(0, duration)
    video = video.set_audio(audio)

    clips = [video]
    if captions:
        clips.extend(_make_caption_clips(captions, video.size, brand))

    final = CompositeVideoClip(clips)
    final = final.set_duration(duration)

    final.write_videofile(
        output_path,
        codec="libx264",
        audio_codec="aac",
        temp_audiofile="temp-audio.m4a",
        remove_temp=True,
        verbose=False,
        logger=None,
    )

    video.close()
    audio.close()
    final.close()
    return output_path
