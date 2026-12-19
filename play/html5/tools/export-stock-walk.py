#!/usr/bin/env python3
"""Export private first-form standing and walking atlases from verified BVN 3.3 SWFs."""
import argparse
import json
from pathlib import Path
import runpy

# Share the bounded CWS/PlaceObject2 and RGBA decoder used by the static export.
_idle = runpy.run_path(str(Path(__file__).with_name("export-fighter-idle.py")))
SOURCE = _idle["SOURCE"]
IDENTITY = _idle["IDENTITY"]
as_png = _idle["as_png"]
decode_bitmap = _idle["decode_bitmap"]
definition = _idle["definition"]
frame_states = _idle["frame_states"]
load_timeline = _idle["load_timeline"]
matrix = _idle["matrix"]
rect = _idle["rect"]
require = _idle["require"]
sha = _idle["sha"]
tags = _idle["tags"]
u16 = _idle["u16"]

# The next frame script loops back to the actual 走 label; it is not a visible cel.
WALK_BOUNDS = {"ichigo": (10, 25), "naruto": (10, 23)}
BITMAP_SCALE = 65536 * 20


def visual_slot(slots):
    known_hidden = {"AImain", "bdmn"}
    paint = [slot for slot in slots.values() if slot[2] not in known_hidden]
    require(len(paint) == 1 and paint[0][2] is None, "expected one visible stock placement")
    require(paint[0][1][:4] == IDENTITY[:4], "unexpected actor subplacement transform")
    return paint[0]


def shape_pixels(root, shape_id):
    shape = definition(root, 2, shape_id)
    bounds, at = rect(shape, 2)
    count = shape[at]
    require(count in (1, 2), "unexpected indexed-fighter fill count")
    at += 1
    fills = []
    for _ in range(count):
        require(shape[at] == 0x41, "unexpected fighter bitmap fill style")
        bitmap_id = u16(shape, at + 1)
        transform, at = matrix(shape, at + 3)
        require(transform[:4] == (BITMAP_SCALE, 0, 0, BITMAP_SCALE), "unexpected pixel-to-twip fill mapping")
        fills.append((bitmap_id, transform))
    require(shape[at] == 0, "unexpected stroke in a stock cel")
    if len(fills) == 2:
        # Only Ichigo's first walk shape uses the SWF no-bitmap (0xffff) placeholder
        # before its displaced live bitmap. This entry contributes no visible pixels.
        require(shape_id == 28 and fills[0] == (65535, (BITMAP_SCALE, 0, 0, BITMAP_SCALE, 0, 0)),
                "unexpected secondary fill")
    bitmap_id, transform = fills[-1]
    require(bitmap_id != 65535, "visible fighter bitmap missing")
    width, height, rgba = decode_bitmap(definition(root, 36, bitmap_id))
    x, y = transform[4:]
    require(bounds == (x, x + width * 20, y, y + height * 20),
            "expected complete source bitmap footprint")
    return width, height, rgba, bitmap_id, (x, y)


def build_atlas(clips):
    # Deterministic vertical ordering: standing first, then walking; 1px gutters.
    grid_width = max(data[0] for data in clips.values()) + 2
    grid_height = sum(data[1] for data in clips.values()) + len(clips) + 1
    data = bytearray(grid_width * grid_height * 4)
    rect_by_id = {}
    y = 1
    for shape_id, (width, height, rgba, _, _) in clips.items():
        rect_by_id[shape_id] = (1, y, width, height)
        for row in range(height):
            start = ((y + row) * grid_width + 1) * 4
            data[start:start + width * 4] = rgba[row * width * 4:(row + 1) * width * 4]
        y += height + 1
    return as_png(grid_width, grid_height, bytes(data)), grid_width, grid_height, rect_by_id


