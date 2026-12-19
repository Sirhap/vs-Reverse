#!/usr/bin/env python3
"""Offline first-form Naruto first-J swing and normal type-2 contact export.

Use original authenticated BVN 3.3 Naruto/effect SWFs, FFDec 26.6.0,
FFmpeg and Pillow. Exports into a new private directory outside the checkout.
No SWF execution, external downloads, or publication.
"""
import argparse
from importlib.util import module_from_spec, spec_from_file_location
import json
from pathlib import Path
import struct
import subprocess
import tempfile
import wave
import zlib

from PIL import Image

# Reuse the audited SWF tag/RECT/MATRIX reader from the earlier, independent
# guard exporter; do not reuse any of its artwork, IDs, PCM or conditions.
spec = spec_from_file_location("swf_guard_export_helpers", Path(__file__).with_name("export-naruto-guard-effects.py"))
swf = module_from_spec(spec)
spec.loader.exec_module(swf)

NARUTO_SHA = "73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad"
EFFECT_SHA = swf.EFFECT_SHA
FFDEC = "26.6.0"
ACTOR, EFFECT, SWING_SOUND, CONTACT_SOUND = 737, 662, 58, 3
CEL_FRAMES = (1, 3, 5, 7, 9)
CEL_DIMS = ((37, 30), (57, 53), (45, 30), (44, 30), (42, 31))
SOURCE_SHAPES = ((653,), (655,), (657, 657), (659, 659), (661, 661))
CACHE = (0, 0, 1, 1, 2, 2, 3, 3, 4, 4, None)
MANIFEST = "naruto-first-j-effects.json"
PNG = "naruto-j-hit.png"
INITIAL_PLACEMENTS = (
    bytes.fromhex("0e01008d02919afb3349998ea1b8690040100334"),
    bytes.fromhex("0e02009102919af4ccd666903572690040100334"),
)
# file, rate, target PCM count, seek, SWF flag, MPEG version & frame count, payload digest
AUDIO = {
    SWING_SOUND: ("naruto-j-swing.wav", 44100, 8064, 0, 0x2e, 3, 7,
                  "369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826"),
    CONTACT_SOUND: ("naruto-j-hit.wav", 22050, 16128, 1671, 0x2a, 2, 33,
                    "439866e9dda05fa3de8cb0be4e12b694a6b462d09b88340af74c5e0e08bc3996"),
}


def read_source(path, expected):
    file = path.read_bytes()
    if swf.sha(file) != expected or file[:3] != b"CWS":
        raise ValueError(f"canonical source SHA-256 differs for {path.name}")
    body = zlib.decompress(file[8:])
    if len(body) + 8 != struct.unpack_from("<I", file, 4)[0]:
        raise ValueError("decompressed SWF size differs")
    rect_end = (5 + 4 * (body[0] >> 3) + 7) // 8
    return file, body, list(swf.tags(body, rect_end + 4))


def find_class(items, wanted_id):
    names = []
    for k, data, *_ in items:
        if k != 76:
            continue
        p = 2
        for _ in range(swf.u16(data)):
            ident = swf.u16(data, p)
            q = data.index(0, p + 2)
            if ident == wanted_id:
                names.append(data[p + 2:q].decode("utf-8"))
            p = q + 1
    if len(names) != 1:
        raise ValueError(f"missing or duplicate SymbolClass #{wanted_id}")
    return names[0]


def confirm_swing(items):
    if find_class(items, ACTOR) != "naruto_fla.鸣人全动作_1":
        raise ValueError("wrong Naruto clip class")
    actor, *_ = swf.definition(items, 39, ACTOR)
    f, found = 1, []
    for tag, data, *_ in swf.tags(actor, 4):
        if tag == 1:
            f += 1
        elif 128 <= f <= 140 and tag in (15, 89):
            found.append((f, tag, data))
    if found != [(132, 15, b"\x3a\0\0")]:
        raise ValueError("expected only the exact F132 StartSound #58")


