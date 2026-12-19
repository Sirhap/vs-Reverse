#!/usr/bin/env python3
"""Export only the verified first K jump timeline; never stage original SWFs or PNGs in Git."""
import argparse
import json
from pathlib import Path
import runpy

_stock = runpy.run_path(str(Path(__file__).with_name("export-stock-walk.py")))
SOURCE = _stock["SOURCE"]
IDENTITY = _stock["IDENTITY"]
BITMAP_SCALE = _stock["BITMAP_SCALE"]
build_atlas = _stock["build_atlas"]
decode_bitmap = _stock["decode_bitmap"]
definition = _stock["definition"]
frame_states = _stock["frame_states"]
load_timeline = _stock["load_timeline"]
matrix = _stock["matrix"]
rect = _stock["rect"]
require = _stock["require"]
sha = _stock["sha"]
tags = _stock["tags"]
u16 = _stock["u16"]
visual_slot = _stock["visual_slot"]

ROOTS = (54, 59, 64, 69, 74, 75, 76, 77, 78)
LABELS = {54: "起跳", 59: "跳", 64: "跳中", 69: "落", 74: "落地"}
CHILDREN = {"ichigo": {59: 57, 69: 64}, "naruto": {59: 44, 64: 49, 69: 49}}
PLACEHOLDERS = {"ichigo": {52, 54, 56, 59, 61, 63}, "naruto": {41, 43, 46, 48}}


def shape_pixels(root, fighter, shape_id):
    shape = definition(root, 2, shape_id)
    bounds, pos = rect(shape, 2)
    has_placeholder = shape_id in PLACEHOLDERS[fighter]
    require(shape[pos] == 1 + has_placeholder, "unexpected jump shape fill count")
    pos += 1
    flat = (BITMAP_SCALE, 0, 0, BITMAP_SCALE)
    if has_placeholder:
        require(shape[pos] == 0x41 and u16(shape, pos + 1) == 65535, "expected transparent placeholder fill")
        mat, pos = matrix(shape, pos + 3)
        require(mat == flat + (0, 0), "unexpected placeholder transform")
    require(shape[pos] == 0x41, "unexpected jump bitmap fill type")
    bitmap_id = u16(shape, pos + 1)
    transform, pos = matrix(shape, pos + 3)
    require(transform[:4] == flat and shape[pos] == 0, "jump bitmap must use original unscaled source pixels")
    width, height, rgba = decode_bitmap(definition(root, 36, bitmap_id))
    x, y = transform[4:]
    require(bounds == (x, x + width * 20, y, y + height * 20), "expected the full jump bitmap footprint")
    return width, height, rgba, bitmap_id, (x, y)


def export(fighter, raw):
    source_sha, actor_id, *_ = SOURCE[fighter]
    require(sha(raw) == source_sha, f"{fighter}: unrecognized source hash")
    root = load_timeline(raw)
    placement = frame_states(root, 2)[1][1]
    require(set(placement) == {1}, "unexpected stock outer F2 display list")
    char_id, outer, name = placement[1]
    require(char_id == actor_id and name == "mc" and outer[1] == outer[2] == 0, "unexpected F2 registration")
    actor = definition(root, 39, actor_id)
    states = frame_states(tags(actor, 4), ROOTS[-1])
    rows = []
    for frame in ROOTS:
        label, display = states[frame - 1]
        require(label == LABELS.get(frame), "unrecognized jump root label")
        visual_id, actor_matrix, _ = visual_slot(display)
        anim_id = CHILDREN[fighter].get(frame)
        if anim_id is None:
            rows.append((frame, 0, visual_id, actor_matrix, IDENTITY))
        else:
            require(visual_id == anim_id, "unrecognized jump child clip")
            nested = definition(root, 39, visual_id)
            require(u16(nested, 2) == 4, "jump child must have 4 frames")
            for phase, (nested_label, slots) in enumerate(frame_states(tags(nested, 4), 4), 1):
                require(nested_label is None, "unexpected label in looping jump child")
                leaf_id, nested_matrix, _ = visual_slot(slots)
                rows.append((frame, phase, leaf_id, actor_matrix, nested_matrix))
    cuts = {shape_id: shape_pixels(root, fighter, shape_id)
            for shape_id in dict.fromkeys(row[2] for row in rows)}
    png, atlas_w, atlas_h, atlas_rects = build_atlas(cuts)
    sx, sy = outer[0] / 65536, outer[3] / 65536
    layout = []
    provenance = []
    for frame, child, shape_id, actor_matrix, child_matrix in rows:
        width, height, pixels, bitmap_id, offset = cuts[shape_id]
        tx = actor_matrix[4] + child_matrix[4] + offset[0]
        ty = actor_matrix[5] + child_matrix[5] + offset[1]
        sr_x, sr_y, sr_w, sr_h = atlas_rects[shape_id]
        layout.append({
            "frame": frame, "child": child,
            "sx": sr_x, "sy": sr_y, "sw": sr_w, "sh": sr_h,
            "x": (outer[4] + tx * sx) / 20, "y": (outer[5] + ty * sy) / 20,
            "width": width * sx, "height": height * sy,
        })
        provenance.append({
            "frame": frame, "child": child, "shapeId": shape_id, "bitmapId": bitmap_id,
            "actorMatrix": actor_matrix, "childMatrix": child_matrix, "bitmapOffsetTwips": offset,
            "rgbaSha256": sha(pixels),
        })
    return png, {
        "asset": {"path": f"jump/{fighter}.png", "sha256": sha(png), "width": atlas_w, "height": atlas_h},
        "layout": {"jump": layout},
        "source": {
            "game": "BVN 3.3", "sha256": source_sha, "actorId": actor_id,
            "outerFrame": 2, "outerMatrix": outer, "fps": 30, "facing": "right",
            "rootLabels": LABELS, "childClipByFrame": CHILDREN[fighter],
            "frames": {"jump": provenance},
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("originals", type=Path, help="directory containing verified ichigo.swf and naruto.swf")
    parser.add_argument("output", type=Path, help="new private output directory outside this source checkout")
    args = parser.parse_args()
    output = args.output.resolve()
    require(not output.is_relative_to(Path(__file__).resolve().parents[3]),
            "refusing to put original assets in the repository")
    bundles = {fighter: export(fighter, (args.originals / f"{fighter}.swf").read_bytes()) for fighter in SOURCE}
    output.mkdir(mode=0o700, parents=True)
    (output / "jump").mkdir()
    for fighter, (png, _) in bundles.items():
        (output / "jump" / f"{fighter}.png").write_bytes(png)
    (output / "stock-jump.json").write_text(json.dumps({f: item for f, (_, item) in bundles.items()}, indent=2) + "\n")


if __name__ == "__main__":
    main()
