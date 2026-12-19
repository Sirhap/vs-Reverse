#!/usr/bin/env python3
"""Export authenticated BVN 3.3 Rukia gigai Air-U art via offline FFDec."""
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
SHA, REQUIRE, TAG = W["sha"], W["require"], TITLE["tag"]
MATRIX = (65536, 0, 0, 65536, -721, -560)
SPAN = ((112, 74), (114, 76), (115, 79), (116, 81), (117, 84), (118, 85), (119, 87),
        (120, 89), (121, 91), (122, 93), (123, 95), (125, 97), (127, 99), (129, 101),
        (131, 103), (132, 105))
HIT1, HIT2 = (98911, 0, 0, 159131, 343, -1), (116074, 0, 0, 188992, 348, -1)
NS = "{https://www.free-decompiler.com/flash}"


def verify(raw):
    REQUIRE(SHA(raw) == BASE["SOURCE_SHA"], "unrecognized original actor SWF")
    root = W["load_timeline"](raw)
    get = lambda kind, ident: W["definition"](root, kind, ident)
    REQUIRE(W["frame_states"](root, 2)[1][1] == {1: (499, BASE["OUTER"], "mc")},
            "wrong original form/outer placement")
    records = list(W["tags"](get(39, 499), 4))
    states = J["tracked_frames"](records, set(range(111, 134)))
    f, matrix_bytes, sounds = 1, None, []
    for kind, data in records:
        if kind == 1:
            f += 1
        elif kind == 26 and f == 111 and W["u16"](data, 1) == 23:
            matrix, end = W["matrix"](data, 5)
            REQUIRE(matrix == MATRIX and end == len(data), "unexpected original bitmap matrix")
            matrix_bytes = data[5:end]
        elif kind in (15, 89) and 111 <= f <= 133:
            sounds.append((f, data.hex()))
    REQUIRE(matrix_bytes and sounds == [(114, "4d0000"), (116, "520000")], "unexpected air-U pose/sounds")
    shapes = []
    for f in range(111, 133):
        label, slots = states[f]
        shape = next(s for end, s in SPAN if f <= end)
        depth = 24 if 117 <= f <= 123 else 23
        active_hit = 116 <= f <= 119
        ident = J["COLOR_IDENTITY"]
        REQUIRE(label == ("跳招" if f == 111 else None) and
                set(slots) == ({1, 28, depth} | ({25} if active_hit else set())) and
                slots[depth] == (shape, MATRIX, None, ident) and
                slots[28] == (5, BASE["BODY_MATRIX"], "bdmn", ident),
                "unexpected Air-U root art or body")
        if active_hit:
            REQUIRE(slots[25] == (5, HIT1 if f < 118 else HIT2, "tzatm", ident),
                    "unexpected hidden tzatm placement")
        get(22 if 117 <= f <= 123 else 2, shape)
        shapes.append((depth, shape))
    return matrix_bytes, shapes


def projection(raw, matrix_bytes, shapes):
    body = zlib.decompress(raw[8:])
    start = W["rect"](body)[1] + 4
    children, previous = [], None
    for depth, shape in shapes:
        if (depth, shape) != previous:
            if previous:
                children.append(TAG(28, struct.pack("<H", previous[0])))
            children.append(TAG(26, b"\x06" + struct.pack("<HH", depth, shape) + matrix_bytes))
            previous = (depth, shape)
        children.append(TAG(1))
    projected = struct.pack("<HH", 499, len(shapes)) + b"".join(children) + TAG(0)
    raw_tags = [TAG(kind, projected if kind == 39 and W["u16"](data) == 499 else data)
                for kind, data in W["tags"](body, start)]
    result = body[:start] + b"".join(raw_tags)
    return raw[:4] + struct.pack("<I", len(result) + 8) + zlib.compress(result)