def first_j_projections(sprite):
    if struct.unpack_from("<HH", sprite) != (EFFECT, 12):
        raise ValueError("expected twelve canonical XG_qdj root frames")
    f, slots, result = 1, {}, []
    for kind, data, *_ in swf.tags(sprite, 4):
        if kind == 26:
            depth = swf.u16(data, 1)
            if data[0] & 1:
                if data[0] != 3 or len(data) != 5 or depth not in slots:
                    raise ValueError("unexpected XG_qdj character replacement")
                prior = slots[depth]
                slots[depth] = prior[:3] + data[3:5] + prior[5:]
            else:
                slots[depth] = data
        elif kind == 28:
            del slots[swf.u16(data)]
        elif kind == 1:
            if f <= 10:
                pair = SOURCE_SHAPES[(f - 1) // 2]
                wanted = {
                    d: base[:3] + struct.pack("<H", shape) + base[5:]
                    for d, (shape, base) in enumerate(zip(pair, INITIAL_PLACEMENTS), 1)
                }
                if slots != wanted:
                    raise ValueError(f"original XG_qdj placements differ in F{f}")
                if f in CEL_FRAMES:
                    result.append(tuple(slots.values()))
            elif slots:
                raise ValueError("expected F11/F12 blank and no intrinsic sound")
            f += 1
        elif kind not in (0, 45):
            raise ValueError(f"unexpected XG_qdj timeline tag {kind}")
    if f != 13 or len(result) != 5:
        raise ValueError("incomplete XG_qdj projections")
    return result


def projection(file, body, start, end, records):
    p = struct.pack("<HH", EFFECT, 1) + b"".join(swf.raw_tag(26, record) for record in records)
    normalized = body[:start] + swf.raw_tag(39, p + swf.raw_tag(1) + swf.raw_tag(0)) + body[end:]
    return file[:4] + struct.pack("<I", len(normalized) + 8) + zlib.compress(normalized)


def read_sound(items, sound_id):
    _name, rate, frames, seek, flags, version, nframes, payload_sha = AUDIO[sound_id]
    tag, *_ = swf.definition(items, 14, sound_id)
    payload = tag[9:]
    if tag[2] != flags or struct.unpack_from("<Ih", tag, 3) != (frames, seek) or swf.sha(payload) != payload_sha:
        raise ValueError(f"DefineSound #{sound_id} source metadata or bytes differ")
    bitrates = {3: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0],
                2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0]}
    p = 0
    for _ in range(nframes):
        h = int.from_bytes(payload[p:p + 4], "big")
        if (h >> 21 != 0x7ff or (h >> 19) & 3 != version or (h >> 17) & 3 != 1 or
                (h >> 10) & 3 != 0 or (h >> 6) & 3 != 3):
            raise ValueError(f"unexpected MPEG L3 source stream for DefineSound #{sound_id}")
        kbps = bitrates[version][(h >> 12) & 15]
        if not kbps:
            raise ValueError("expected concrete MPEG bitrate")
        p += (144000 if version == 3 else 72000) * kbps // rate + ((h >> 9) & 1)
    if p != len(payload):
        raise ValueError("unexpected trailing bytes in original Naruto first-J MP3")
    return payload


def write_wave(out, sound_id, source, ffmpeg):
    filename, rate, target, seek, _flag, version, nframes, payload_sha = AUDIO[sound_id]
    samples = subprocess.run(
        [ffmpeg, "-v", "error", "-xerror", "-f", "mp3", "-i", "pipe:0", "-map", "0:a:0",
         "-f", "s16le", "-c:a", "pcm_s16le", "pipe:1"],
        input=source, capture_output=True, check=True, timeout=30,
    ).stdout
    if len(samples) != 2 * nframes * (1152 if version == 3 else 576) or len(samples) < 2 * (seek + target):
        raise ValueError(f"unexpected decoded count for DefineSound #{sound_id}")
    file = out / filename
    with wave.open(str(file), "wb") as wav:
        wav.setparams((1, 2, rate, 0, "NONE", "not compressed"))
        wav.writeframes(samples[seek * 2:(seek + target) * 2])
    data = file.read_bytes()
    return {"file": filename, "soundId": sound_id, "mimeType": "audio/wav",
            "rate": rate, "channels": 1, "pcmFrames": target, "swfSeekSamples": seek,
            "sourceMp3Sha256": payload_sha, "byteLength": len(data), "sha256": swf.sha(data)}


def write_atlas(out, pngs, bounds):
    w, h = max(d[0] for d in CEL_DIMS) + 2, sum(d[1] + 2 for d in CEL_DIMS)
    atlas = Image.new("RGBA", (w, h))
    next_row, cells = 1, []
    for f, path, bound, dims in zip(CEL_FRAMES, pngs, bounds, CEL_DIMS, strict=True):
        x, y, bw, bh = bound
        width, height = dims
        if (int(bw), int(bh)) != dims:
            raise ValueError(f"incorrect AS3 BitmapData dimensions at F{f}")
        with Image.open(path) as source:
            if source.mode != "RGBA" or not (width <= source.width <= width + 1) or not (height <= source.height <= height + 1):
                raise ValueError(f"isolated FFDec raster dimensions differ at F{f}")
            image = source.crop((0, 0, width, height))
            if not image.getbbox():
                raise ValueError(f"unexpected blank retained at F{f}")
            atlas.paste(image, (1, next_row))
        cells.append({"sourceFrame": f, "sx": 1, "sy": next_row,
                      "width": width, "height": height, "x": x, "y": y})
        next_row += height + 2
    file = out / PNG
    atlas.save(file, format="PNG", optimize=False, compress_level=9)
    data = file.read_bytes()
    return {"file": PNG, "mimeType": "image/png", "width": w, "height": h, "byteLength": len(data),
            "sha256": swf.sha(data), "cells": cells}


