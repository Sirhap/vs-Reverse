#!/usr/bin/env python3
"""Offline export of the original BVN 3.3 Ichigo first-J swing and type-1 hit assets.

Requires verified local Ichigo/effect SWFs, FFDec 26.6.0, ffmpeg and Pillow.
Writes only to a new private directory outside the repository, never runs SWF.
"""
import argparse
import hashlib
import json
from pathlib import Path
import struct
import subprocess
import tempfile
import wave
import zlib

from PIL import Image

ICHIGO_SHA = "8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"
EFFECT_SHA = "4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc"
FFDEC = "26.6.0"
CELL_W, CELL_H = 114, 119
OFFSET_X, OFFSET_Y = -1154 / 20, -1073 / 20
UNIQUE = (1, 2, 4, 6, 8)
CACHE = (0, 1, 1, 2, 2, 3, 3, 4, 4)  # source F1..9; F9 triggers removal before drawing
PNG_NAME = "ichigo-j-hit.png"
MANIFEST_NAME = "ichigo-first-j-effects.json"
SOUNDS = {
    73: ("ichigo-j-swing.wav", 44100, 8064, 0, 0x2e,
         "369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826"),
    27: ("ichigo-j-hit.wav", 22050, 7423, 1671, 0x2a,
         "b15b649c6b1aa32f8a715f0b2e9a3e306c7e7006e0396fcb34a30471c0e31db0"),
}
PLACEMENTS = (
    (1, 26, "060100fe01c5097c84be32dfaf3c"),
    (2, 26, "0301000002"), (4, 26, "0301000202"),
    (6, 26, "0301000402"), (8, 26, "0301000602"), (10, 28, "0100"),
)


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def u16(data: bytes, at: int = 0) -> int:
    return struct.unpack_from("<H", data, at)[0]


def swf_body(path: Path, expected_sha: str) -> bytes:
    raw = path.read_bytes()
    if sha(raw) != expected_sha or raw[:3] != b"CWS":
        raise ValueError(f"source hash or format mismatch for {path.name}")
    body = zlib.decompress(raw[8:])
    if len(body) + 8 != struct.unpack_from("<I", raw, 4)[0]:
        raise ValueError("SWF expanded length does not match")
    return body


def tags(data: bytes, pos: int):
    while pos + 2 <= len(data):
        header = u16(data, pos)
        kind, size = header >> 6, header & 63
        pos += 2
        if size == 63:
            size = struct.unpack_from("<I", data, pos)[0]
            pos += 4
        if pos + size > len(data):
            raise ValueError("SWF tag extends past input")
        yield kind, data[pos:pos + size]
        pos += size
        if kind == 0:
            return
    raise ValueError("SWF tag stream missing End")


def root_tags(body: bytes):
    rect_end = (5 + 4 * (body[0] >> 3) + 7) // 8
    return list(tags(body, rect_end + 4))


def definition(items, kind, symbol):
    matches = [data for tag, data in items if tag == kind and u16(data) == symbol]
    if len(matches) != 1:
        raise ValueError(f"missing or duplicate tag {kind} symbol {symbol}")
    return matches[0]


def frame_items(sprite):
    frame = 1
    for tag, data in tags(sprite, 4):
        if tag == 1:
            frame += 1
        else:
            yield frame, tag, data


def classes(items):
    result = {}
    for tag, payload in items:
        if tag != 76:
            continue
        pos = 2
        for _ in range(u16(payload)):
            id_ = u16(payload, pos)
            end = payload.index(0, pos + 2)
            if id_ in result:
                raise ValueError("duplicate SymbolClass")
            result[id_] = payload[pos + 2:end].decode("utf-8")
            pos = end + 1
    return result


def verify_source_topology(ichigo, effect):
    j1 = definition(ichigo, 39, 642)
    cues = [(f, k, p) for f, k, p in frame_items(j1) if 128 <= f <= 139 and k in (15, 89)]
    if cues != [(131, 15, b"\x49\0\0")]:
        raise ValueError("expected one exact Ichigo F131 StartSound #73")
    ids = classes(effect)
    if ids.get(27) != "snd_kan1" or ids.get(519) != "XG_kan2":
        raise ValueError("type-1 hit SymbolClass names differ")
    sprite = definition(effect, 39, 519)
    moves = [(f, k, p.hex()) for f, k, p in frame_items(sprite) if k in (4, 5, 26, 28, 70)]
    if u16(sprite, 2) != 10 or moves != list(PLACEMENTS):
        raise ValueError("effect sprite frame/placement timeline differs")
    if any(k in (15, 89) for _f, k, _p in frame_items(sprite)):
        raise ValueError("type-1 hit sprite should not play intrinsic sounds")


def read_sound(items, sound_id):
    _filename, rate, frames, seek, flags, payload_sha = SOUNDS[sound_id]
    tag = definition(items, 14, sound_id)
    if (tag[2] != flags or rate != (5512, 11025, 22050, 44100)[(flags >> 2) & 3]
            or struct.unpack_from("<Ih", tag, 3) != (frames, seek) or sha(tag[9:]) != payload_sha):
        raise ValueError(f"DefineSound #{sound_id} metadata or MP3 bytes differ")
    return tag[9:]


