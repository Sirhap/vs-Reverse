#!/usr/bin/env python3
"""Offline export of canonical BVN 3.3 type-4 impact sprite #690."""
import argparse
import json
from pathlib import Path
import runpy
import struct
import tempfile
import zlib

from PIL import Image

NORMAL = runpy.run_path(str(Path(__file__).with_name("export-naruto-first-j-effects.py")))
TITLE = runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
SWF = NORMAL["swf"]
SYMBOL = 690
REPS = (1, 3, 5, 7, 9)
DIMS = ((37, 30), (57, 53), (47, 30), (47, 31), (44, 31))
CACHE = (0, 0, 1, 1, 2, 2, 3, 3, 4, 4, None)
INITIAL = (bytes.fromhex("060100a902919afb33499997a39a90"),
           bytes.fromhex("060200ad02919af4ccd666965421f0"))


def confirm(sprite):
    if struct.unpack_from("<HH", sprite) != (SYMBOL, 12):
        raise ValueError("unexpected XG_mfdj root length")
    frame, slots, cels = 1, {}, []
    for kind, payload, *_ in SWF.tags(sprite, 4):
        if kind == 26:
            depth = SWF.u16(payload, 1)
            if payload[0] == 6:
                if (frame, depth) not in ((1, 1), (5, 2)) or payload != INITIAL[depth - 1]:
                    raise ValueError("unexpected light magic source placement")
                slots[depth] = payload
            elif payload[0] == 3 and depth in slots and len(payload) == 5:
                slots[depth] = slots[depth][:3] + payload[3:5] + slots[depth][5:]
            else:
                raise ValueError("unsupported light magic placement")
        elif kind == 28:
            if frame != 11:
                raise ValueError("unexpected light magic terminal removal")
            del slots[SWF.u16(payload)]
        elif kind == 1:
            if frame <= 10:
                shape = 681 + 2 * ((frame - 1) // 2)
                expected = {depth: p[:3] + struct.pack("<H", shape) + p[5:]
                            for depth, p in enumerate(INITIAL[:1 if frame < 5 else 2], 1)}
                if slots != expected:
                    raise ValueError(f"incorrect source shape/placement F{frame}")
                if frame in REPS:
                    cels.append(tuple(slots.values()))
            elif slots:
                raise ValueError("nonblank light magic terminal frame")
            frame += 1
        elif kind not in (0, 45):
            raise ValueError("unexpected light magic sound or action tag")
    if frame != 13 or len(cels) != 5:
        raise ValueError("incomplete light magic timeline")
    return cels


def export(effect, jar, out):
    if out.resolve().is_relative_to(Path(__file__).resolve().parents[3]):
        raise ValueError("private output required outside repository")
    if SWF.sha(jar.read_bytes()) != TITLE["FFDEC_SHA"]:
        raise ValueError("unexpected FFDec build")
    raw, body, items = NORMAL["read_source"](effect, NORMAL["EFFECT_SHA"])
    if NORMAL["find_class"](items, SYMBOL) != "XG_mfdj":
        raise ValueError("wrong original light magic SymbolClass")
    sprite, start, end = SWF.definition(items, 39, SYMBOL)
    cels = confirm(sprite)
    atlas = Image.new("RGBA", (max(w for w, _ in DIMS) + 2, sum(h + 2 for _, h in DIMS)))
    placements, sy = [], 1
    with tempfile.TemporaryDirectory() as private:
        scratch = Path(private)
        for frame, records, (width, height) in zip(REPS, cels, DIMS, strict=True):
            x, y, bw, bh = SWF.affine_bounds(items, records)
            if (int(bw), int(bh)) != (width, height):
                raise ValueError("unexpected authored Flash bitmap footprint")
            source = scratch / f"fx-{frame}.swf"
            clip = (struct.pack("<HH", SYMBOL, 1)
                    + b"".join(SWF.raw_tag(26, p) for p in records)
                    + SWF.raw_tag(1) + SWF.raw_tag(0))
            data = body[:start] + SWF.raw_tag(39, clip) + body[end:]
            source.write_bytes(raw[:4] + struct.pack("<I", len(data) + 8) + zlib.compress(data))
            target = scratch / f"fx-{frame}"
            TITLE["ffdec"](jar, source, target, "690:1", "690", "sprite", "png")
            with Image.open(next(target.rglob("*.png"))) as image:
                if image.mode != "RGBA" or not (width <= image.width <= width + 1 and height <= image.height <= height + 1):
                    raise ValueError("unexpected source raster footprint")
                raster = image.crop((0, 0, width, height))
                if not raster.getbbox():
                    raise ValueError("unexpected blank source raster")
                atlas.paste(raster, (1, sy))
                placements.append(dict(sourceFrame=frame, shapeIds=[SWF.u16(p, 3) for p in records],
                                       sx=1, sy=sy, width=width, height=height, x=x, y=y,
                                       rgbaSha256=SWF.sha(raster.tobytes())))
            sy += height + 2
    out.mkdir(mode=0o700, parents=True, exist_ok=True)
    png = out / "light-magic-hit.png"
    atlas.save(png, optimize=False, compress_level=9)
    manifest = {
        "schema": "bvn33-stock-light-magic-hit-effects/v1",
        "source": {"effectSha256": NORMAL["EFFECT_SHA"], "rasterizer": "FFDec 26.6.0"},
        "lightMagicContact": {
            "hitType": 4, "symbolId": SYMBOL, "className": "XG_mfdj", "blendMode": "add",
            "randRotate": True, "freezeMs": 50, "soundName": "snd_hit2", "soundId": 3,
            "playerLayer": True, "sourceFrameCount": 12, "firstVisibleSourceFrame": 1,
            "lastRenderedSourceFrame": 10, "removeBeforeSourceFrame": 11,
            "blankTerminalSourceFrames": [11, 12], "cachedCells": CACHE, "firstAnimateRepeatsFirstVisible": True,
            "art": {"file": png.name, "width": atlas.width, "height": atlas.height,
                    "sha256": SWF.sha(png.read_bytes()), "cells": placements},
        },
    }
    result = out / "manifest.json"
    result.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf8")
    print(SWF.sha(result.read_bytes()))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("effect", type=Path)
    parser.add_argument("ffdec", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    export(args.effect, args.ffdec, args.output)
