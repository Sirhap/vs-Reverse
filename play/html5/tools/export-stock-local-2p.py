#!/usr/bin/env python3
"""Export only source-verified Naruto first J and Ichigo grounded hurt/guard for local 2P."""
import argparse
import json
from pathlib import Path
import runpy
import struct

_j = runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
SOURCE = _j["SOURCE"]
ROOT_MATRICES = {"ichigo": _j["ROOT_MATRIX"], "naruto": (65536, 0, 0, 65582, -13, -478)}
NARUTO_ATTACK = dict(enumerate((94, 94, 96, 96, 98, 98, 98, 98, 98, 100, 100, 100), 128))
ICHIGO_HURT = dict(enumerate((454, 454, 456, 456, 458, 458, 458, 458), 777))
ICHIGO_GUARD = {753: 450, 754: 450, 755: 452, 756: 452, 759: 450}
POSES = {"naruto": {"attack": NARUTO_ATTACK}, "ichigo": {"hurt": ICHIGO_HURT, "guard": ICHIGO_GUARD}}
LABELS = {"naruto": {128: "砍1"}, "ichigo": {753: "防御", 759: "防御恢复", 777: "被打"}}
NARUTO_K1_ATM = (38192, 0, 0, 40426, 93, -416)


def bitmap_pixels(tag):
    if tag[2] != 5:
        return _j["decode_bitmap"](tag)
    # Stock Naruto shape #100 references a true lossless format-5 bitmap.
    # Its alpha is binary, so no premultiplied-color reconstitution is needed.
    width, height = struct.unpack_from("<HH", tag, 3)
    _j["require"]((width, height) == (35, 50), "unexpected format-5 bitmap dimensions")
    pixels = _j["_walk"]["_idle"]["inflate"](tag[7:], width * height * 4)
    result = bytearray(len(pixels))
    for pos in range(0, len(pixels), 4):
        alpha, red, green, blue = pixels[pos:pos + 4]
        _j["require"](alpha == 255 or (alpha == red == green == blue == 0),
                      "unsupported partial or nonblack transparent pixel")
        result[pos:pos + 4] = bytes((red, green, blue, alpha))
    return width, height, bytes(result)


def shape_pixels(root, fighter, shape_id):
    require, u16 = _j["require"], _j["u16"]
    shape = _j["definition"](root, 2, shape_id)
    bounds, pos = _j["rect"](shape, 2)
    offset = (-263, -513) if fighter == "naruto" and shape_id == 100 else (0, 0)
    uses_placeholder = offset != (0, 0)
    require(shape[pos] == 1 + uses_placeholder, "unexpected reciprocal sprite fill count")
    pos += 1
    flat = (_j["BITMAP_SCALE"], 0, 0, _j["BITMAP_SCALE"])
    if uses_placeholder:
        require(shape[pos] == 0x41 and u16(shape, pos + 1) == 65535, "unexpected placeholder fill")
        placeholder, pos = _j["matrix"](shape, pos + 3)
        require(placeholder == flat + (0, 0), "unexpected placeholder transform")
    bitmap_id = u16(shape, pos + 1)
    require(shape[pos] == 0x41 and bitmap_id == shape_id - 1, "unexpected original bitmap symbol")
    transform, pos = _j["matrix"](shape, pos + 3)
    require(transform == flat + offset and shape[pos] == 0, "unexpected bitmap registration or stroke")
    width, height, rgba = bitmap_pixels(_j["definition"](root, 36, bitmap_id))
    dx, dy = offset
    require(bounds == (dx, dx + width * 20, dy, dy + height * 20), "expected complete original bitmap footprint")
    return width, height, rgba, bitmap_id, offset