def rasterize(raw, jar, scratch, name, matrix, shapes):
    filename = scratch / f"{name}.swf"
    filename.write_bytes(projection(raw, matrix, shapes))
    paths = {fmt: scratch / f"{name}-{fmt}" for fmt in ("png", "svg")}
    for fmt, target in paths.items():
        TITLE["ffdec"](jar, filename, target, f"499:1-{len(shapes)}", "499", "sprite", fmt)
    rows = []
    for index, (_, shape) in enumerate(shapes, 1):
        svg = next(paths["svg"].rglob(f"{index}.svg"))
        group = next(iter(ET.parse(svg).getroot()))
        REQUIRE([int(c.get(NS + "characterId")) for c in group] == [shape],
                "offline renderer changed original paint order")
        origin = TITLE["translated_origin"](svg)
        with Image.open(next(paths["png"].rglob(f"{index}.png"))) as raster:
            image = raster.convert("RGBA")
            REQUIRE(image.getbbox(), "empty source Air-U frame")
            rows.append((shape, origin, image))
    return rows


def export(main, jar, out):
    raw = BASE["get_source"](main)
    matrix, shapes = verify(raw)
    REQUIRE(SHA(jar.read_bytes()) == TITLE["FFDEC_SHA"], "unexpected FFDec build")
    REQUIRE(not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]), "private output required")
    with tempfile.TemporaryDirectory() as temp:
        scratch = Path(temp)
        frames = rasterize(raw, jar, scratch, "sequence", matrix, shapes)
        # Reconstruct selected clipped frames in isolated single-frame SWFs.
        # Pixel grids can differ at fractional origins; only compare at the
        # source stage coordinates where these origins are genuinely identical.
        checked = []
        for i in (0, 6, 11, 13, 21):
            shape, origin, image = frames[i]
            _, isolated_origin, isolated_image = rasterize(raw, jar, scratch, f"sample-{i}", matrix, [shapes[i]])[0]
            delta = tuple(round(isolated_origin[a] - origin[a], 8) for a in (0, 1))
            if all(d.is_integer() for d in delta):
                dx, dy = map(int, delta)
                aligned = Image.new("RGBA", image.size)
                aligned.paste(isolated_image, (-dx, -dy))
                REQUIRE(aligned.tobytes() == image.tobytes(), "isolated Air-U pixels differ")
                checked.append({"frame": 111+i, "originDelta": delta, "rgbaSha256": SHA(image.tobytes())})
            else:
                checked.append({"frame": 111+i, "originDelta": delta, "comparison": "fractional-grid-origin"})
    clips, origins = {}, {}
    for shape, origin, image in frames:
        if shape in clips:
            REQUIRE(origins[shape] == origin and clips[shape][2] == image.tobytes(), "authored hold differs")
        else:
            clips[shape] = (image.width, image.height, image.tobytes(), None, (0, 0))
            origins[shape] = origin
    png, width, height, rects = W["build_atlas"](clips)
    out.mkdir(mode=0o700, parents=True, exist_ok=True)
    (out / "rukia.png").write_bytes(png)
    layout = []
    for f, (shape, (ox, oy), _) in enumerate(frames, 111):
        sx, sy, sw, sh = rects[shape]
        x, y = round(-0.55 - ox, 8), round(-23.7 - oy, 8)
        layout.append(dict(frame=f, child=0, sx=sx, sy=sy, sw=sw, sh=sh,
                           x=x, y=y, width=sw, height=sh))
    manifest = {"asset": {"path": "stock-rukia-air-u/rukia.png", "sha256": SHA(png),
                          "width": width, "height": height}, "layout": {"airSkill": layout},
                "source": {"game": "BVN 3.3", "sha256": BASE["SOURCE_SHA"], "outerFrame": 2,
                           "outerMatrix": BASE["OUTER"], "actorId": 499, "fps": 30, "paintStart": 111,
                           "paintEnd": 132, "idleCallbackFrame": 133,
                           "rasterizer": "FFDec 26.6.0 source reconstruction, not Adobe BitmapData parity",
                           "startSounds": [{"frame": 114, "id": 77}, {"frame": 116, "id": 82}],
                           "isolatedComparisons": checked,
                           "frames": [{"frame": f, "shapeId": shape, "depth": shapes[f-111][0],
                                       "rgbaSha256": SHA(image.tobytes())}
                                      for f, (shape, _, image) in enumerate(frames, 111)]}}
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