def export(fighter, raw):
    source_sha, actor_id, visual_id, first_shape, _ = SOURCE[fighter]
    require(sha(raw) == source_sha, f"{fighter}: unrecognized source hash")
    root = load_timeline(raw)
    parent = frame_states(root, 2)[1][1]
    require(set(parent) == {1}, "unexpected stock outer F2 display list")
    outer_id, outer, outer_name = parent[1]
    require(outer_id == actor_id and outer_name == "mc" and outer[1] == outer[2] == 0,
            "unexpected stock F2 registration")
    actor = definition(root, 39, actor_id)
    walk_start, walk_end = WALK_BOUNDS[fighter]
    states = frame_states(tags(actor, 4), walk_end)
    idle_label, idle_slots = states[0]
    require(idle_label == "站立" and states[walk_start - 1][0] == "走",
            "source standing/walking label mismatch")
    standing_id, standing_matrix, _ = visual_slot(idle_slots)
    require(standing_id == visual_id, "unrecognized standing child")
    standing = definition(root, 39, standing_id)
    require(u16(standing, 2) == 12, "standing child does not have 12 frames")
    stand_states = frame_states(tags(standing, 4), 12)
    require(all(visual_slot(slots)[1] == IDENTITY for _, slots in stand_states),
            "expected identity in standing leaf slots")
    require(visual_slot(stand_states[0][1])[0] == first_shape, "unrecognized first standing shape")
    pose_cells = {
        "stand": [(index, visual_slot(slots)[0], standing_matrix)
                  for index, (_, slots) in enumerate(stand_states, 1)],
        "walk": [(index, *visual_slot(states[index - 1][1])[:2])
                 for index in range(walk_start, walk_end + 1)],
    }
    clips = {sid: shape_pixels(root, sid)
             for sid in dict.fromkeys(sid for cells in pose_cells.values() for _, sid, _ in cells)}
    png, atlas_w, atlas_h, atlas_rects = build_atlas(clips)

    sx, sy = outer[0] / 65536, outer[3] / 65536
    layout = {}
    provenance = {}
    for kind, cells in pose_cells.items():
        layout[kind] = []
        provenance[kind] = []
        for frame, shape_id, actor_matrix in cells:
            width, height, pixels, bitmap_id, offset = clips[shape_id]
            x = (outer[4] + (actor_matrix[4] + offset[0]) * sx) / 20
            y = (outer[5] + (actor_matrix[5] + offset[1]) * sy) / 20
            sr_x, sr_y, sr_w, sr_h = atlas_rects[shape_id]
            layout[kind].append({
                "frame": frame, "sx": sr_x, "sy": sr_y, "sw": sr_w, "sh": sr_h,
                "x": x, "y": y, "width": width * sx, "height": height * sy,
            })
            provenance[kind].append({
                "frame": frame, "shapeId": shape_id, "bitmapId": bitmap_id,
                "actorMatrix": actor_matrix, "bitmapOffsetTwips": offset, "rgbaSha256": sha(pixels),
            })
    return png, {
        "asset": {"path": f"walk/{fighter}.png", "sha256": sha(png), "width": atlas_w, "height": atlas_h},
        "layout": layout,
        "source": {
            "game": "BVN 3.3", "sha256": source_sha, "outerFrame": 2, "outerMatrix": outer,
            "actorId": actor_id, "standingActorFrame": 1, "standingClipId": standing_id,
            "standingInitialChildFrame": 2, "walkLoopCallbackFrame": walk_end + 1,
            "fps": 30, "facing": "right", "frames": provenance,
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
    bundles = {fighter: export(fighter, (args.originals / f"{fighter}.swf").read_bytes())
               for fighter in SOURCE}
    output.mkdir(mode=0o700, parents=True)
    (output / "walk").mkdir()
    for fighter, (png, _) in bundles.items():
        (output / "walk" / f"{fighter}.png").write_bytes(png)
    descriptor = {fighter: item for fighter, (_, item) in bundles.items()}
    (output / "stock-walk.json").write_text(json.dumps(descriptor, indent=2) + "\n")


if __name__ == "__main__":
    main()
