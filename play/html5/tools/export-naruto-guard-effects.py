#!/usr/bin/env python3
"""Offline original BVN 3.3 Naruto type-1 block cue export.

Use the verified local assets/effect.swf and FFDec 26.6.0. The output is a
new private directory outside the checkout. FFDec reads static projections;
no SWF playback, downloads, uploads or code execution from the SWF.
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

EFFECT_SHA = "4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc"
MP3_SHA = "a9c92097314cb874f4e58a6463194b05fe6b355211971039d002047ecda2f05c"
FFDEC = "26.6.0"
EFFECT_ID, SOUND_ID = 571, 14
CEL_FRAMES = (1, 3, 5, 7)
SOURCE_SHAPES = ((556, 558), (560, 562), (564, 566), (568, 570))
CEL_DIMS = ((35, 86), (50, 119), (50, 125), (50, 124))
FULL_DIMS = ((36, 87), (50, 120), (51, 126), (50, 125))
CACHE = (0, 0, 1, 1, 2, 2, 3, 3, None)
PNG_NAME, WAV_NAME, MANIFEST_NAME = (
    "naruto-guard-contact.png", "naruto-guard-contact.wav", "naruto-guard-contact.json",
)
SAMPLE_RATE, PCM_FRAMES, SEEK = 22050, 13824, 0
FIRST_PLACEMENTS = (
    bytes.fromhex("0e01002c02c11c955d84ce0bb1d0a5fe00000000"),
    bytes.fromhex("0602002e0284c204059d991f97c0"),
)
TRAILER = bytes.fromhex("3f0e0d00000001")


def sha(data):
    return hashlib.sha256(data).hexdigest()


def u16(data, at=0):
    return struct.unpack_from("<H", data, at)[0]


def raw_tag(kind, payload=b""):
    size, code = len(payload), kind << 6
    if size >= 63:
        return struct.pack("<HI", code | 63, size) + payload
    return struct.pack("<H", code | size) + payload


def tags(data, index):
    """Yield (kind, data, raw-start, raw-end)."""
    while index + 2 <= len(data):
        start = index
        tag = u16(data, index)
        index += 2
        kind, size = tag >> 6, tag & 63
        if size == 63:
            size = struct.unpack_from("<I", data, index)[0]
            index += 4
        if index + size > len(data):
            raise ValueError("SWF tag extends beyond source bounds")
        yield kind, data[index:index + size], start, index + size
        index += size
        if kind == 0:
            return
    raise ValueError("missing end-of-tags")


def definition(items, kind, symbol):
    matches = [(data, start, end) for k, data, start, end in items if k == kind and u16(data) == symbol]
    if len(matches) != 1:
        raise ValueError(f"expected one definition tag {kind} for symbol #{symbol}")
    return matches[0]


def unpack_source(path):
    file = path.read_bytes()
    if sha(file) != EFFECT_SHA or file[:3] != b"CWS":
        raise ValueError("need the exact verified original BVN 3.3 effect.swf")
    data = zlib.decompress(file[8:])
    if len(data) + 8 != struct.unpack_from("<I", file, 4)[0]:
        raise ValueError("mismatched decompressed length")
    rect_end = (5 + 4 * (data[0] >> 3) + 7) // 8
    return file, data, list(tags(data, rect_end + 4))


def verify_classes(items):
    symbol_names = {}
    for tag, payload, _, _ in items:
        if tag != 76:
            continue
        i = 2
        for _ in range(u16(payload)):
            symbol = u16(payload, i)
            j = payload.index(0, i + 2)
            if symbol in symbol_names:
                raise ValueError("duplicate SymbolClass export")
            symbol_names[symbol] = payload[i + 2:j].decode("utf-8")
            i = j + 1
    if symbol_names.get(EFFECT_ID) != "XG_fyq" or symbol_names.get(SOUND_ID) != "snd_def":
        raise ValueError("guard SymbolClass mapping differs")


def projected_placements(sprite):
    if u16(sprite, 0) != EFFECT_ID or u16(sprite, 2) != 10:
        raise ValueError("unexpected XG_fyq root timeline length")
    frame = 1
    placements = {}
    result = []
    for k, p, *_ in tags(sprite, 4):
        if k == 1:
            if frame <= 8:
                pair = SOURCE_SHAPES[(frame - 1) // 2]
                wanted = {d: base[:3] + struct.pack("<H", sym) + base[5:]
                          for d, (sym, base) in enumerate(zip(pair, FIRST_PLACEMENTS), 1)}
                if placements != wanted:
                    raise ValueError(f"unexpected placements/colour or transforms in source F{frame}")
                if frame in CEL_FRAMES:
                    result.append(tuple(placements.values()))
            if frame == 9 and placements:
                raise ValueError("expected original F9 blank")
            if frame == 10 and placements != {1: FIRST_PLACEMENTS[0]}:
                raise ValueError("expected original discarded F10 partial placement")
            frame += 1
        elif k == 26:
            flags, depth = p[0], u16(p, 1)
            if flags & 1:
                # The stock swaps change only the character at an existing
                # depth. Materialize its retained complete matrix and colour.
                if flags != 3 or len(p) != 5 or depth not in placements:
                    raise ValueError("unexpected PlaceObject2 move fields")
                prev = placements[depth]
                placements[depth] = prev[:3] + p[3:5] + prev[5:]
            else:
                placements[depth] = p
        elif k == 28:
            del placements[u16(p)]
        elif k not in (0, 45):
            raise ValueError(f"unexpected effect sprite control tag {k}")
    if len(result) != 4 or frame != 11:
        raise ValueError("incomplete effect sprite frame projection")
    return result


class Bits:
    def __init__(self, buf, pos):
        self.buf, self.pos = buf, pos * 8

    def read(self, n, signed=False):
        v = 0
        for _ in range(n):
            byte, bit = divmod(self.pos, 8)
            v = v * 2 + ((self.buf[byte] >> (7 - bit)) & 1)
            self.pos += 1
        return v - (1 << n) if signed and n and v >> (n - 1) else v


def shape_rect(payload):
    b = Bits(payload, 2)
    n = b.read(5)
    return tuple(b.read(n, True) for _ in range(4))


def matrix(placement):
    if not placement[0] & 4:
        raise ValueError("expected real matrix on projected PlaceObject2")
    b = Bits(placement, 5)
    a = d = 1
    skew_y = skew_x = 0
    if b.read(1):
        n = b.read(5)
        a, d = b.read(n, True) / 65536, b.read(n, True) / 65536
    if b.read(1):
        n = b.read(5)
        skew_y, skew_x = b.read(n, True) / 65536, b.read(n, True) / 65536
    n = b.read(5)
    return a, skew_y, skew_x, d, b.read(n, True), b.read(n, True)


def affine_bounds(items, placements):
    px, py = [], []
    for tag in placements:
        bounds, *_ = definition(items, 2, u16(tag, 3))
        x1, x2, y1, y2 = shape_rect(bounds)
        a, b, c, d, tx, ty = matrix(tag)
        for x in (x1, x2):
            for y in (y1, y2):
                px.append(a * x + c * y + tx)
                py.append(b * x + d * y + ty)
    return min(px) / 20, min(py) / 20, (max(px) - min(px)) / 20, (max(py) - min(py)) / 20


def swf_projection(original, body, start, end, placements):
    projection = struct.pack("<HH", EFFECT_ID, 1)
    projection += b"".join(raw_tag(26, p) for p in placements) + raw_tag(1) + raw_tag(0)
    data = body[:start] + raw_tag(39, projection) + body[end:]
    return original[:4] + struct.pack("<I", len(data) + 8) + zlib.compress(data)


def audible_mp3(items):
    tag, *_ = definition(items, 14, SOUND_ID)
    payload = tag[9:]
    if tag[2] != 0x2a or struct.unpack_from("<Ih", tag, 3) != (PCM_FRAMES, SEEK) or sha(payload) != MP3_SHA:
        raise ValueError("snd_def DefineSound rate, count, seek, or source bytes differ")
    pos = 0
    for _ in range(PCM_FRAMES // 576):
        h = int.from_bytes(payload[pos:pos + 4], "big")
        # Source is MPEG2 L3, 40kbps, 22050Hz, mono, fixed 130B frame.
        if (h >> 21 != 0x7ff or (h >> 19) & 3 != 2 or (h >> 17) & 3 != 1 or
                (h >> 12) & 15 != 5 or (h >> 10) & 3 != 0 or (h >> 9) & 1 or (h >> 6) & 3 != 3):
            raise ValueError("unexpected snd_def MPEG audio header")
        pos += 130
    if payload[pos:] != TRAILER:
        raise ValueError("unexpected snd_def non-MPEG trailer")
    return payload[:pos]


def write_wave(out, mp3, ffmpeg):
    decoded = subprocess.run(
        [ffmpeg, "-v", "error", "-xerror", "-f", "mp3", "-i", "pipe:0", "-map", "0:a:0",
         "-f", "s16le", "-c:a", "pcm_s16le", "pipe:1"], input=mp3, capture_output=True, check=True, timeout=30,
    ).stdout
    if len(decoded) != PCM_FRAMES * 2:
        raise ValueError("strict decoder did not emit the original PCM frame count")
    file = out / WAV_NAME
    with wave.open(str(file), "wb") as wav:
        wav.setparams((1, 2, SAMPLE_RATE, 0, "NONE", "not compressed"))
        wav.writeframes(decoded)
    return {"file": WAV_NAME, "soundId": SOUND_ID, "soundClass": "snd_def", "mimeType": "audio/wav",
            "rate": SAMPLE_RATE, "channels": 1, "pcmFrames": PCM_FRAMES, "swfSeekSamples": SEEK,
            "sourceMp3Sha256": MP3_SHA, "mpegFrames": PCM_FRAMES // 576, "mpegPayloadBytes": len(mp3),
            "byteLength": file.stat().st_size, "sha256": sha(file.read_bytes())}


def write_atlas(out, pngs, bounds):
    width = max(w for w, _ in CEL_DIMS) + 2
    height = sum(h + 2 for _, h in CEL_DIMS)
    strip = Image.new("RGBA", (width, height))
    cells, row = [], 1
    for frame, full_dim, dim, png, bound in zip(CEL_FRAMES, FULL_DIMS, CEL_DIMS, pngs, bounds, strict=True):
        x, y, raw_w, raw_h = bound
        w, h = dim
        if (int(raw_w), int(raw_h)) != dim:
            raise ValueError("original BitmapData truncated dimensions differ")
        with Image.open(png) as reference:
            if reference.mode != "RGBA" or reference.size != full_dim:
                raise ValueError("unexpected isolated FFDec raster dimensions")
            # Source BitmapData's integer constructor owns the right/bottom
            # clipping. F1's last exporter row includes pixels and is cropped.
            native = reference.crop((0, 0, w, h))
            if not native.getbbox():
                raise ValueError("unanticipated blank guard effect cel")
            strip.paste(native, (1, row))
        cells.append({"sourceFrame": frame, "sx": 1, "sy": row, "width": w, "height": h, "x": x, "y": y})
        row += h + 2
    file = out / PNG_NAME
    strip.save(file, format="PNG", optimize=False, compress_level=9)
    return {"file": PNG_NAME, "mimeType": "image/png", "width": width, "height": height,
            "byteLength": file.stat().st_size, "sha256": sha(file.read_bytes()), "cells": cells}


def export(source, ffdec, output, java="java", ffmpeg="ffmpeg"):
    repo = Path(__file__).resolve().parents[3]
    if output == repo or output.is_relative_to(repo) or output.exists() or output.is_symlink():
        raise ValueError("use a new private output directory outside the checkout")
    original, body, items = unpack_source(source)
    verify_classes(items)
    effect, start, end = definition(items, 39, EFFECT_ID)
    placements = projected_placements(effect)
    bounds = [affine_bounds(items, p) for p in placements]
    mp3 = audible_mp3(items)
    if not ffdec.is_file():
        raise ValueError("missing FFDec JAR")
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".naruto-guard-effects-", dir=output.parent) as name:
        tmp = Path(name)
        dest = tmp / "pack"
        dest.mkdir(mode=0o700)
        rendered = []
        for frame, p in zip(CEL_FRAMES, placements, strict=True):
            projection = tmp / f"source-frame-{frame}.swf"
            projection.write_bytes(swf_projection(original, body, start, end, p))
            raster = tmp / f"raster-{frame}"
            proc = subprocess.run(
                [java, "-Djava.awt.headless=true", "-Xmx600m", "-jar", str(ffdec), "-selectid", "571",
                 "-select", "571:1", "-zoom", "1", "-format", "sprite:png", "-export", "sprite",
                 str(raster), str(projection)], capture_output=True, text=True, check=True, timeout=180,
            )
            if f"v.{FFDEC}\n" not in proc.stdout:
                raise ValueError(f"use FFDec {FFDEC}")
            rendered.append(raster / "DefineSprite_571_XG_fyq" / "1.png")
        manifest = {
            "schema": "bvn33-naruto-light-guard-contact/v1", "effectSha256": EFFECT_SHA,
            "rasterizer": f"FFDec {FFDEC} original placement projections, clipped to AS3 BitmapData extent",
            "normalGuardContact": {
                "incomingHitType": 1, "defenseType": 1, "defenseEffectType": 2,
                "effectClass": "XG_fyq", "symbolId": EFFECT_ID, "sourceFrameCount": 10,
                "cachedCells": CACHE, "lastVisibleSourceFrame": 8, "removeBeforeSourceFrame": 9,
                "firstAnimateRepeatsFirstVisible": True, "freezeMs": 50, "playerLayer": True,
                "blendMode": "add", "followAttackerFacing": True, "randomRotation": False,
                "sound": write_wave(dest, mp3, ffmpeg), "art": write_atlas(dest, rendered, bounds),
            },
        }
        (dest / MANIFEST_NAME).write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        if output.exists() or output.is_symlink():
            raise ValueError("output appeared during export; refusing to overwrite")
        dest.rename(output)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--ffdec", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--java", default="java")
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    try:
        export(args.source.resolve(), args.ffdec.resolve(), args.output.resolve(), args.java, args.ffmpeg)
    except (OSError, ValueError, KeyError, IndexError, struct.error, zlib.error, subprocess.SubprocessError) as exc:
        parser.exit(1, f"Original Naruto guard FX export refused: {exc}\n")
    print("Exported 4 original guard cels (8 visible source frames) and the exact native-rate contact cue.")


if __name__ == "__main__":
    main()
