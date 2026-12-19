#!/usr/bin/env python3
"""Export Rukia gigai's original Air U StartSound events for private preview."""
import argparse
import io
import json
from pathlib import Path
import runpy
import struct
import subprocess
import wave

RUKIA = runpy.run_path(str(Path(__file__).with_name("export-stock-rukia-walk.py")))
SWF = RUKIA["WALK"]
need, sha = SWF["require"], SWF["sha"]
SPECS = (
    (114, 77, 0x2f, 44100, 2, 25344, 0, 25344, 9195,
     "7a18b2b947a39a55b6870fd67f943dcdd932351c434e6f1ccd2a92802379f9ca"),
    (116, 82, 0x2a, 22050, 1, 12691, 1633, 15552, 2808,
     "f1a6eb58546d7139ad2233080554e483ac91eb99a6d21c617a75bc4a633aa3a6"),
)


def export(main, out, ffmpeg):
    out = out.resolve()
    need(not out.is_relative_to(Path(__file__).resolve().parents[3]) and not out.exists(),
         "use a new private output directory outside the checkout")
    raw = RUKIA["get_source"](main)
    need(len(raw) == 643114 and sha(raw) == RUKIA["SOURCE_SHA"], "wrong original Rukia source")
    root = SWF["load_timeline"](raw)
    need(SWF["frame_states"](root, 2)[1][1] == {1: (499, RUKIA["OUTER"], "mc")}, "wrong base form")
    actor = SWF["definition"](root, 39, 499)
    frame, cues, labels = 1, [], []
    for kind, data in SWF["tags"](actor, 4):
        if kind == 1:
            frame += 1
        if not 111 <= frame <= 133:
            continue
        if kind == 43:
            labels.append((frame, data))
        elif kind in (15, 89):
            cues.append((frame, kind, data))
    need(labels == [(111, "跳招\0".encode())], "wrong Air U sequence")
    need(cues == [(114, 15, bytes.fromhex("4d0000")), (116, 15, bytes.fromhex("520000"))],
         "wrong Air U native sound events")
    rows, files = [], []
    for frame, ident, flags, rate, channels, count, seek, decoded, size, mp3_sha in SPECS:
        sound = SWF["definition"](root, 14, ident)
        payload = sound[9:]
        need(sound[2] == flags and struct.unpack_from("<Ih", sound, 3) == (count, seek)
             and len(payload) == size and sha(payload) == mp3_sha, f"wrong Rukia DefineSound #{ident}")
        pcm = subprocess.run([ffmpeg, "-v", "error", "-xerror", "-f", "mp3", "-i", "pipe:0",
                              "-map", "0:a:0", "-c:a", "pcm_s16le", "-f", "s16le", "pipe:1"],
                             input=payload, capture_output=True, check=True, timeout=30).stdout
        need(len(pcm) == decoded * channels * 2 and seek + count <= decoded, "unexpected decoded frame count")
        pcm = pcm[seek * channels * 2:(seek + count) * channels * 2]
        buf = io.BytesIO()
        with wave.open(buf, "wb") as wav:
            wav.setparams((channels, 2, rate, 0, "NONE", "not compressed"))
            wav.writeframes(pcm)
        data = buf.getvalue()
        path = f"rukia-air-u-{ident}.wav"
        files.append((path, data))
        rows.append({"file": path, "actorFrame": frame, "soundId": ident, "rate": rate,
                     "channels": channels, "pcmFrames": count,
                     "decodedPCMFrames": decoded, "swfSeekSamples": seek, "sourceMp3Sha256": mp3_sha,
                     "byteLength": len(data), "sha256": sha(data)})
    encoded = (json.dumps({"schema": "bvn33-stock-rukia-air-u-audio/v1",
                           "source": {"sha256": RUKIA["SOURCE_SHA"], "outerFrame": 2, "actorId": 499},
                           "startSounds": rows}, indent=2) + "\n").encode()
    out.mkdir(mode=0o700, parents=True)
    for name, data in files:
        (out / name).write_bytes(data)
    (out / "manifest.json").write_bytes(encoded)
    return sha(encoded)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("main", type=Path)
    p.add_argument("out", type=Path)
    p.add_argument("--ffmpeg", default="ffmpeg")
    args = p.parse_args()
    print(export(args.main, args.out, args.ffmpeg))
