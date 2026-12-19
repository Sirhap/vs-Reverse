#!/usr/bin/env python3
"""Export the original BVN 3.3 Rukia gigai F153 swing for private preview."""
import argparse
import json
from pathlib import Path
import runpy

RUKIA = runpy.run_path(str(Path(__file__).with_name("export-stock-rukia-walk.py")))
AUDIO_HELPER = runpy.run_path(str(Path(__file__).with_name("export-naruto-first-j-effects.py")))
ACTOR = 499
SOUND = 72
FRAME = 153
SOURCE_BYTES = 643114
MP3_SHA = "369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826"
WAV_SHA = "aea0cc09bcad43244dcbcaa9de1776fa149b653f30a98132b05781d72ac92b29"


def export(main, out, ffmpeg="ffmpeg"):
    out = out.resolve()
    repo = Path(__file__).resolve().parents[3]
    if out.is_relative_to(repo) or out.exists():
        raise ValueError("a new private output directory outside the checkout is required")
    raw = RUKIA["get_source"](main)
    walk = RUKIA["WALK"]
    require, sha = walk["require"], walk["sha"]
    require(len(raw) == SOURCE_BYTES and sha(raw) == RUKIA["SOURCE_SHA"], "unrecognized Rukia source")
    root = walk["load_timeline"](raw)
    require(walk["frame_states"](root, 2)[1][1] == {1: (ACTOR, RUKIA["OUTER"], "mc")}, "wrong Rukia form")
    actor = walk["definition"](root, 39, ACTOR)
    frame, events, labels = 1, [], []
    for kind, data, *_ in walk["tags"](actor, 4):
        if kind == 1:
            frame += 1
        elif 149 <= frame < 178:
            if kind in (15, 89):
                events.append((frame, kind, data))
            elif kind == 43:
                labels.append((frame, data))
    require(labels == [(149, "砍1\0".encode())], "wrong Rukia J1 clip")
    require(events == [(FRAME, 15, b"\x48\x00\x00")], "missing exact Rukia F153 StartSound")
    # Reuse the MPEG validation and WAV routine, but read the original Rukia
    # DefineSound and require its own authored ID, event and source metadata.
    table = AUDIO_HELPER["write_wave"].__globals__["AUDIO"]
    table[SOUND] = ("rukia-j1-swing.wav", 44100, 8064, 0, 0x2e, 3, 7, MP3_SHA)
    # The audio helper expects positional fields which it discards for sound.
    mp3 = AUDIO_HELPER["read_sound"]([(kind, data, None, None) for kind, data in root], SOUND)
    require(len(mp3) == 2926, "unexpected Rukia swing payload length")
    out.mkdir(mode=0o700, parents=True)
    sound = AUDIO_HELPER["write_wave"](out, SOUND, mp3, ffmpeg)
    require(sound["sha256"] == WAV_SHA and sound["byteLength"] == 16172, "unexpected Rukia swing WAV")
    manifest = {"schema": "bvn33-stock-rukia-j1-audio/v1",
                "source": {"sha256": RUKIA["SOURCE_SHA"], "outerFrame": 2, "actorId": ACTOR,
                           "frame": FRAME, "event": "StartSound", "soundId": SOUND},
                "swing": sound}
    data = (json.dumps(manifest, indent=2) + "\n").encode()
    (out / "manifest.json").write_bytes(data)
    return sha(data)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("main", type=Path)
    p.add_argument("out", type=Path)
    p.add_argument("--ffmpeg", default="ffmpeg")
    opts = p.parse_args()
    print(export(opts.main, opts.out, opts.ffmpeg))
