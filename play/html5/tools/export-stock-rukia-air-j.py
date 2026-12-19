#!/usr/bin/env python3
"""Export private exact BVN 3.3 Rukia gigai air-J actor/slash composites offline."""
import argparse
import json
from pathlib import Path
import runpy
import struct
import tempfile
import xml.etree.ElementTree as ET
import zlib

from PIL import Image

BASE = runpy.run_path(str(Path(__file__).with_name("export-stock-rukia-walk.py")))
TITLE = runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
J = TITLE["_SPRITES"]
W = BASE["WALK"]
SHA, REQUIRE = W["sha"], W["require"]
TAG = TITLE["tag"]
ACTOR = (65536, 0, 0, 65536, -637, -579)
SLASH = (9991, 48220, -23172, 4804, 177, -1182)
COLOR = ((256, 256, 256, 210), (0, 168, 255, 0))
HIT = (23230, 0, 1, 108720, -105, -632)
IDENT = J["COLOR_IDENTITY"]
NS = "{https://www.free-decompiler.com/flash}"


def source(raw):
    REQUIRE(SHA(raw) == BASE["SOURCE_SHA"], "unrecognized original Rukia SWF")
    root = W["load_timeline"](raw)
    REQUIRE(W["frame_states"](root, 2)[1][1] == {1: (499, BASE["OUTER"], "mc")},
            "wrong form or outer registration")
    actor = W["definition"](root, 39, 499)
    records = list(W["tags"](actor, 4))
    states = J["tracked_frames"](records, set(range(86, 101)))
    planes = {}
    f, sounds = 1, []
    for kind, data in records:
        if kind == 1:
            f += 1
        elif kind == 26 and f in (86, 87) and W["u16"](data, 1) in (23, 26):
            planes[(f, W["u16"](data, 1))] = data
        elif kind in (15, 89) and 86 <= f <= 100:
            sounds.append((f, data.hex()))
    REQUIRE(sounds == [(87, "470000"), (88, "480002a6140000")], "unexpected air J sounds")
    for frame, (label, slots) in states.items():
        REQUIRE(label == {86: "跳砍", 92: "跳砍loop"}.get(frame) and
                set(slots) == ({1, 23, 28} if frame == 86 else {1, 23, 24, 26, 28}) and
                slots[23] == (51 if frame == 86 else 53, ACTOR, None, IDENT) and
                slots[28] == (5, BASE["BODY_MATRIX"], "bdmn", IDENT),
                "unexpected air J actor registration")
        if frame != 86:
            REQUIRE(slots[26] == (70, SLASH, None, COLOR) and slots[24] == (5, HIT, "tkatm", IDENT),
                    "unexpected original slash or contact placement")
    nested = W["definition"](root, 39, 70)
    REQUIRE(W["u16"](nested, 2) == 8, "unexpected slash child period")
    children = W["frame_states"](W["tags"](nested, 4), 8)
    REQUIRE(all(slots == {1: (55 + i * 2, W["IDENTITY"], None)} for i, (_, slots) in enumerate(children)),
            "unexpected original slash child samples")
    return planes


def sprite(ident, placements):
    return struct.pack("<HH", ident, 1) + b"".join(TAG(26, p) for p in placements) + TAG(1) + TAG(0)


def project(raw, planes, child):
    body = zlib.decompress(raw[8:])
    start = W["rect"](body)[1] + 4
    out = []
    for tag, data in W["tags"](body, start):
        if tag == 39 and W["u16"](data) == 499:
            # Acted visuals only: keep source placements and CXFORM unchanged.
            base = bytes([6]) + planes[86, 23][1:]
            air = bytes([6]) + planes[87, 23][1:] + base[5:]
            data = sprite(499, [base] if child == 0 else [air, planes[87, 26]])
        elif child and tag == 39 and W["u16"](data) == 70:
            data = sprite(70, [b"\x06" + struct.pack("<HH", 1, 55 + (child - 1) * 2) + b"\x00"])
        out.append(TAG(tag, data))
    b = body[:start] + b"".join(out)
    return raw[:4] + struct.pack("<I", len(b) + 8) + zlib.compress(b)


def export(main, jar, out):
    raw = BASE["get_source"](main)
    planes = source(raw)
    REQUIRE(SHA(jar.read_bytes()) == TITLE["FFDEC_SHA"], "unexpected FFDec build")
    REQUIRE(not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]), "private output required")
    cels, origin = {}, {}
    with tempfile.TemporaryDirectory() as temp:
        scratch = Path(temp)
        for child in range(9):
            source_path = scratch / f"air-{child}.swf"
            source_path.write_bytes(project(raw, planes, child))
            raster, vector = (scratch / f"{kind}-{child}" for kind in ("png", "svg"))
            TITLE["ffdec"](jar, source_path, raster, "499:1", "499", "sprite", "png")
            TITLE["ffdec"](jar, source_path, vector, "499:1", "499", "sprite", "svg")
            svg = next(vector.rglob("*.svg"))
            group = next(iter(ET.parse(svg).getroot()))
            paint_ids = [int(el.get(NS + "characterId")) for el in group]
            REQUIRE(paint_ids == ([53, 70] if child else [51]), f"unexpected composite paint depth: {paint_ids}")
            ori_x, ori_y = TITLE["translated_origin"](svg)
            origin[child] = (round(-0.55 - ori_x, 8), round(-23.7 - ori_y, 8))
            with Image.open(next(raster.rglob("*.png"))) as img:
                img = img.convert("RGBA")
                REQUIRE(img.getbbox(), "empty verified composite")
                cels[child] = (img.width, img.height, img.tobytes(), None, (0, 0))
    png, width, height, rects = W["build_atlas"](cels)
    out.mkdir(mode=0o700, parents=True, exist_ok=True)
    (out / "rukia.png").write_bytes(png)
    layout = []
    for frame in range(86, 100):
        for child in ([0] if frame == 86 else range(1,9)):
            sx, sy, sw, sh = rects[child]
            x, y = origin[child]
            layout.append(dict(frame=frame, child=child, sx=sx, sy=sy, sw=sw, sh=sh,
                               x=x, y=y, width=sw, height=sh))
    manifest = {"asset": {"path": "stock-rukia-air-j/rukia.png", "sha256": SHA(png),
                          "width": width, "height": height}, "layout": {"airAttack": layout},
                "source": {"game": "BVN 3.3", "sha256": BASE["SOURCE_SHA"], "outerFrame": 2,
                           "outerMatrix": BASE["OUTER"], "actorId": 499, "fps": 30,
                           "firstFrame": 86, "loopFirstFrame": 92, "loopCallbackFrame": 100,
                           "slashSpriteId": 70, "slashChildFrames": 8, "slashMatrix": SLASH,
                           "slashColorTransform": COLOR, "contactMatrix": HIT,
                           "soundStarts": [{"frame":87,"id":71},{"frame":88,"id":72,"outPoint":5286}],
                           "celSha256": {i: SHA(v[2]) for i,v in cels.items()}}}
    target = out / "manifest.json"
    target.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf8")
    print(SHA(target.read_bytes()))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main", type=Path)
    parser.add_argument("ffdec", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    export(args.main, args.ffdec, args.output)