def write_wave(out, sound_id, source, ffmpeg):
    filename, rate, sample_count, seek, _flags, payload_sha = SOUNDS[sound_id]
    p = subprocess.run([ffmpeg, "-v", "error", "-f", "mp3", "-i", "pipe:0",
                        "-map", "0:a:0", "-f", "s16le", "-c:a", "pcm_s16le", "pipe:1"],
                       input=source, capture_output=True, check=True, timeout=30)
    start, stop = seek * 2, (seek + sample_count) * 2
    if len(p.stdout) != {73: 16128, 27: 20736}[sound_id] or stop > len(p.stdout):
        raise ValueError(f"raw decoded duration differs for DefineSound #{sound_id}")
    target = out / filename
    with wave.open(str(target), "wb") as wav:
        wav.setparams((1, 2, rate, 0, "NONE", "not compressed"))
        wav.writeframes(p.stdout[start:stop])
    data = target.read_bytes()
    return {"soundId": sound_id, "file": filename, "mimeType": "audio/wav",
            "rate": rate, "channels": 1, "pcmFrames": sample_count,
            "swfSeekSamples": seek, "sourceMp3Sha256": payload_sha,
            "byteLength": len(data), "sha256": sha(data)}


def create_atlas(raw, out):
    strip = Image.new("RGBA", (CELL_W + 2, (CELL_H + 2) * len(UNIQUE)))
    descriptors, frames = [], []
    for source_frame in range(1, 10):
        with Image.open(raw / f"{source_frame}.png") as given:
            if given.size != (115, 120) or given.mode != "RGBA":
                raise ValueError("unexpected FFDec sprite raster")
            im = given.crop((0, 0, CELL_W, CELL_H))
            # Flash BitmapData uses int width/height instead of FFDec's +1.
            if (given.crop((CELL_W, 0, 115, 120)).getbbox() or
                    given.crop((0, CELL_H, CELL_W, 120)).getbbox() or not im.getbbox()):
                raise ValueError("transparency outside the runtime-sized bitmap differs")
            frames.append(im)
    for i, source_frame in enumerate(UNIQUE):
        sy = 1 + i * (CELL_H + 2)
        strip.paste(frames[source_frame - 1], (1, sy))
        descriptors.append({"sourceFrame": source_frame, "sx": 1, "sy": sy,
                            "width": CELL_W, "height": CELL_H, "x": OFFSET_X, "y": OFFSET_Y})
    for i, cell in enumerate(CACHE):
        if frames[i].tobytes() != frames[UNIQUE[cell] - 1].tobytes():
            raise ValueError("authored repeated-frame RGBA mismatch")
    path = out / PNG_NAME
    strip.save(path, format="PNG", optimize=False, compress_level=9)
    data = path.read_bytes()
    return {"file": PNG_NAME, "mimeType": "image/png", "width": strip.width,
            "height": strip.height, "byteLength": len(data), "sha256": sha(data),
            "cells": descriptors}


def export(ichigo, effect, ffdec, out, java, ffmpeg):
    repo = Path(__file__).resolve().parents[3]
    if out == repo or out.is_relative_to(repo) or out.exists() or out.is_symlink():
        raise ValueError("use a new private output directory outside the checkout")
    ichigo_items = root_tags(swf_body(ichigo, ICHIGO_SHA))
    effect_items = root_tags(swf_body(effect, EFFECT_SHA))
    verify_source_topology(ichigo_items, effect_items)
    if not ffdec.is_file():
        raise ValueError("missing FFDec JAR")
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".ichigo-hit1-", dir=out.parent) as tmp:
        p = Path(tmp)
        raw = p / "raster"
        dest = p / "pack"
        dest.mkdir(mode=0o700)
        cmd = subprocess.run([java, "-Djava.awt.headless=true", "-Xmx600m", "-jar", str(ffdec),
                              "-selectid", "519", "-select", "519:1-9", "-zoom", "1",
                              "-format", "sprite:png", "-export", "sprite", str(raw), str(effect)],
                             capture_output=True, text=True, check=True, timeout=180)
        if f"v.{FFDEC}\n" not in cmd.stdout:
            raise ValueError(f"use FFDec {FFDEC}")
        meta = {
            "schema": "bvn33-ichigo-first-j-effects/v1",
            "source": {"ichigoSha256": ICHIGO_SHA, "effectSha256": EFFECT_SHA, "rasterizer": f"FFDec {FFDEC}"},
            "swing": {"frame": 131, "symbolId": 642, "startSoundFlags": 0,
                      **write_wave(dest, 73, read_sound(ichigo_items, 73), ffmpeg)},
            "normalContact": {
                "hitType": 1, "symbolId": 519, "className": "XG_kan2", "soundName": "snd_kan1",
                "freezeMs": 50, "playerLayer": True, "blendMode": "add", "randRotate": True,
                "shake": False, "shine": False, "sourceFrameCount": 10, "cachedCells": CACHE,
                "firstVisibleSourceFrame": 1, "lastVisibleSourceFrame": 8,
                "removeBeforeSourceFrame": 9, "firstAnimateRepeatsFirstVisible": True,
                "sound": write_wave(dest, 27, read_sound(effect_items, 27), ffmpeg),
                "art": create_atlas(raw / "DefineSprite_519_XG_kan2", dest),
            },
        }
        (dest / MANIFEST_NAME).write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
        if out.exists() or out.is_symlink():
            raise ValueError("output appeared during export; refusing to overwrite")
        dest.rename(out)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ichigo", type=Path)
    parser.add_argument("effect", type=Path)
    parser.add_argument("--ffdec", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--java", default="java")
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    try:
        export(args.ichigo.resolve(), args.effect.resolve(), args.ffdec.resolve(),
               args.output.resolve(), args.java, args.ffmpeg)
    except (OSError, ValueError, struct.error, zlib.error, subprocess.SubprocessError) as exc:
        parser.exit(1, f"Original Ichigo J export refused: {exc}\n")
    print("Exported source-backed private first-J swing, type-1 effect atlas and contact cue.")


if __name__ == "__main__":
    main()
