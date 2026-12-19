#!/usr/bin/env python3
"""Export BVN 3.3 Ichigo first ground J and two normal hurt entry cels, privately."""
import argparse
import json
from pathlib import Path
import runpy

_walk = runpy.run_path(str(Path(__file__).with_name("export-stock-walk.py")))
SOURCE = _walk["SOURCE"]
IDENTITY = _walk["IDENTITY"]
BITMAP_SCALE = _walk["BITMAP_SCALE"]
build_atlas = _walk["build_atlas"]
decode_bitmap = _walk["decode_bitmap"]
definition = _walk["definition"]
frame_states = _walk["frame_states"]
load_timeline = _walk["load_timeline"]
matrix = _walk["matrix"]
rect = _walk["rect"]
require = _walk["require"]
sha = _walk["sha"]
tags = _walk["tags"]
u16 = _walk["u16"]
Bits = _walk["_idle"]["Bits"]

ATTACK = (119, 119, 121, 121, 123, 123, 125, 125, 127, 127, 127, 127)
HURT_ENTRY = (454, 454)
SHAPES = {
    # Shape id: (lossless RGBA bitmap id, signed fill dx twips, uses null fill)
    119: (118, 0, False),
    121: (120, 0, False),
    123: (122, -60, True),
    125: (124, -140, True),
    127: (126, -185, True),
    454: (453, 0, False),
}
ROOT_MATRIX = (65536, 0, 0, 65536, 20, -479)
COLOR_IDENTITY = ((256, 256, 256, 256), (0, 0, 0, 0))


def color_transform(data, offset):
    bits = Bits(data, offset)
    add, mul, width = bits.take(1), bits.take(1), bits.take(4)
    multiply = tuple(bits.take(width, True) for _ in range(4)) if mul else COLOR_IDENTITY[0]
    additive = tuple(bits.take(width, True) for _ in range(4)) if add else COLOR_IDENTITY[1]
    return (multiply, additive), bits.offset()


def tracked_frames(actor_records, frames):
    """Follow the selected clip through earlier PlaceObject2 color changes."""
    display = {}
    selected = {}
    frame = 1
    label = None
    for kind, tag in actor_records:
        if kind == 26:
            flags, depth = tag[0], u16(tag, 1)
            require(not flags & 0xc0, "unexpected clipping or event placement")
            require(not flags & 1 or depth in display, "missing old placement to move")
            old = display[depth] if flags & 1 else (None, IDENTITY, None, COLOR_IDENTITY)
            symbol, transform, name, color = old
            offset = 3
            if flags & 2:
                symbol, offset = u16(tag, offset), offset + 2
            if flags & 4:
                transform, offset = matrix(tag, offset)
            if flags & 8:
                color, offset = color_transform(tag, offset)
            if flags & 16:
                offset += 2
            if flags & 32:
                end = tag.index(0, offset)
                name, offset = tag[offset:end].decode(), end + 1
            require(symbol is not None and offset == len(tag), "unrecognized PlaceObject2 fields")
            display[depth] = symbol, transform, name, color
        elif kind == 28:
            del display[u16(tag)]
        elif kind == 43:
            label = tag.rstrip(b"\0").decode()
        elif kind in (4, 5, 70, 94):
            raise ValueError("unsupported display placement")
        elif kind == 1:
            if frame in frames:
                selected[frame] = label, dict(display)
            if len(selected) == len(frames):
                return selected
            frame += 1
            label = None
    raise ValueError("not enough actor frames")


def shape_pixels(root, shape_id):
    expected_bitmap, dx, null_fill = SHAPES[shape_id]
    shape = definition(root, 2, shape_id)
    bounds, pos = rect(shape, 2)
    require(shape[pos] == 1 + null_fill, "unexpected bitmap fill count")
    pos += 1
    flat = (BITMAP_SCALE, 0, 0, BITMAP_SCALE)
    if null_fill:
        require(shape[pos] == 0x41 and u16(shape, pos + 1) == 65535, "unexpected null fill code")
        placeholder, pos = matrix(shape, pos + 3)
        require(placeholder == flat + (0, 0), "unexpected null fill transform")
    require(shape[pos] == 0x41 and u16(shape, pos + 1) == expected_bitmap, "unexpected live fill code")
    transform, pos = matrix(shape, pos + 3)
    require(transform == flat + (dx, 0) and shape[pos] == 0, "unexpected bitmap registration or stroke")
    width, height, rgba = decode_bitmap(definition(root, 36, expected_bitmap))
    require(bounds == (dx, dx + width * 20, 0, height * 20), "expected complete bitmap footprint")
    return width, height, rgba, expected_bitmap, (dx, 0)


