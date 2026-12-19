#!/usr/bin/env python3
"""Export verified BVN 3.3 stock Naruto's grounded guard startup, hold and recovery artwork."""
import argparse
import json
from pathlib import Path
import runpy

_j = runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
_walk = _j["_walk"]
SOURCE = _j["SOURCE"]["naruto"]
ROOT_MATRIX = (65536, 0, 0, 65582, -13, -478)
ACTOR_MATRIX = (65536, 0, 0, 65536, -381, -513)
LABELS = {1015: "防御", 1021: "防御恢复"}
# goFrame("防御", true, 3) caps advancement at F1018. Recovery plays no
# root timeline, so only F1021 is visible; F1019/F1020/F1022+ are excluded.
FRAMES = {1015: 594, 1016: 594, 1017: 596, 1018: 596, 1021: 594}


def export(raw):
    digest, actor_id, *_ = SOURCE
    sha, require = _j["sha"], _j["require"]
    require(sha(raw) == digest, "unrecognized canonical Naruto source hash")
    root = _j["load_timeline"](raw)
    require(_j["frame_states"](root, 2)[1][1] == {1: (actor_id, ROOT_MATRIX, "mc")},
            "unexpected stock Naruto outer F2 registration")
    actor = _j["definition"](root, 39, actor_id)
    states = _j["tracked_frames"](_j["tags"](actor, 4), set(FRAMES))
    clips = {sid: _walk["shape_pixels"](root, sid) for sid in dict.fromkeys(FRAMES.values())}
    for sid, (w, h, _, bid, offset) in clips.items():
        require((w, h, bid, offset) == (36, 52, sid - 1, (0, 0)), "unexpected Naruto guard shape dimensions")
    png, aw, ah, coords = _j["build_atlas"](clips)
    scale_y = ROOT_MATRIX[3] / 65536
    layout = []
    proof = []
    for frame, shape_id in FRAMES.items():
        label, slots = states[frame]
        require(label == LABELS.get(frame), "unexpected Naruto guard frame label")
        visible = [(depth, slot) for depth, slot in slots.items() if slot[2] is None]
        require(visible == [(23, (shape_id, ACTOR_MATRIX, None, _j["COLOR_IDENTITY"]))],
                "unexpected Naruto guard visual placement or color transform")
        markers = {depth: (symbol, name) for depth, (symbol, _, name, _) in slots.items() if name is not None}
        require(markers == {1: (10, "AImain"), 24: (9, "bdmn")}, "unexpected Naruto guard display list")
        sx, sy, sw, sh = coords[shape_id]
        layout.append({
            "frame": frame, "sx": sx, "sy": sy, "sw": sw, "sh": sh,
            "x": (ROOT_MATRIX[4] + ACTOR_MATRIX[4]) / 20,
            "y": (ROOT_MATRIX[5] + ACTOR_MATRIX[5] * scale_y) / 20,
            "width": sw, "height": sh * scale_y,
        })
        proof.append({
            "frame": frame, "shapeId": shape_id, "bitmapId": clips[shape_id][3], "actorMatrix": ACTOR_MATRIX,
            "bitmapOffsetTwips": [0, 0], "rgbaSha256": sha(clips[shape_id][2]),
        })
    return png, {
        "asset": {"path": "guard/naruto.png", "width": aw, "height": ah, "sha256": sha(png)},
        "layout": {"guard": layout},
        "source": {
            "game": "BVN 3.3", "sha256": digest, "actorId": actor_id, "outerFrame": 2,
            "outerMatrix": ROOT_MATRIX, "fps": 30, "facing": "right", "rootLabels": LABELS,
            "entryFrame": 1015, "holdFrame": 1018, "recoveryFrame": 1021,
            "advanceCount": 3, "frames": {"guard": proof},
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("originals", type=Path, help="private directory containing the verified Naruto SWF")
    parser.add_argument("output", type=Path, help="new private output directory outside this source checkout")
    args = parser.parse_args()
    output = args.output.resolve()
    _j["require"](not output.is_relative_to(Path(__file__).resolve().parents[3]),
                  "refusing to put original assets in the repository")
    png, descriptor = export((args.originals / "naruto.swf").read_bytes())
    output.mkdir(mode=0o700, parents=True)
    (output / "guard").mkdir()
    (output / "guard" / "naruto.png").write_bytes(png)
    (output / "stock-naruto-guard.json").write_text(
        json.dumps({"naruto": descriptor}, ensure_ascii=False, indent=2) + "\n",
    )


if __name__ == "__main__":
    main()
