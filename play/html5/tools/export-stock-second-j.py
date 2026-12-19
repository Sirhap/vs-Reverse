#!/usr/bin/env python3
"""Export verified BVN 3.3 first-form Ichigo's ground J2 to a private atlas."""
import argparse
import json
from pathlib import Path
import runpy

_j = runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
SOURCE = _j["SOURCE"]["ichigo"]
ROOT_MATRIX = _j["ROOT_MATRIX"]
ACTOR_MATRIX = (65536, 0, 0, 65536, -960, -1125)
K2_ATM = (66328, 0, 0, 103888, -46, -968)
# Displayed roots only. The F162 frame script immediately calls idle.
FRAMES = dict(enumerate((131, 131, 133, 133, 135, 135, 137, 137,
                         139, 139, 139, 139, 139, 139, 139, 141, 141, 141), 144))
FILL_SHIFT = {131: (0, 0), 133: (-310, 0), 135: (-355, 0),
              137: (-355, 0), 139: (-355, 0), 141: (-175, 10)}


def shape_pixels(root, shape_id):
    require, u16 = _j["require"], _j["u16"]
    shape = _j["definition"](root, 2, shape_id)
    bounds, pos = _j["rect"](shape, 2)
    dx, dy = FILL_SHIFT[shape_id]
    null_fill = dx != 0 or dy != 0
    require(shape[pos] == 1 + null_fill, "unexpected J2 fill count")
    pos += 1
    flat = (_j["BITMAP_SCALE"], 0, 0, _j["BITMAP_SCALE"])
    if null_fill:
        require(shape[pos] == 0x41 and u16(shape, pos + 1) == 65535,
                "expected J2 transparent placeholder fill")
        placeholder, pos = _j["matrix"](shape, pos + 3)
        require(placeholder == flat + (0, 0), "unexpected placeholder transform")
    bitmap_id = u16(shape, pos + 1)
    require(shape[pos] == 0x41 and bitmap_id == shape_id - 1, "unexpected J2 source bitmap")
    transform, pos = _j["matrix"](shape, pos + 3)
    require(transform == flat + (dx, dy) and shape[pos] == 0, "unexpected J2 bitmap registration or stroke")
    width, height, rgba = _j["decode_bitmap"](_j["definition"](root, 36, bitmap_id))
    require((width, height) == (130, 82), "unexpected J2 bitmap dimensions")
    require(bounds == (dx, dx + width * 20, dy, dy + height * 20), "expected the full J2 bitmap footprint")
    return width, height, rgba, bitmap_id, (dx, dy)


def export(raw):
    digest, actor_id, *_ = SOURCE
    require, sha = _j["require"], _j["sha"]
    require(sha(raw) == digest, "unrecognized canonical Ichigo source hash")
    root = _j["load_timeline"](raw)
    require(_j["frame_states"](root, 2)[1][1] == {1: (actor_id, ROOT_MATRIX, "mc")},
            "wrong stock Ichigo outer F2 registration")
    actor = _j["definition"](root, 39, actor_id)
    states = _j["tracked_frames"](_j["tags"](actor, 4), set(FRAMES))
    clips = {sid: shape_pixels(root, sid) for sid in dict.fromkeys(FRAMES.values())}
    png, width, height, atlas_rects = _j["build_atlas"](clips)
    frames = []
    layout = []
    for frame, shape_id in FRAMES.items():
        label, slots = states[frame]
        require(label == ("砍2" if frame == 144 else None), "unexpected J2 root frame label")
        visible = [(depth, slot) for depth, slot in slots.items() if slot[2] is None]
        require(visible == [(23, (shape_id, ACTOR_MATRIX, None, _j["COLOR_IDENTITY"]))],
                "unexpected J2 visible layer, nested timeline, or color transformation")
        hidden = {depth: (symbol, name) for depth, (symbol, _, name, _) in slots.items() if name is not None}
        expect = {1: (17, "AImain"), 28: (16, "bdmn")}
        if frame in (148, 149):
            expect[24] = (16, "k2atm")
            require(slots[24][1] == K2_ATM, "wrong stock J2 contact-marker placement")
        require(hidden == expect, "unexpected additional J2 layer")
        sx, sy, sw, sh = atlas_rects[shape_id]
        _, _, rgba, bitmap_id, (dx, dy) = clips[shape_id]
        layout.append({
            "frame": frame, "sx": sx, "sy": sy, "sw": sw, "sh": sh,
            "x": (ROOT_MATRIX[4] + ACTOR_MATRIX[4] + dx) / 20,
            "y": (ROOT_MATRIX[5] + ACTOR_MATRIX[5] + dy) / 20,
            "width": sw, "height": sh,
        })
        frames.append({
            "frame": frame, "shapeId": shape_id, "bitmapId": bitmap_id,
            "actorMatrix": ACTOR_MATRIX, "bitmapOffsetTwips": [dx, dy], "rgbaSha256": sha(rgba),
        })
    return png, {
        "asset": {"path": "second-j/ichigo.png", "width": width, "height": height, "sha256": sha(png)},
        "layout": {"attack": layout},
        "source": {
            "game": "BVN 3.3", "sha256": digest, "actorId": actor_id, "outerFrame": 2,
            "outerMatrix": ROOT_MATRIX, "fps": 30, "facing": "right", "attackLabel": "砍2",
            "secondJIdleCallbackFrame": 162, "contactFrames": [148, 149],
            "frames": {"attack": frames},
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("originals", type=Path, help="private directory containing the verified Ichigo SWF")
    parser.add_argument("output", type=Path, help="new private output directory outside the source checkout")
    args = parser.parse_args()
    output = args.output.resolve()
    _j["require"](not output.is_relative_to(Path(__file__).resolve().parents[3]),
                  "refusing to put original assets in the repository")
    png, descriptor = export((args.originals / "ichigo.swf").read_bytes())
    output.mkdir(mode=0o700, parents=True)
    (output / "second-j").mkdir()
    (output / "second-j" / "ichigo.png").write_bytes(png)
    (output / "stock-second-j.json").write_text(
        json.dumps({"ichigo": descriptor}, ensure_ascii=False, indent=2) + "\n",
    )


if __name__ == "__main__":
    main()
