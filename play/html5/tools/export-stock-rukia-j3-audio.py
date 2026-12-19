#!/usr/bin/env python3
"""Export both authored Rukia gigai J3 sounds to a private directory."""
import argparse
from array import array
import json
from pathlib import Path
import runpy
import struct
import subprocess
import sys
import wave

RUKIA = runpy.run_path(str(Path(__file__).with_name("export-stock-rukia-walk.py")))
WALK = RUKIA["WALK"]
need, digest = WALK["require"], WALK["sha"]
CUES = (
    (142, 0x2f, 44100, 2, 13824, 0, 5016,
     "c463629f9ea3e561dc330a91344e093fc7a78f1953f03997f6b6f52e27549da1", None),
    (143, 0x2a, 22050, 1, 8261, 1633, 1976,
     "aa640383ff8f8cbe1cf42541a72e6825ffbd731531d7a307f536c7807b7a3302", (20369, 20665)),
)


def export(main, out, ffmpeg):
    out = out.resolve()
    need(not out.is_relative_to(Path(__file__).resolve().parents[3]) and not out.exists(),
         "use a new private directory outside the checkout")
    source = RUKIA["get_source"](main)
    need(len(source) == 643114 and digest(source) == RUKIA["SOURCE_SHA"], "wrong source SWF")
    root = WALK["load_timeline"](source)
    need(WALK["frame_states"](root, 2)[1][1] == {1: (499, RUKIA["OUTER"], "mc")}, "not Rukia gigai")
    actor = WALK["definition"](root, 39, 499)
    frame, cues, labels = 1, [], []
    for tag, data in WALK["tags"](actor, 4):
        if tag == 1:
            frame += 1
        if 204 <= frame <= 240:
            if tag in (15, 89):
                cues.append((frame, tag, data))
            elif tag == 43:
                labels.append((frame, data))
    need(labels == [(204, "砍3\0".encode())], "wrong J3 segment")
    need(cues == [(211, 15, bytes.fromhex("8e0000")),
                  (211, 15, bytes.fromhex("8f00080100000000914fb950"))], "wrong J3 sound events/order")
    envelope = struct.unpack_from("<IHH", cues[1][2], 4)
    need(envelope == (0, *CUES[1][-1]), "wrong envelope")
    rows, files = [], []
    for ident, flags, rate, channels, count, seek, size, sha, gains in CUES:
        definition = WALK["definition"](root, 14, ident)
        payload = definition[9:]
        need(definition[2] == flags and struct.unpack_from("<Ih", definition, 3) == (count, seek)
             and len(payload) == size and digest(payload) == sha, f"wrong DefineSound #{ident}")
        pcm = subprocess.run([ffmpeg, "-v", "error", "-xerror", "-f", "mp3", "-i", "pipe:0",
                              "-map", "0:a:0", "-c:a", "pcm_s16le", "-f", "s16le", "pipe:1"],
                             input=payload, capture_output=True, check=True, timeout=30).stdout
        required = (count + seek) * channels * 2
        need(required <= len(pcm) < required + 1152 * channels * 2, f"wrong decoder length #{ident}")
        pcm = pcm[seek * channels * 2:required]
        if gains:
            need(channels == 1, "expected mono envelope source")
            mono = array("h")
            mono.frombytes(pcm)
            if sys.byteorder != "little":
                mono.byteswap()
            # Signed integer truncation toward zero after applying the original
            # fixed-point channel levels. The WAV then uses ordinary global SFX gain.
            stereo = array("h", (abs(sample) * gain // 32768 * (1 if sample >= 0 else -1)
                                  for sample in mono for gain in gains))
            if sys.byteorder != "little":
                stereo.byteswap()
            pcm = stereo.tobytes()
        from io import BytesIO
        data = BytesIO()
        with wave.open(data, "wb") as wav:
            wav.setparams((2, 2, rate, 0, "NONE", "not compressed"))
            wav.writeframes(pcm)
        encoded = data.getvalue()
        need(len(encoded) == 44 + count * 4, "wrong WAV length")
        name = f"rukia-j3-{ident}.wav"
        files.append((name, encoded))
        rows.append({"file": name, "actorFrame": 211, "soundId": ident, "rate": rate, "channels": 2,
                     "pcmFrames": count, "swfSeekSamples": seek, "sourceChannels": channels,
                     "sourceMp3Sha256": sha, "byteLength": len(encoded), "sha256": digest(encoded),
                     "envelope": None if gains is None else {"pos44": envelope[0],
                     "leftLevel": gains[0], "rightLevel": gains[1], "unity": 32768, "baked": True}})
    manifest = {"schema": "bvn33-stock-rukia-j3-audio/v1",
                "source": {"sha256": RUKIA["SOURCE_SHA"], "outerFrame": 2, "actorId": 499},
                "startSounds": rows}
    data = (json.dumps(manifest, indent=2) + "\n").encode()
    out.mkdir(mode=0o700, parents=True)
    for name, content in files:
        (out / name).write_bytes(content)
    (out / "manifest.json").write_bytes(data)
    return digest(data)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main", type=Path)
    parser.add_argument("out", type=Path)
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    print(export(args.main, args.out, args.ffmpeg))
