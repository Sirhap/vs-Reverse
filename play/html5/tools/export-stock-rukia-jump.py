#!/usr/bin/env python3
"""Export private BVN 3.3 Rukia gigai jump pose pixels, not SWF playback."""
import argparse
import json
from pathlib import Path
import runpy

BASE = runpy.run_path(str(Path(__file__).with_name("export-stock-rukia-walk.py")))
J = runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
W = BASE["WALK"]
sha, require = BASE["sha"], BASE["require"]
LABELS = {48: "起跳", 53: "跳", 58: "跳中", 63: "落", 68: "落地"}
SHAPES = {39: (38, 0), 41: (40, 150), 43: (42, 460),
          45: (44, 0), 47: (46, 0), 49: (48, 0)}


def pixels(root, shape_id):
    bitmap, dy = SHAPES[shape_id]
    data = W["definition"](root, 2, shape_id)
    bounds, offset = W["rect"](data, 2)
    require(data[offset] == 1 + (dy != 0), "unexpected Rukia K fill count")
    offset += 1
    identity = (65536 * 20, 0, 0, 65536 * 20)
    if dy:
        require(data[offset] == 0x41 and W["u16"](data, offset + 1) == 65535, "invalid null fill")
        matrix, offset = W["matrix"](data, offset + 3)
        require(matrix == identity + (0, 0), "unexpected null fill registration")
    require(data[offset] == 0x41 and W["u16"](data, offset + 1) == bitmap, "invalid live fill")
    matrix, offset = W["matrix"](data, offset + 3)
    require(matrix == identity + (0, dy) and data[offset] == 0, "unexpected jump bitmap transform")
    width, height, rgba = W["decode_bitmap"](W["definition"](root, 36, bitmap))
    require((width, height) == (60, 83) and bounds == (0, 1200, dy, dy + 1660), "unexpected bitmap bounds")
    return width, height, rgba, bitmap, (0, dy)


def export(raw):
    require(sha(raw) == BASE["SOURCE_SHA"], "unrecognized original Rukia SWF")
    root = W["load_timeline"](raw)
    require(W["frame_states"](root, 2)[1][1] == {1: (BASE["ACTOR"], BASE["OUTER"], "mc")},
            "wrong form or outer registration")
    actor = W["definition"](root, 39, BASE["ACTOR"])
    frames = range(48, 76)
    states = J["tracked_frames"](W["tags"](actor, 4), set(frames))
    clips = {shape: pixels(root, shape) for shape in SHAPES}
    png, width, height, rects = W["build_atlas"](clips)
    layout, provenance = [], []
    for frame in frames:
        label, slots = states[frame]
        shape = next(shape for last, shape in [(52, 39), (62, 41), (67, 43),
                                               (69, 45), (71, 47), (75, 49)] if frame <= last)
        matrix = (65536, 0, 0, 65536, -610, -1122 if frame < 68 else -1142)
        identity = J["COLOR_IDENTITY"]
        require(label == LABELS.get(frame) and set(slots) == {1, 23, 28} and
                slots[23] == (shape, matrix, None, identity) and
                slots[28] == (5, BASE["BODY_MATRIX"], "bdmn", identity) and
                slots[1][0] == 6 and slots[1][2] == "AImain", "unexpected jump depth registration")
        bw, bh, rgba, bitmap, offset = clips[shape]
        sx, sy, sw, sh = rects[shape]
        x, y = ((BASE["OUTER"][i] + matrix[i] + offset[i - 4]) / 20 for i in (4, 5))
        layout.append(dict(frame=frame, child=0, sx=sx, sy=sy, sw=sw, sh=sh,
                           x=x, y=y, width=bw, height=bh))
        provenance.append(dict(frame=frame, child=0, shapeId=shape, bitmapId=bitmap,
                               actorMatrix=matrix, bitmapOffsetTwips=offset, rgbaSha256=sha(rgba)))
    return png, {"asset": {"path": "stock-rukia-jump/rukia.png", "sha256": sha(png),
                            "width": width, "height": height},
                 "layout": {"jump": layout},
                 "source": {"game": "BVN 3.3", "sha256": BASE["SOURCE_SHA"], "outerFrame": 2,
                            "outerMatrix": BASE["OUTER"], "actorId": BASE["ACTOR"], "fps": 30,
                            "facing": "right", "rootLabels": LABELS, "idleCallbackFrame": 76,
                            "offEdgeFallFrame": 63, "childClipByFrame": {},
                            "frames": {"jump": provenance}}}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main", type=Path, help="Canonical original main SWF")
    parser.add_argument("output", type=Path, help="Private stock-rukia-jump directory")
    args = parser.parse_args()
    output = args.output.resolve()
    require(not output.is_relative_to(Path(__file__).resolve().parents[3]),
            "refusing to put original assets in the repository")
    png, manifest = export(BASE["get_source"](args.main))
    output.mkdir(mode=0o700, parents=True, exist_ok=True)
    (output / "rukia.png").write_bytes(png)
    target = output / "manifest.json"
    target.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf8")
    print(sha(target.read_bytes()))
