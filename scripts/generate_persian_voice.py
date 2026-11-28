#!/usr/bin/env python3
"""Generate Persian dialogue audio for NOVA using Microsoft Edge neural voices."""
import asyncio
import json
import subprocess
import tempfile
import wave
from pathlib import Path

import edge_tts

SKIT_DIR = Path("engine/public/skits/nova-procrastination")
VOICE_BY_SPEAKER = {
    "milo": "fa-IR-FaridNeural",
    "june": "fa-IR-DilaraNeural",
}

async def main():
    skit = json.loads((SKIT_DIR / "skit.json").read_text(encoding="utf-8"))
    voice_dir = SKIT_DIR / "voice"
    voice_dir.mkdir(parents=True, exist_ok=True)
    manifest = {"schemaVersion": 1, "lines": []}

    for beat in skit["beats"]:
        if beat.get("silent") or not beat.get("line"):
            continue
        speaker = beat["speaker"]
        voice = VOICE_BY_SPEAKER.get(speaker)
        if not voice:
            raise ValueError(f"No Persian voice configured for speaker: {speaker}")

        mp3_path = voice_dir / f'{beat["id"]}.mp3'
        wav_path = voice_dir / f'{beat["id"]}.wav'
        communicate = edge_tts.Communicate(beat["line"], voice, rate="+4%")
        await communicate.save(str(mp3_path))

        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error", "-i", str(mp3_path),
            "-ac", "1", "-ar", "24000", "-c:a", "pcm_s16le", str(wav_path)
        ], check=True)
        mp3_path.unlink(missing_ok=True)

        with wave.open(str(wav_path), "rb") as audio:
            duration_ms = round(audio.getnframes() * 1000 / audio.getframerate())

        manifest["lines"].append({
            "id": beat["id"],
            "speaker": speaker,
            "text": beat["line"],
            "audio": f'voice/{beat["id"]}.wav',
            "durationMs": duration_ms,
        })
        print(f'Persian voice ready: {beat["id"]} / {voice} / {duration_ms} ms')

    (SKIT_DIR / "voice.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f'Created Persian voice manifest with {len(manifest["lines"])} spoken lines.')

if __name__ == "__main__":
    asyncio.run(main())
