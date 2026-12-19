#!/usr/bin/env python3
"""Export original BVN 3.3 TIME OVER and DRAW cues to a private directory.

Accepts the canonical main SWF or its exact #226 fight UI member and requires
FFmpeg. Result and ROUND/FIGHT opening packs are authenticated separately.
"""
import argparse
from importlib.util import module_from_spec, spec_from_file_location
import json
from pathlib import Path
import struct
import subprocess
import tempfile
import zlib

SPEC = spec_from_file_location("round_opening_audio", Path(__file__).with_name("export-round-opening-audio.py"))
SOURCE = module_from_spec(SPEC)
SPEC.loader.exec_module(SOURCE)

SCHEMA = "bvn33-round-result-audio/v1"
MANIFEST = "round-result-audio.json"
# name, playable native samples, MPEG-2.5 frame count, raw MP3 SHA-256
CUES = {
    190: ("time-over", 12960, 27, "b1fa9c29acedf1dfb403822ecd04319da241d8db32371c39b0bef64b878ad38a"),
    193: ("draw", 12960, 27, "bd62e15f712f28e96bc7d9502b51fa86286259608c8685ca39d07598614d33fe"),
}
WAV_SHA = {
    190: "861b3d8212b3b0fdf284752c9404b30a3a5c51ded9201f8e943d96fed675dc28",
    193: "5ad0f5fba9a272acb82c19751b356f4deeedbbebbd443b81f70d738f7ea22807",
}
LABELS = {145: "ko", 190: "stop", 200: "winner", 210: "stop", 220: "timeover",
          263: "stop", 267: "drawgame", 309: "stop"}
SOUNDS = {222: 190, 268: 193}


def check_tracks(items):
    root = SOURCE.definition(items, 39, SOURCE.ROOT_ID)
    if SOURCE.u16(root, 2) != 317:
        raise ValueError("canonical result animation root length differs")
    labels, sounds, _ = SOURCE.inspect_clip(root)
    if ({f: label for f, label in labels.items() if f >= 145} != LABELS or
            {f: ident for f, ident in sounds.items() if f >= 145} != SOUNDS):
        raise ValueError("canonical TIME OVER/DRAW result label or sound differs")


def cue_triggers():
    return {
        190: {"track": "root", "sourceFrame": 222, "path": "time-over", "uiAdvancesFromLabel": 2},
        193: {"track": "root", "sourceFrame": 268, "path": "draw", "uiAdvancesFromLabel": 1},
    }


def export(source, out, ffmpeg="ffmpeg"):
    repo = Path(__file__).resolve().parents[3]
    if out.is_symlink():
        raise ValueError("output must be new and private, outside the checkout")
    out = out.resolve()
    if out == repo or out.is_relative_to(repo) or out.exists():
        raise ValueError("output must be new and private, outside the checkout")
    items = SOURCE.read_hud(source)
    check_tracks(items)
    sounds = {ident: SOURCE.mp3_bytes(items, ident, cues=CUES) for ident in CUES}
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".round-result-audio-", dir=out.parent) as name:
        destination = Path(name) / "pack"
        destination.mkdir(mode=0o700)
        cues = []
        for ident, mp3 in sounds.items():
            cue = SOURCE.write_cue(destination, ident, mp3, ffmpeg, cues=CUES, triggers=cue_triggers())
            if cue["sha256"] != WAV_SHA[ident]:
                raise ValueError(f"native PCM pin differs for result sound #{ident}")
            cues.append(cue)
        manifest = {
            "schema": SCHEMA,
            "source": {"mainSha256": SOURCE.MAIN_SHA, "fightUiSha256": SOURCE.FIGHT_UI_SHA,
                       "binarySymbol": SOURCE.BINARY_ID, "rootSymbol": SOURCE.ROOT_ID},
            "timing": {"nativeStageFpsDefault": 60, "rootUiFpsDefault": 30, "timeOverEntry": 220,
                       "timeOverComplete": 263, "drawEntry": 267, "drawComplete": 309,
                       "defaultSoundGain": 0.7},
            "cues": cues,
        }
        (destination / MANIFEST).write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        if out.exists() or out.is_symlink():
            raise ValueError("destination appeared during export; refusing to overwrite")
        destination.rename(out)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    try:
        export(args.source.resolve(), args.output, args.ffmpeg)
    except (OSError, ValueError, struct.error, zlib.error, subprocess.SubprocessError) as exc:
        parser.exit(1, f"Round result audio export refused: {exc}\n")
    print("Exported 2 authenticated source-rate TIME OVER and DRAW audio cues.")


if __name__ == "__main__":
    main()
