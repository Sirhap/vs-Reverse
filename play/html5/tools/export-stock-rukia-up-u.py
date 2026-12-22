#!/usr/bin/env python3
"""Export only first-form #499 grounded Up+U from pinned SWF and FFDec inputs."""
import argparse
import json
from pathlib import Path
import runpy


raster = runpy.run_path(str(Path(__file__).with_name("rukia_ground_skill_art.py")))
AIR, registered_atlas = raster["AIR"], raster["registered_atlas"]
BASE, TITLE, W, J = (AIR[k] for k in ("BASE", "TITLE", "W", "J"))
need, sha = W["require"], W["sha"]
MATRIX = (65536, 0, 0, 65536, -333, -1808)
MARKERS = {445: (43257, 0, 0, 77859, 458, -1349),
           446: (97372, 0, 0, 157028, 399, -2332),
           447: (122148, 0, 0, 198119, 389, -2842)}
CONTROLS = (440, 444, 445, 446, 447, 448, 453, 469)
PIN = "cd78d970ced84acdd37931e7eb04dc71420381ad6247ea7f0b64d2c759312892"


def trace(root, records):
    need(W["frame_states"](root, 2)[1][1] == {1: (499, BASE["OUTER"], "mc")}, "wrong Rukia form")
    states = J["tracked_frames"](records, set(range(440, 470)))
    matrix = None
    up, neutral = [], []
    frame = 1
    for kind, data in records:
        if kind == 1:
            frame += 1
        elif kind in (15, 89):
            if 440 <= frame <= 469:
                up.append((frame, kind, data.hex()))
            elif 337 <= frame <= 367:
                neutral.append((frame, kind, data.hex()))
        elif frame == 440 and kind == 26 and W["u16"](data, 1) == 23:
            m, end = W["matrix"](data, 5)
            need(data[0] & 6 == 6 and m == MATRIX and end == len(data), "bad actor placement")
            matrix = data[5:end]
    need(matrix and up == [(443, 15, "4d0000"), (445, 15, "520001f00a0000")] and
         [(k, d) for _, k, d in up] == [(k, d) for _, k, d in neutral],
         "StartSound must exactly equal neutral U, including #82 InPoint")
    layouts = {}
    identity = J["COLOR_IDENTITY"]
    for frame, (label, slots) in states.items():
        visible = tuple((depth, slots[depth][0]) for depth in (23, 24) if depth in slots)
        need(visible and label == ("招3" if frame == 440 else None), "wrong label")
        need(set(slots) == {1, 28} | {d for d, _ in visible} | ({25} if frame in MARKERS else set()) and
             slots[28] == (5, BASE["BODY_MATRIX"], "bdmn", identity), "wrong display layers")
        for depth, symbol in visible:
            need(slots[depth] == (symbol, MATRIX, None, identity), "wrong visible placement")
        if frame in MARKERS:
            need(slots[25] == (5, MARKERS[frame], "zh3atm", identity), "wrong attack marker")
        layouts[frame] = visible
    return matrix, up, layouts


def export(main, jar, dest):
    dest = dest.resolve()
    need(not dest.exists() and not dest.is_relative_to(Path(__file__).resolve().parents[3]), "new private output required")
    raw = BASE["get_source"](main)
    need(sha(raw) == BASE["SOURCE_SHA"] and sha(jar.read_bytes()) == TITLE["FFDEC_SHA"], "wrong source or FFDec")
    root = W["load_timeline"](raw)
    records = list(W["tags"](W["definition"](root, 39, 499), 4))
    matrix, cues, layouts = trace(root, records)
    png, width, height, frames, checks = registered_atlas(raw, jar, records, layouts, matrix, CONTROLS)
    meta = dict(schema="bvn33-stock-rukia-up-u/v1", source=dict(sha256=sha(raw), actor=499, outerFrame=2,
                label="招3", sourceFrames=[440, 469], idle=470, visibleMatrix=MATRIX, markers=MARKERS, cues=cues,
                controls=checks, raster="FFDec 26.6.0 (not Adobe BitmapData parity)"),
                art=dict(file="rukia.png", width=width, height=height, sha256=sha(png)), frames=frames)
    encoded = (json.dumps(meta, ensure_ascii=False, indent=2) + "\n").encode()
    need(sha(encoded) == PIN, "noncanonical Up+U resource")
    art = dest / "stock-rukia-up-u"
    art.mkdir(mode=0o700, parents=True)
    (art / "rukia.png").write_bytes(png)
    (art / "manifest.json").write_bytes(encoded)
    print(f"stock-rukia-up-u: {PIN} ({len(checks)} independently registered frames)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ("main", "ffdec", "out"):
        parser.add_argument(key, type=Path)
    args = parser.parse_args()
    export(args.main, args.ffdec, args.out)