def export(raw):
    digest, actor_id, *_ = SOURCE["ichigo"]
    require(sha(raw) == digest, "unrecognized canonical Ichigo source hash")
    root = load_timeline(raw)
    require(frame_states(root, 2)[1][1] == {1: (actor_id, ROOT_MATRIX, "mc")}, "wrong outer F2 registration")
    actor = definition(root, 39, actor_id)
    expected = {
        "attack": list(enumerate(ATTACK, 127)),
        "hurtEntry": list(enumerate(HURT_ENTRY, 777)),
    }
    wanted = {frame for frames in expected.values() for frame, _ in frames}
    states = tracked_frames(tags(actor, 4), wanted)
    clips = {shape_id: shape_pixels(root, shape_id) for shape_id in SHAPES}
    png, atlas_w, atlas_h, rect_by_id = build_atlas(clips)
    layout = {}
    provenance = {}
    for sequence, frames in expected.items():
        layout[sequence], provenance[sequence] = [], []
        for frame, shape_id in frames:
            label, placements = states[frame]
            require(label == {127: "砍1", 777: "被打"}.get(frame), "unexpected first J or hurt label")
            visible = [(depth, slot) for depth, slot in placements.items() if slot[2] is None]
            actor_matrix = IDENTITY[:4] + ((-1080, -425) if sequence == "attack" else (-815, -460))
            require(visible == [(23, (shape_id, actor_matrix, None, COLOR_IDENTITY))],
                    "unexpected painted layer, child timeline, or color transform")
            markers = {name: symbol for symbol, _, name, _ in placements.values() if name is not None}
            hidden = {"AImain": 17, "bdmn": 16}
            if frame in (131, 132):
                hidden["k1atm"] = 16
            require(markers == hidden and len(placements) == len(hidden) + 1, "unexpected extra layer")
            width, height, rgba, bitmap_id, offset = clips[shape_id]
            sx, sy, sw, sh = rect_by_id[shape_id]
            x = (ROOT_MATRIX[4] + actor_matrix[4] + offset[0]) / 20
            y = (ROOT_MATRIX[5] + actor_matrix[5] + offset[1]) / 20
            layout[sequence].append({
                "frame": frame, "sx": sx, "sy": sy, "sw": sw, "sh": sh,
                "x": x, "y": y, "width": width, "height": height,
            })
            provenance[sequence].append({
                "frame": frame, "shapeId": shape_id, "bitmapId": bitmap_id, "actorMatrix": actor_matrix,
                "bitmapOffsetTwips": offset, "rgbaSha256": sha(rgba),
            })
    return png, {
        "asset": {"path": "first-j/ichigo.png", "sha256": sha(png), "width": atlas_w, "height": atlas_h},
        "layout": layout,
        "source": {
            "game": "BVN 3.3", "sha256": digest, "actorId": actor_id, "outerFrame": 2,
            "outerMatrix": ROOT_MATRIX, "fps": 30, "facing": "right",
            "firstJIdleCallbackFrame": 139, "hurtEntryOnly": True, "frames": provenance,
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("originals", type=Path, help="private folder containing canonical ichigo.swf")
    parser.add_argument("output", type=Path, help="new private output directory outside source checkout")
    args = parser.parse_args()
    output = args.output.resolve()
    require(not output.is_relative_to(Path(__file__).resolve().parents[3]),
            "refusing to put original assets in the repository")
    png, descriptor = export((args.originals / "ichigo.swf").read_bytes())
    output.mkdir(mode=0o700, parents=True)
    (output / "first-j").mkdir(mode=0o700)
    (output / "first-j" / "ichigo.png").write_bytes(png)
    (output / "stock-first-j.json").write_text(json.dumps({"ichigo": descriptor}, indent=2) + "\n")


if __name__ == "__main__":
    main()
