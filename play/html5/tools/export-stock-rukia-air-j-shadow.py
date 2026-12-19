#!/usr/bin/env python3
"""Reconstruct private BVN 3.3 Air-J blue snapshot cels in offline FFDec.

This source-derived projection is not a claim of Adobe BitmapData byte parity.
"""
import argparse
import json
from pathlib import Path
import runpy
import struct
import tempfile
import xml.etree.ElementTree as ET
import zlib

from PIL import Image

AIR = runpy.run_path(str(Path(__file__).with_name("export-stock-rukia-air-j.py")))
BASE, TITLE, W = (AIR[k] for k in ("BASE", "TITLE", "W"))
SHA, REQUIRE = W["sha"], W["require"]
TAG = TITLE["tag"]
PARENT = 65000
OFFSETS = (0, 100, 255, 0)
EXPECTED_BASE = "0ad9b5df777ee99849a742f1c6a9ec585f49c933a07b51d93b6466a83d986237"


def parent_projection(raw, planes, child):
    file = AIR["project"](raw, planes, child)
    body = zlib.decompress(file[8:])
    start = W["rect"](body)[1] + 4
    # CXFORMWITHALPHA: hasAdd=1, hasMult=0, nbits=9, RGBA addends.
    bits = "10" + format(9, "04b") + "".join(format(x, "09b") for x in OFFSETS)
    bits += "0" * (-len(bits) % 8)
    cx = int(bits, 2).to_bytes(len(bits) // 8, "big")
    placement = bytes([0x0a]) + struct.pack("<HH", 1, 499) + cx
    expected = ((256, 256, 256, 256), OFFSETS)
    REQUIRE(AIR["J"]["color_transform"](placement, 5)[0] == expected,
            "blue parent CXFORM encoding differs")
    parent = TAG(39, AIR["sprite"](PARENT, [placement]))
    out = [body[:start]]
    for kind, data in W["tags"](body, start):
        if kind in (2, 22, 32, 36, 39, 83):
            REQUIRE(W["u16"](data) != PARENT, "private synthetic symbol already exists")
        if kind == 0:
            out.append(parent)
        out.append(TAG(kind, data))
    b = b"".join(out)
    return file[:4] + struct.pack("<I", len(b) + 8) + zlib.compress(b)


def export(main, jar, base_manifest, out):
    raw = BASE["get_source"](main)
    planes = AIR["source"](raw)
    REQUIRE(SHA(jar.read_bytes()) == TITLE["FFDEC_SHA"], "unexpected FFDec build")
    REQUIRE(SHA(base_manifest.read_bytes()) == EXPECTED_BASE, "unexpected original Air-J atlas manifest")
    REQUIRE(not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]), "private output required")
    base = json.loads(base_manifest.read_bytes())
    src = base_manifest.parent / "rukia.png"
    REQUIRE(SHA(src.read_bytes()) == base["asset"]["sha256"], "unsigned reference RGBA atlas")
    signed = {row["child"]: row for row in base["layout"]["airAttack"] if row["frame"] == 87}
    cels, registers = {}, {}
    with Image.open(src) as base_atlas, tempfile.TemporaryDirectory() as temp:
        scratch = Path(temp)
        for child in range(1, 9):
            source = scratch / f"shadow-{child}.swf"
            source.write_bytes(parent_projection(raw, planes, child))
            raster, vector = (scratch / f"{kind}-{child}" for kind in ("png", "svg"))
            TITLE["ffdec"](jar, source, raster, f"{PARENT}:1", str(PARENT), "sprite", "png")
            TITLE["ffdec"](jar, source, vector, f"{PARENT}:1", str(PARENT), "sprite", "svg")
            svg = next(vector.rglob("*.svg"))
            group = next(iter(ET.parse(svg).getroot()))
            REQUIRE([int(c.get(AIR["NS"] + "characterId")) for c in group] == [499],
                    "unexpected source parent display")
            ox, oy = TITLE["translated_origin"](svg)
            x, y = round(-0.55 - ox, 8), round(-23.7 - oy, 8)
            row = signed[child]
            with Image.open(next(raster.rglob("*.png"))) as image:
                rgba = image.convert("RGBA")
                REQUIRE((x, y, *rgba.size) == (row["x"], row["y"], row["width"], row["height"]),
                        f"unexpected shadow registration F87 child {child}: {(x,y,*rgba.size)}")
                old = base_atlas.crop((row["sx"], row["sy"], row["sx"] + row["sw"], row["sy"] + row["sh"])).convert("RGBA")
                REQUIRE(rgba.getchannel("A").tobytes() == old.getchannel("A").tobytes(),
                        f"parent transform did not preserve transparent footprint for child {child}")
                pixels = rgba.tobytes()
                REQUIRE(pixels != old.tobytes() and rgba.getbbox(), "parent color transform has no effect")
                cels[child] = (rgba.width, rgba.height, pixels, None, (0, 0))
                registers[child] = (x, y)
    png, width, height, rects = W["build_atlas"](cels)
    out.mkdir(mode=0o700, parents=True, exist_ok=True)
    (out / "rukia.png").write_bytes(png)
    layout = []
    for frame in range(87, 100):
        for child in range(1, 9):
            sx, sy, sw, sh = rects[child]
            x, y = registers[child]
            layout.append(dict(frame=frame, child=child, sx=sx, sy=sy, sw=sw, sh=sh,
                               x=x, y=y, width=sw, height=sh))
    manifest = {"asset": {"path": "stock-rukia-air-j-shadow/rukia.png", "sha256": SHA(png),
                          "width": width, "height": height}, "layout": {"airAttackShadow": layout},
                "source": {"game": "BVN 3.3", "sha256": BASE["SOURCE_SHA"], "outerFrame": 2,
                           "outerMatrix": BASE["OUTER"], "actorId": 499, "slashSpriteId": 70,
                           "parentColorTransform": {"multiply": [256]*4, "add": OFFSETS},
                           "referenceManifestSha256": EXPECTED_BASE, "preservedReferenceAlpha": True,
                           "rasterizer": "FFDec 26.6.0 source reconstruction, not Adobe BitmapData parity",
                           "celSha256": {i: SHA(v[2]) for i, v in cels.items()}}}
    target = out / "manifest.json"
    target.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf8")
    print(SHA(target.read_bytes()))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main", type=Path)
    parser.add_argument("ffdec", type=Path)
    parser.add_argument("base_manifest", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    export(args.main, args.ffdec, args.base_manifest, args.output)
