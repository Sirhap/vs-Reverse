#!/usr/bin/env python3
"""Offline export of canonical BVN 3.3 type-3 heavy impact sprite #651."""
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
J = TITLE["_SPRITES"]
SWF = NORMAL["swf"]
SYMBOL = 651
REPRESENTATIVES = (1, 2, 3, 5, 7, 9, 11, 13, 15)
CACHE = (0, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8)
ORIGIN = (-100.25, -99.85)
SIZE = 195.9991455078125
BITMAP = 195


def confirm(records):
    if struct.unpack_from("<HH", records) != (SYMBOL, 17):
        raise ValueError("wrong heavy effect root")
    frame, live, cels = 1, None, {}
    for kind, payload, *_ in SWF.tags(records, 4):
        if kind == 26:
            if SWF.u16(payload, 1) != 1:
                raise ValueError("unexpected heavy effect depth")
            if frame == 1 and payload[0] == 14:
                live = payload
            elif frame == 2 and payload[0] == 9:
                _, offset = J["matrix"](live, 5)
                live = live[:offset] + payload[3:]
            elif frame in REPRESENTATIVES[2:] and payload[0] == 3 and len(payload) == 5:
                live = live[:3] + payload[3:] + live[5:]
            else:
                raise ValueError("unexpected heavy effect placement")
        elif kind == 28:
            if frame != 17 or payload != b"\1\0":
                raise ValueError("unexpected heavy effect removal")
            live = None
        elif kind == 1:
            if frame == 17:
                if live:
                    raise ValueError("nonblank terminal frame")
            else:
                matrix, offset = J["matrix"](live, 5)
                color, last = J["color_transform"](live, offset)
                want = 636 if frame <= 2 else 636 + ((frame - 1) // 2) * 2
                if (matrix != (45875, 0, 0, 45875, -2005, -1997)
                        or color != ((256, 256, 256, 205), (150, 150, 150, 0) if frame == 1 else (0, 0, 0, 0))
                        or last != len(live) or SWF.u16(live, 3) != want):
                    raise ValueError(f"unexpected source transform F{frame}")
                if frame in REPRESENTATIVES:
                    cels[frame] = live
                elif live != cels[REPRESENTATIVES[CACHE[frame - 1]]]:
                    raise ValueError("unexpected hold")
            frame += 1
        elif kind not in (0, 45):
            raise ValueError("unexpected tagged sound or clip action")
    if frame != 18 or len(cels) != 9:
        raise ValueError("incomplete heavy effect")
    return cels


def export(effect, jar, out):
    if out.resolve().is_relative_to(Path(__file__).resolve().parents[3]):
        raise ValueError("private output required outside repository")
    if SWF.sha(jar.read_bytes()) != TITLE["FFDEC_SHA"]:
        raise ValueError("unexpected FFDec build")
    raw, body, items = NORMAL["read_source"](effect, NORMAL["EFFECT_SHA"])
    if NORMAL["find_class"](items, SYMBOL) != "XG_qdjx":
        raise ValueError("wrong heavy effect SymbolClass")
    sprite, start, end = SWF.definition(items, 39, SYMBOL)
    cels = confirm(sprite)
    atlas = Image.new("RGBA", (BITMAP + 2, (BITMAP + 2) * len(cels)))
    placements = []
    with tempfile.TemporaryDirectory() as private:
        scratch = Path(private)
        for index, (frame, row) in enumerate(cels.items()):
            if SWF.affine_bounds(items, [row]) != (*ORIGIN, SIZE, SIZE):
                raise ValueError("unexpected heavy effect footprint")
            swf = scratch / f"fx-{frame}.swf"
            clip = struct.pack("<HH", SYMBOL, 1) + SWF.raw_tag(26, row) + SWF.raw_tag(1) + SWF.raw_tag(0)
            data = body[:start] + SWF.raw_tag(39, clip) + body[end:]
            swf.write_bytes(raw[:4] + struct.pack("<I", len(data) + 8) + zlib.compress(data))
            target = scratch / f"fx-{frame}"
            TITLE["ffdec"](jar, swf, target, "651:1", "651", "sprite", "png")
            with Image.open(next(target.rglob("*.png"))) as source:
                if source.mode != "RGBA" or source.size not in ((195, 195), (196, 196)):
                    raise ValueError("unexpected private raster footprint")
                image = source.crop((0, 0, BITMAP, BITMAP))
                alpha = image.getchannel("A")
                if not image.getbbox() or alpha.getextrema() != (0, 204):
                    raise ValueError(f"unexpected preserved heavy effect alpha F{frame}: {alpha.getextrema()}")
                sy = 1 + index * (BITMAP + 2)
                atlas.paste(image, (1, sy))
                placements.append(dict(sourceFrame=frame, shapeId=SWF.u16(row, 3), sx=1, sy=sy,
                                       width=BITMAP, height=BITMAP, x=ORIGIN[0], y=ORIGIN[1],
                                       rgbaSha256=SWF.sha(image.tobytes())))
    out.mkdir(mode=0o700, parents=True, exist_ok=True)
    png = out / "heavy-hit.png"
    atlas.save(png, optimize=False, compress_level=9)
    manifest = {
        "schema": "bvn33-stock-heavy-hit-effects/v1",
        "source": {"effectSha256": NORMAL["EFFECT_SHA"], "rasterizer": "FFDec 26.6.0"},
        "heavyContact": {
            "hitType": 3, "symbolId": SYMBOL, "className": "XG_qdjx", "blendMode": "add",
            "randRotate": True, "freezeMs": 400, "playerLayer": True, "sourceFrameCount": 17,
            "firstVisibleSourceFrame": 1, "lastRenderedSourceFrame": 15,
            "removeBeforeSourceFrame": 16, "blankTerminalSourceFrame": 17,
            "cachedCells": CACHE, "firstAnimateRepeatsFirstVisible": True,
            "alphaMultiplier": 205, "firstFrameRgbAdd": 150,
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
