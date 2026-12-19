#!/usr/bin/env python3
"""Export only stock Naruto's original normal grounded hurt cels from a verified source."""
import argparse
import json
from pathlib import Path
import runpy

_j = runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
_walk = _j["_walk"]
SOURCE = _j["SOURCE"]
ROOT_MATRIX = (65536, 0, 0, 65582, -13, -478)
ACTOR_MATRIX = (65536, 0, 0, 65536, -513, -513)
REQUIRED = dict(enumerate((598, 598, 600, 600, 602, 602, 602, 602), 1033))


def export(raw):
    digest, actor_id, *_ = SOURCE["naruto"]
    sha, require = _j["sha"], _j["require"]
    require(sha(raw) == digest, "unrecognized canonical Naruto source hash")
    root = _j["load_timeline"](raw)
    require(_j["frame_states"](root, 2)[1][1] == {1: (actor_id, ROOT_MATRIX, "mc")},
            "unexpected stock Naruto outer F2 registration")
    actor = _j["definition"](root, 39, actor_id)
    states = _j["tracked_frames"](_j["tags"](actor, 4), set(REQUIRED))
    shape_ids = dict.fromkeys(REQUIRED.values())
    clips = {symbol: _walk["shape_pixels"](root, symbol) for symbol in shape_ids}
    for sid, (w, h, _, bid, offset) in clips.items():
        require((w, h, bid, offset) == (50, 52, sid - 1, (0, 0)),
                "unexpected hurt shape geometry")
    png, aw, ah, coords = _j["build_atlas"](clips)
    scale_y = ROOT_MATRIX[3] / 65536
    layout = []
    frames = []
    for frame, shape_id in REQUIRED.items():
        label, slots = states[frame]
        require(label == ("被打" if frame == 1033 else None), "wrong normal hurt frame label")
        visible = [(depth, slot) for depth, slot in slots.items() if slot[2] is None]
        require(visible == [(23, (shape_id, ACTOR_MATRIX, None, _j["COLOR_IDENTITY"]))],
                "unexpected hurt visual placement or color transform")
        found_markers = {depth: (symbol, name) for depth, (symbol, _, name, _) in slots.items() if name is not None}
        require(found_markers == {1: (10, "AImain"), 24: (9, "bdmn")}, "unexpected hurt display list")
        sx, sy, sw, sh = coords[shape_id]
        cut = {
            "frame": frame, "child": 0, "sx": sx, "sy": sy, "sw": sw, "sh": sh,
            "x": (ROOT_MATRIX[4] + ACTOR_MATRIX[4]) / 20,
            "y": (ROOT_MATRIX[5] + ACTOR_MATRIX[5] * scale_y) / 20,
            "width": sw, "height": sh * scale_y,
        }
        layout.append(cut)
        frames.append({"frame": frame, "child": 0, "shapeId": shape_id, "bitmapId": clips[shape_id][3],
                       "actorMatrix": ACTOR_MATRIX, "bitmapOffsetTwips": [0, 0], "rgbaSha256": sha(clips[shape_id][2])})
    return png, {
        "asset": {"path": "naruto-hurt/naruto.png", "width": aw, "height": ah, "sha256": sha(png)},
        "layout": {"hurt": layout},
        "source": {
            "game": "BVN 3.3", "sha256": digest, "actorId": actor_id, "outerFrame": 2,
            "outerMatrix": ROOT_MATRIX, "fps": 30, "facing": "right",
            "normalHurtLabel": "被打", "entryFrame": 1033, "holdFrame": 1040, "advanceCount": 7,
            "frames": {"hurt": frames},
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("originals", type=Path, help="private directory containing the verified Naruto SWF")
    parser.add_argument("output", type=Path, help="new private directory outside this source checkout")
    args = parser.parse_args()
    output = args.output.resolve()
    _j["require"](not output.is_relative_to(Path(__file__).resolve().parents[3]),
                  "refusing to put original assets in the repository")
    png, descriptor = export((args.originals / "naruto.swf").read_bytes())
    output.mkdir(mode=0o700, parents=True)
    (output / "naruto-hurt").mkdir()
    (output / "naruto-hurt" / "naruto.png").write_bytes(png)
    (output / "stock-naruto-hurt.json").write_text(
        json.dumps({"naruto": descriptor}, ensure_ascii=False, indent=2) + "\n",
    )


if __name__ == "__main__":
    main()