def export(naruto, effect, ffdec, out, java="java", ffmpeg="ffmpeg"):
    repo = Path(__file__).resolve().parents[3]
    if out == repo or out.is_relative_to(repo) or out.exists() or out.is_symlink():
        raise ValueError("a new private output directory outside the checkout is required")
    naruto_items = read_source(naruto, NARUTO_SHA)[2]
    file, body, effect_items = read_source(effect, EFFECT_SHA)
    confirm_swing(naruto_items)
    if find_class(effect_items, EFFECT) != "XG_qdj" or find_class(effect_items, CONTACT_SOUND) != "snd_hit2":
        raise ValueError("incorrect normal type-2 effect class mapping")
    sprite, start, end = swf.definition(effect_items, 39, EFFECT)
    records = first_j_projections(sprite)
    bounds = [swf.affine_bounds(effect_items, fields) for fields in records]
    swing = read_sound(naruto_items, SWING_SOUND)
    normal_hit = read_sound(effect_items, CONTACT_SOUND)
    if not ffdec.is_file():
        raise ValueError("missing FFDec JAR")
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".naruto-first-j-effects-", dir=out.parent) as tmp:
        private = Path(tmp)
        dest = private / "out"
        dest.mkdir(mode=0o700)
        pngs = []
        for f, p in zip(CEL_FRAMES, records, strict=True):
            source = private / f"static-{f}.swf"
            source.write_bytes(projection(file, body, start, end, p))
            raster = private / f"raster-{f}"
            cmd = subprocess.run(
                [java, "-Djava.awt.headless=true", "-Xmx600m", "-jar", str(ffdec), "-selectid", "662",
                 "-select", "662:1", "-zoom", "1", "-format", "sprite:png", "-export", "sprite",
                 str(raster), str(source)],
                capture_output=True, text=True, check=True, timeout=180,
            )
            if f"v.{FFDEC}\n" not in cmd.stdout:
                raise ValueError(f"use FFDec {FFDEC}")
            pngs.append(raster / "DefineSprite_662_XG_qdj" / "1.png")
        metadata = {
            "schema": "bvn33-naruto-first-j-effects/v1",
            "source": {"narutoSha256": NARUTO_SHA, "effectSha256": EFFECT_SHA, "rasterizer": f"FFDec {FFDEC}"},
            "swing": {"frame": 132, "symbolId": ACTOR, "startSoundFlags": 0,
                      **write_wave(dest, SWING_SOUND, swing, ffmpeg)},
            "normalContact": {
                "hitType": 2, "symbolId": EFFECT, "className": "XG_qdj", "soundName": "snd_hit2",
                "freezeMs": 50, "playerLayer": True, "blendMode": "add", "randRotate": True,
                "shake": False, "shine": False, "sourceFrameCount": 12, "cachedCells": CACHE,
                "firstVisibleSourceFrame": 1, "lastVisibleSourceFrame": 10,
                "removeBeforeSourceFrame": 11, "firstAnimateRepeatsFirstVisible": True,
                "sound": write_wave(dest, CONTACT_SOUND, normal_hit, ffmpeg),
                "art": write_atlas(dest, pngs, bounds),
            },
        }
        (dest / MANIFEST).write_text(json.dumps(metadata, indent=2) + "\n", encoding="utf-8")
        if out.exists() or out.is_symlink():
            raise ValueError("output appeared during export; refusing to overwrite")
        dest.rename(out)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("naruto", type=Path)
    parser.add_argument("effect", type=Path)
    parser.add_argument("--ffdec", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--java", default="java")
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    try:
        export(args.naruto.resolve(), args.effect.resolve(), args.ffdec.resolve(),
               args.output.resolve(), args.java, args.ffmpeg)
    except (OSError, ValueError, KeyError, IndexError, struct.error, zlib.error, subprocess.SubprocessError) as exc:
        parser.exit(1, f"Naruto first-J effects export refused: {exc}\n")
    print("Exported original Naruto first-J two sounds and 10-frame normal-contact FX.")


if __name__ == "__main__":
    main()
