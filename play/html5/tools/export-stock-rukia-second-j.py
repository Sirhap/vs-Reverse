#!/usr/bin/env python3
"""Export the private BVN 3.3 Rukia (base) authored ground J2 cels."""
import argparse
import json
from pathlib import Path
import runpy

BASE = runpy.run_path(str(Path(__file__).with_name("export-stock-rukia-walk.py")))
J = runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
W = BASE["WALK"]
sha, require = BASE["sha"], BASE["require"]
SHAPES = {117: (116, 100), 119: (118, 100), 121: (120, 0), 123: (122, -80),
          125: (124, -160), 127: (126, -200), 129: (128, -170), 131: (130, -100)}
ANCHOR = (65536, 0, 0, 65536, -554, -510)
TIMELINE = ((178, 117), (179, 119), (181, 121), (183, 123), (187, 125),
            (193, 127), (195, 129), (199, 131))


def pixels(root, shape_id):
    bitmap, dx = SHAPES[shape_id]
    null_fill = dx != 0
    data = W["definition"](root, 2, shape_id)
    bounds, offset = W["rect"](data, 2)
    require(data[offset] == 1 + null_fill, "unexpected Rukia J2 fill count")
    offset += 1
    identity = (65536 * 20, 0, 0, 65536 * 20)
    if null_fill:
        require(data[offset] == 0x41 and W["u16"](data, offset + 1) == 65535, "invalid null fill")
        matrix, offset = W["matrix"](data, offset + 3)
        require(matrix == identity + (0, 0), "unexpected null fill registration")
    require(data[offset] == 0x41 and W["u16"](data, offset + 1) == bitmap, "invalid live fill")
    matrix, offset = W["matrix"](data, offset + 3)
    require(matrix == identity + (dx, 0) and data[offset] == 0, "unexpected fill registration or stroke")
    w, h, rgba = W["decode_bitmap"](W["definition"](root, 36, bitmap))
    require((w, h) == (70, 51) and bounds == (dx, dx + w * 20, 0, h * 20), "unexpected bitmap bounds")
    return w, h, rgba, bitmap, (dx, 0)


def export(raw):
    require(sha(raw) == BASE["SOURCE_SHA"], "unrecognized original Rukia SWF")
    root = W["load_timeline"](raw)
    require(W["frame_states"](root, 2)[1][1] == {1: (BASE["ACTOR"], BASE["OUTER"], "mc")},
            "wrong form/outer anchor")
    actor = W["definition"](root, 39, BASE["ACTOR"])
    states = J["tracked_frames"](W["tags"](actor, 4), set(range(178, 201)))
    require(states[178][0] == "砍2", "the second attack label differs")
    found_sound = []
    frame = 1
    for kind, data in W["tags"](actor, 4):
        if kind == 1:
            frame += 1
        if kind == 15 and 178 <= frame <= 200:
            found_sound.append((frame, data.hex()))
    require(found_sound == [(180, "480000")], "second J sound trigger differs")
    clips = {shape: pixels(root, shape) for shape in SHAPES}
    png, w, h, rects = W["build_atlas"](clips)
    layout, provenance = [], []
    for frame in range(178, 200):
        slots = states[frame][1]
        shape = next(shape for last, shape in TIMELINE if frame <= last)
        expected_depths = {1, 23, 28} | ({24} if 180 <= frame <= 182 else set())
        require(set(slots) == expected_depths and
                slots[23] == (shape, ANCHOR, None, J["COLOR_IDENTITY"]) and
                slots[28][2] == "bdmn" and slots[1][2] == "AImain",
                "unexpected actor depth registration")
        if 180 <= frame <= 182:
            require(slots[24] == (5, (25791, 0, 0, 15667, 59, -166), "k2atm", J["COLOR_IDENTITY"]), "unexpected original hit marker")
        bw, bh, rgba, bm, offset = clips[shape]
        sx, sy, sw, sh = rects[shape]
        x, y = ((BASE["OUTER"][i] + ANCHOR[i] + offset[i-4]) / 20 for i in (4, 5))
        layout.append(dict(frame=frame, sx=sx, sy=sy, sw=sw, sh=sh, x=x, y=y, width=bw, height=bh))
        provenance.append(dict(frame=frame, shapeId=shape, bitmapId=bm, actorMatrix=ANCHOR,
                               bitmapOffsetTwips=offset, rgbaSha256=sha(rgba)))
    return png, {"asset": {"path": "stock-rukia-second-j/rukia.png", "sha256": sha(png),
                            "width": w, "height": h},
                 "layout": {"chain": layout},
                 "source": {"game": "BVN 3.3", "sha256": BASE["SOURCE_SHA"], "outerFrame": 2,
                            "outerMatrix": BASE["OUTER"], "actorId": BASE["ACTOR"], "fps": 30,
                            "facing": "right", "idleCallbackFrame": 200, "contactFrames": [180, 181, 182],
                            "soundStart": {"frame": 180, "id": 72}, "frames": {"chain": provenance}}}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main", type=Path, help="Canonical original main SWF")
    parser.add_argument("output", type=Path, help="Private stock-rukia-second-j directory")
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
