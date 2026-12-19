#!/usr/bin/env python3
"""Export only the missing non-airborne ordinary-hit bounce/down original fighter cels."""
import argparse
import json
from pathlib import Path
import runpy

_j = runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
SOURCE = _j["SOURCE"]
require, sha = _j["require"], _j["sha"]
CONFIG = {
    "ichigo": {
        "outer": (65536, 0, 0, 65536, 20, -479), "aim": 17, "reuseHurt": (777, 784),
        "frames": {
            805: ("击飞_弹", 474, (-815, -725), (-100, 0)),
            814: ("击飞_倒", 476, (-925, -905), (0, 0)),
        },
    },
    "naruto": {
        "outer": (65536, 0, 0, 65582, -13, -478), "aim": 10, "reuseHurt": (1033, 1040),
        "frames": {
            1061: ("击飞_弹", 607, (-1690, -720), (600, -400)),
            1070: ("击飞_倒", 609, (-1690, -720), (670, -200)),
        },
    },
}


def shape_pixels(root, sid, offset):
    u16 = _j["u16"]
    shape = _j["definition"](root, 2, sid)
    bounds, pos = _j["rect"](shape, 2)
    null_fill = offset != (0, 0)
    require(shape[pos] == 1 + null_fill, "unexpected KO bitmap fill count")
    pos += 1
    flat = (_j["BITMAP_SCALE"], 0, 0, _j["BITMAP_SCALE"])
    if null_fill:
        require(shape[pos] == 0x41 and u16(shape, pos + 1) == 65535, "unexpected KO placeholder fill")
        mat, pos = _j["matrix"](shape, pos + 3)
        require(mat == flat + (0, 0), "unexpected KO placeholder transform")
    require(shape[pos] == 0x41 and u16(shape, pos + 1) == sid - 1, "wrong genuine KO bitmap source")
    mat, pos = _j["matrix"](shape, pos + 3)
    require(mat == flat + offset and shape[pos] == 0, "unexpected KO shape bitmap transform or stroke")
    width, height, rgba = _j["decode_bitmap"](_j["definition"](root, 36, sid - 1))
    require((width, height) == (99, 71), "unexpected KO source bitmap dimensions")
    dx, dy = offset
    require(bounds == (dx, dx + width * 20, dy, dy + height * 20), "expected entire KO bitmap footprint")
    return width, height, rgba, sid - 1, offset


def export(fighter, raw):
    digest, actor_id, *_ = SOURCE[fighter]
    require(sha(raw) == digest, f"unrecognized canonical {fighter} source hash")
    root = _j["load_timeline"](raw)
    facts = CONFIG[fighter]
    outer = facts["outer"]
    require(_j["frame_states"](root, 2)[1][1] == {1: (actor_id, outer, "mc")},
            "unexpected KO actor outer F2 registration")
    actor = _j["definition"](root, 39, actor_id)
    expected = facts["frames"]
    selected = _j["tracked_frames"](_j["tags"](actor, 4), set(expected))
    clips = {sid: shape_pixels(root, sid, fill) for _, sid, _, fill in expected.values()}
    png, aw, ah, rects = _j["build_atlas"](clips)
    scale_y = outer[3] / 65536
    layout, proofs = [], []
    for f, (label, sid, placement, fill) in expected.items():
        actual_label, slots = selected[f]
        require(label == actual_label, "unexpected grounded KO label")
        inner = _j["IDENTITY"][:4] + placement
        require(set(slots) == {1, 23} and slots[1][0] == facts["aim"] and slots[1][2] == "AImain"
                and slots[23] == (sid, inner, None, _j["COLOR_IDENTITY"]),
                "unexpected visual KO slot, body, or transformation")
        sx, sy, sw, sh = rects[sid]
        layout.append({
            "frame": f, "sx": sx, "sy": sy, "sw": sw, "sh": sh,
            "x": (outer[4] + placement[0] + fill[0]) / 20,
            "y": (outer[5] + (placement[1] + fill[1]) * scale_y) / 20,
            "width": sw, "height": sh * scale_y,
        })
        proofs.append({
            "frame": f, "label": label, "shapeId": sid, "bitmapId": sid - 1,
            "actorMatrix": inner, "bitmapOffsetTwips": fill, "rgbaSha256": sha(clips[sid][2]),
        })
    bounce, down = expected
    return png, {
        "asset": {"path": f"ko-actors/{fighter}.png", "width": aw, "height": ah, "sha256": sha(png)},
        "layout": {"ko": layout},
        "source": {
            "game": "BVN 3.3", "sha256": digest, "actorId": actor_id, "outerFrame": 2,
            "outerMatrix": outer, "fps": 30, "facing": "right", "bodyless": True,
            "hurtReuse": list(facts["reuseHurt"]), "bounceFrame": bounce, "downFrame": down,
            "retainedTerminalFrame": down, "frames": {"ko": proofs},
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("originals", type=Path, help="verified stock Ichigo and Naruto SWF directory")
    parser.add_argument("output", type=Path, help="new private directory outside the source checkout")
    args = parser.parse_args()
    output = args.output.resolve()
    require(not output.is_relative_to(Path(__file__).resolve().parents[3]),
            "refusing to put original assets in the repository")
    bundles = {f: export(f, (args.originals / f"{f}.swf").read_bytes()) for f in CONFIG}
    output.mkdir(mode=0o700, parents=True)
    (output / "ko-actors").mkdir()
    for f, (png, _) in bundles.items():
        (output / "ko-actors" / f"{f}.png").write_bytes(png)
    (output / "stock-ko-actors.json").write_text(json.dumps({f: d for f, (_, d) in bundles.items()},
                                                         ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    main()
