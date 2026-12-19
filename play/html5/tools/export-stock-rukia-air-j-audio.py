#!/usr/bin/env python3
"""Export Rukia gigai's original Air J StartSound events for private preview."""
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
    (87, 71, 0x2f, 2, 13824, None, 5016, "a225415fce5cbe64e8d968a65dfcdfec4ca765ffc0bfa4becc7203c89f4b587a"),
    (88, 72, 0x2e, 1, 8064, 5286, 2926, "369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826"),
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
        if not 86 <= frame <= 100:
            continue
        if kind == 43:
            labels.append((frame, data))
        elif kind in (15, 89):
            cues.append((frame, kind, data))
    need(labels == [(86, "跳砍\0".encode()), (92, "跳砍loop\0".encode())], "wrong Air J sequence")
    need(cues == [(87, 15, bytes.fromhex("470000")), (88, 15, bytes.fromhex("480002a6140000"))],
         "wrong Air J native sound events or out-point")
    rows, files = [], []
    for frame, ident, flags, channels, full_frames, out_point, size, mp3_sha in SPECS:
        sound = SWF["definition"](root, 14, ident)
        payload = sound[9:]
        need(sound[2] == flags and struct.unpack_from("<Ih", sound, 3) == (full_frames, 0)
             and len(payload) == size and sha(payload) == mp3_sha, f"wrong Rukia DefineSound #{ident}")
        pcm = subprocess.run([ffmpeg, "-v", "error", "-xerror", "-f", "mp3", "-i", "pipe:0",
                              "-map", "0:a:0", "-c:a", "pcm_s16le", "-f", "s16le", "pipe:1"],
                             input=payload, capture_output=True, check=True, timeout=30).stdout
        need(len(pcm) == full_frames * channels * 2, "unexpected decoded frame count")
        count = out_point if out_point is not None else full_frames
        need(0 < count <= full_frames, "invalid native Air J OutPoint")
        pcm = pcm[:count * channels * 2]
        buf = io.BytesIO()
        with wave.open(buf, "wb") as wav:
            wav.setparams((channels, 2, 44100, 0, "NONE", "not compressed"))
            wav.writeframes(pcm)
        data = buf.getvalue()
        path = f"rukia-air-j-{ident}.wav"
        files.append((path, data))
        rows.append({"file": path, "actorFrame": frame, "soundId": ident, "rate": 44100,
                     "channels": channels, "pcmFrames": count,
                     "sourcePCMFrames": full_frames, "swfSeekSamples": 0,
                     "startSoundOutPoint44": out_point, "sourceMp3Sha256": mp3_sha,
                     "byteLength": len(data), "sha256": sha(data)})
    encoded = (json.dumps({"schema": "bvn33-stock-rukia-air-j-audio/v1",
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