def export(fighter, raw):
    digest, actor_id, *_ = SOURCE[fighter]
    require, sha = _j["require"], _j["sha"]
    require(sha(raw) == digest, f"unrecognized canonical {fighter} source hash")
    root = _j["load_timeline"](raw)
    outer = ROOT_MATRICES[fighter]
    require(_j["frame_states"](root, 2)[1][1] == {1: (actor_id, outer, "mc")},
            "unexpected stock fighter outer F2 registration")
    actor = _j["definition"](root, 39, actor_id)
    sequences = POSES[fighter]
    states = _j["tracked_frames"](_j["tags"](actor, 4), {frame for sequence in sequences.values() for frame in sequence})
    clips = {sid: shape_pixels(root, fighter, sid)
             for sid in dict.fromkeys(sid for seq in sequences.values() for sid in seq.values())}
    png, aw, ah, atlas_rects = _j["build_atlas"](clips)
    scale_y = outer[3] / 65536
    layout = {}
    proof = {}
    for phase, poses in sequences.items():
        layout[phase] = []
        proof[phase] = []
        for frame, sid in poses.items():
            label, slots = states[frame]
            require(label == LABELS[fighter].get(frame), "unexpected reciprocal fighter source label")
            if fighter == "naruto":
                offset = (0, 0) if sid == 100 else (-333, -613)
                hidden = {1: (10, "AImain"), 32: (9, "bdmn")}
                if frame in (132, 133):
                    hidden[24] = (9, "k1atm")
                    require(slots[24][1] == NARUTO_K1_ATM, "unexpected Naruto k1atm placement")
            else:
                offset = (-815, -460) if phase == "hurt" else (-540, -640)
                hidden = {1: (17, "AImain"), 52: (16, "bdmn")}
            actor_matrix = _j["IDENTITY"][:4] + offset
            visible = [(depth, slot) for depth, slot in slots.items() if slot[2] is None]
            require(visible == [(23, (sid, actor_matrix, None, _j["COLOR_IDENTITY"]))],
                    "unexpected reciprocal sprite layer or color transformation")
            markers = {depth: (symbol, name) for depth, (symbol, _, name, _) in slots.items() if name is not None}
            require(markers == hidden, "unexpected reciprocal fighter display list")
            sx, sy, sw, sh = atlas_rects[sid]
            _, _, rgba, bitmap_id, (dx, dy) = clips[sid]
            layout[phase].append({
                "frame": frame, "sx": sx, "sy": sy, "sw": sw, "sh": sh,
                "x": (outer[4] + offset[0] + dx) / 20,
                "y": (outer[5] + (offset[1] + dy) * scale_y) / 20,
                "width": sw, "height": sh * scale_y,
            })
            proof[phase].append({
                "frame": frame, "shapeId": sid, "bitmapId": bitmap_id, "actorMatrix": actor_matrix,
                "bitmapOffsetTwips": [dx, dy], "rgbaSha256": sha(rgba),
            })
    authored = ({"firstJIdleCallbackFrame": 140, "contactFrames": [132, 133]} if fighter == "naruto"
                else {"normalHurtLabel": "被打", "hurtEntryFrame": 777, "hurtHoldFrame": 784, "hurtAdvanceCount": 7,
                      "guardEntryFrame": 753, "guardHoldFrame": 756, "guardRecoveryFrame": 759, "guardAdvanceCount": 3})
    return png, {
        "asset": {"path": f"local-2p/{fighter}.png", "width": aw, "height": ah, "sha256": sha(png)},
        "layout": layout,
        "source": {
            "game": "BVN 3.3", "sha256": digest, "actorId": actor_id, "outerFrame": 2,
            "outerMatrix": outer, "fps": 30, "facing": "right", "rootLabels": LABELS[fighter],
            "frames": proof, **authored,
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("originals", type=Path, help="private directory containing verified Ichigo and Naruto SWFs")
    parser.add_argument("output", type=Path, help="new private directory outside this source checkout")
    args = parser.parse_args()
    output = args.output.resolve()
    _j["require"](not output.is_relative_to(Path(__file__).resolve().parents[3]),
                  "refusing to put original assets in the repository")
    bundles = {fighter: export(fighter, (args.originals / f"{fighter}.swf").read_bytes()) for fighter in POSES}
    output.mkdir(mode=0o700, parents=True)
    (output / "local-2p").mkdir()
    for fighter, (png, _) in bundles.items():
        (output / "local-2p" / f"{fighter}.png").write_bytes(png)
    (output / "stock-local-2p.json").write_text(json.dumps({f: d for f, (_, d) in bundles.items()},
                                                           ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    main()
