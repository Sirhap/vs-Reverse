#!/usr/bin/env python3
"""Export private exact original Rukia gigai J3 actor and slash source pixels."""
import argparse
import json
from pathlib import Path
import runpy

BASE = runpy.run_path(str(Path(__file__).with_name("export-stock-rukia-walk.py")))
J = runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
W = BASE["WALK"]
sha, require = BASE["sha"], BASE["require"]
ANCHOR = (65536, 0, 0, 65536, -403, -505)
SLASH = (53895, 352, -169, 25896, -1190, -427)
COLOR = ((256, 256, 36, 210), (255, -41, -31, 0))
HIT = (28864, 0, 0, 19556, 102, -213)
ACTOR = {133: 0, 135: 0, 137: 0, 139: 0, 141: 0, 145: -160, 147: -200}
FX = {61: -1200, 63: -1500, 65: -1880, 67: -2200, 69: -2520}
SPANS = ((205, 133), (207, 135), (208, 137), (210, 139), (215, 141), (231, 145), (239, 147))


def pixels(root, shape_id, dx, size):
    data = W["definition"](root, 2, shape_id)
    bounds, off = W["rect"](data, 2)
    require(data[off] == 1 + (dx != 0), "unexpected J3 fill count")
    off += 1
    ident = (65536 * 20, 0, 0, 65536 * 20)
    if dx:
        require(data[off] == 0x41 and W["u16"](data, off + 1) == 65535, "unexpected null fill")
        matrix, off = W["matrix"](data, off + 3)
        require(matrix == ident + (0, 0), "unexpected null fill transform")
    bitmap = shape_id - 1
    require(data[off] == 0x41 and W["u16"](data, off + 1) == bitmap, "unexpected live bitmap")
    matrix, off = W["matrix"](data, off + 3)
    require(matrix == ident + (dx, 0) and data[off] == 0, "unexpected bitmap transform")
    width, height, rgba = W["decode_bitmap"](W["definition"](root, 36, bitmap))
    require((width, height) == size and bounds == (dx, dx + width * 20, 0, height * 20),
            "unexpected source bitmap bounds")
    return width, height, rgba, bitmap, (dx, 0)


def export(raw):
    require(sha(raw) == BASE["SOURCE_SHA"], "unrecognized original Rukia SWF")
    root = W["load_timeline"](raw)
    require(W["frame_states"](root, 2)[1][1] == {1: (BASE["ACTOR"], BASE["OUTER"], "mc")},
            "wrong form/outer registration")
    actor = W["definition"](root, 39, BASE["ACTOR"])
    states = J["tracked_frames"](W["tags"](actor, 4), set(range(204, 241)))
    require(states[204][0] == "砍3", "unknown J3 label")
    sounds, current = [], 1
    for kind, data in W["tags"](actor, 4):
        if kind == 1:
            current += 1
        if 204 <= current <= 240 and kind in (15, 89):
            sounds.append((current, data.hex()))
    require(sounds == [(211, "8e0000"), (211, "8f00080100000000914fb950")], "unexpected J3 source sounds")
    clips = {shape: pixels(root, shape, dx, size)
             for shapes, size in ((ACTOR, (70, 51)), (FX, (303, 97))) for shape, dx in shapes.items()}
    png, width, height, rects = W["build_atlas"](clips)
    layout = {"finish": [], "slash": []}
    identity = J["COLOR_IDENTITY"]
    for frame in range(204, 240):
        slots = states[frame][1]
        shape = next(shape for last, shape in SPANS if frame <= last)
        has_hit = 211 <= frame <= 213
        has_fx = 211 <= frame <= 215
        fx_depth = 26 if has_hit else 24
        depths = {1, 23, 28} | ({24} if has_hit else set()) | ({fx_depth} if has_fx else set())
        require(set(slots) == depths and slots[23] == (shape, ANCHOR, None, identity)
                and slots[1][2] == "AImain" and slots[28][2] == "bdmn", "unexpected J3 root registration")
        if has_hit:
            require(slots[24] == (5, HIT, "k3atm", identity), "unexpected k3atm geometry")
        for role, ident, matrix, depth, color in (
                [("finish", shape, ANCHOR, 23, identity)] +
                ([("slash", 61 + 2 * (frame - 211), SLASH, fx_depth, COLOR)] if has_fx else [])):
            require(slots[depth] == (ident, matrix, None, color), "unexpected J3 layer placement")
            sx, sy, sw, sh = rects[ident]
            bw, bh, rgba, bitmap, offset = clips[ident]
            if role == "finish":
                x, y = ((BASE["OUTER"][i] + matrix[i] + offset[i - 4]) / 20 for i in (4, 5))
                layout[role].append(dict(frame=frame, sx=sx, sy=sy, sw=sw, sh=sh,
                                         x=x, y=y, width=bw, height=bh))
            else:
                # The raw slash is not preflattened. Use the authored color transform,
                # actor-local matrix then bitmap-in-shape translation, in this order.
                layout[role].append(dict(frame=frame, depth=depth, sx=sx, sy=sy, sw=sw, sh=sh,
                                         shapeId=ident, bitmapId=bitmap, matrix=matrix,
                                         bitmapOffsetTwips=offset, rgbaSha256=sha(rgba)))
    return png, {"asset": {"path": "stock-rukia-third-j/rukia.png", "sha256": sha(png),
                            "width": width, "height": height}, "layout": layout,
                 "source": {"game": "BVN 3.3", "sha256": BASE["SOURCE_SHA"], "outerFrame": 2,
                            "outerMatrix": BASE["OUTER"], "actorId": BASE["ACTOR"], "fps": 30,
                            "facing": "right", "idleCallbackFrame": 240,
                            "contactFrames": [211, 212, 213], "contactMatrix": HIT,
                            "sounds": [{"frame": 211, "id": n, "startSoundTagHex": tag}
                                       for (_, tag), n in zip(sounds, (142, 143))],
                            "slashColorTransform": {"multiply": COLOR[0], "add": COLOR[1]},
                            "bitmapByShape": {ident: {"bitmapId": clip[3], "offsetTwips": clip[4],
                                                     "rgbaSha256": sha(clip[2])}
                                              for ident, clip in clips.items()}}}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main", type=Path, help="Canonical original main SWF")
    parser.add_argument("output", type=Path, help="Private stock-rukia-third-j directory")
    args = parser.parse_args()
    output = args.output.resolve()
    require(not output.is_relative_to(Path(__file__).resolve().parents[3]),
            "refusing to put original assets in the repository")
    png, manifest = export(BASE["get_source"](args.main))
    output.mkdir(mode=0o700, parents=True, exist_ok=True)
    (output / "rukia.png").write_bytes(png)
    path = output / "manifest.json"
    path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf8")
    print(sha(path.read_bytes()))
