#!/usr/bin/env python
"""Synthesise scene narration for The Divine Quest with free Edge-TTS.

No API key, no server, no account - the same source the repo's one existing
clip came from. Output is plain MP3 that is precached by the service worker,
so narration works offline exactly like every other vendored asset.

Run from the repo root:
    python scripts/build-narration.py            # only missing clips
    python scripts/build-narration.py --force    # re-render everything
    python scripts/build-narration.py --voice en-US-GuyNeural
    python scripts/build-narration.py --chapters 0,1,2,3

Each clip is the OPENING PARAGRAPH of the scene - the narrated beat - rather
than the whole scene, so a chapter is ~1 minute of audio instead of ~12.
"""
from __future__ import annotations

import argparse
import asyncio
import json
import re
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
VOICE_DIR = ROOT / "assets" / "vendor" / "voice"
MANIFEST = VOICE_DIR / "manifest.json"

# Deep, measured, British: suits a theological narrative better than the
# default US female voice used by the one existing clip.
DEFAULT_VOICE = "en-GB-RyanNeural"
# slightly slower than default reads for scripture-adjacent prose
RATE = "-6%"
PITCH = "-2Hz"

TITLES: dict[int, str] = {}


def load_chapters() -> list[dict]:
    chapters: list[dict] = []
    for name in ("chapters.json",):
        p = ROOT / "content" / name
        if p.exists():
            chapters.extend(json.loads(p.read_text(encoding="utf-8")).get("chapters", []))
    for f in sorted((ROOT / "content").glob("*.json")):
        if f.name == "chapters.json":
            continue
        try:
            data = json.loads(f.read_text(encoding="utf-8"))
        except Exception:
            continue
        if data.get("mergeInto") == "chapters":
            chapters.extend(data.get("chapters", []))
    return chapters


def deep_chapters(chapters: list[dict]) -> list[int]:
    """Chapters that clear the depth bar; only those get narration."""
    out = []
    for i, ch in enumerate(chapters):
        scenes = ch.get("scenes", [])
        if len(scenes) < 3:
            continue
        words = sum(len(s.get("text", "").split()) for s in scenes)
        if scenes and words / len(scenes) < 150:
            continue
        out.append(i)
    return out


def first_paragraph(scene: dict) -> str:
    text = (scene.get("text") or "").strip()
    if not text:
        return ""
    para = re.split(r"\n\s*\n", text)[0].strip()
    return re.sub(r"\s+", " ", para)


async def synth(text: str, out: Path, voice: str, rate: str, pitch: str) -> None:
    communicate = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    await communicate.save(str(out))


async def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", default=DEFAULT_VOICE)
    ap.add_argument("--rate", default=RATE)
    ap.add_argument("--pitch", default=PITCH)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--chapters", default="", help="comma list; default = all deep chapters")
    args = ap.parse_args()

    VOICE_DIR.mkdir(parents=True, exist_ok=True)
    chapters = load_chapters()
    if not chapters:
        print("no chapters found", file=sys.stderr)
        return 1

    if args.chapters:
        wanted = [int(x) for x in args.chapters.split(",") if x.strip()]
    else:
        wanted = deep_chapters(chapters)

    existing: dict[str, dict] = {}
    if MANIFEST.exists():
        try:
            existing = json.loads(MANIFEST.read_text(encoding="utf-8")).get("clips", {})
        except Exception:
            existing = {}

    manifest = {"voice": args.voice, "rate": args.rate, "pitch": args.pitch, "clips": dict(existing)}
    made = skipped = failed = 0

    for ci in wanted:
        ch = chapters[ci]
        for si, scene in enumerate(ch.get("scenes", [])):
            key = f"ch{ci:02d}s{si}"
            out = VOICE_DIR / f"{key}.mp3"
            text = first_paragraph(scene)
            if not text:
                continue
            if out.exists() and not args.force:
                skipped += 1
            else:
                try:
                    await synth(text, out, args.voice, args.rate, args.pitch)
                    made += 1
                except Exception as e:  # network hiccup: never blow up the build
                    print(f"  ! {key}: {e}", file=sys.stderr)
                    failed += 1
                    continue
            manifest["clips"][key] = {
                "file": f"assets/vendor/voice/{key}.mp3",
                "chapter": ci,
                "scene": si,
                "title": ch.get("title", ""),
                "text": text,
            }

    MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"narration: {made} rendered, {skipped} already present, {failed} failed")
    print(f"manifest: {len(manifest['clips'])} clips -> assets/vendor/voice/manifest.json")
    return 0 if failed == 0 else 2


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
