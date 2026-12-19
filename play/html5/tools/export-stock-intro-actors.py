#!/usr/bin/env python3
"""Project the original first-form introductory actor cels into private native atlases."""
import argparse
import json
from pathlib import Path
import runpy
import tempfile
from PIL import Image

winner = runpy.run_path(str(Path(__file__).with_name("export-stock-winner-actors.py")))
j = winner["_j"]
require, sha = winner["require"], winner["sha"]
START = {"ichigo": 861, "naruto": 1118}


def export(fighter, original, ffdec):
    raw = original.read_bytes()
    digest, symbol, *_ = winner["SOURCE"][fighter]
    require(sha(raw) == digest, "wrong original fighter file")
    main = j["load_timeline"](raw)
    profile = winner["CONFIG"][fighter]
    outer = profile["outer"]
    require(j["frame_states"](main, 2)[1][1] == {1: (symbol, outer, "mc")}, "wrong actor parent")
    start = START[fighter]
    records = tuple(j["tags"](j["definition"](main, 39, symbol), 4))
    frames = j["tracked_frames"](records, set(range(start, start + 61)))
    require(len(frames) == 61, "incomplete opening timeline")
    bounds, placements = {}, []
    for frame, (label, slots) in frames.items():
        require(label == ("开场" if frame == start else None), "wrong opening label")
        marker = (profile["marker"], (65536, 0, 0, 65536, 10, 9), "AImain", winner["COLOR_ID"])
        require(set(slots) == {1, 23} and slots[1] == marker, "unexpected opening layer set")
        target = (-1400, -1060) if fighter == "ichigo" else (-1143, -1132) if frame < 1166 else (-420, -557)
        sid, matrix, name, color = slots[23]
        require(matrix == winner["MATRIX_ID"][:4] + target and name is None and color == winner["COLOR_ID"],
                "unexpected original opening visual transform")
        bounds[sid] = j["rect"](j["definition"](main, 2, sid), 2)[0]
        placements.append((frame, sid, target))
    require(len(bounds) == (16 if fighter == "ichigo" else 25), "unexpected distinct opening art")
    leaves = {}
    with tempfile.TemporaryDirectory(prefix="bvn-intro-actor-") as tmp:
        folder = Path(tmp)
        pngs = winner["render_shapes"](ffdec, original, bounds, folder / "png", "png")
        svgs = winner["render_shapes"](ffdec, original, bounds, folder / "svg", "svg")
        for sid, rect in bounds.items():
            winner["checked_svg"](svgs[sid], rect)
            x1, x2, y1, y2 = rect
            # Four cels have fractional bounds; the PNG contains the final partial pixel.
            with Image.open(pngs[sid]) as raster:
                rgba = raster.convert("RGBA")
                require(rgba.size == ((x2-x1+19)//20, (y2-y1+19)//20) and rgba.getchannel("A").getbbox(),
                        f"invalid shape raster {sid}: {rgba.size} vs {rect}")
                leaves[sid] = (*rgba.size, rgba.tobytes(), None, (x1, y1))
    png, aw, ah, coords = j["build_atlas"](leaves)
    sy_scale = outer[3] / 65536
    cells = []
    for frame, sid, (tx, ty) in placements:
        sx, sy, sw, sh = coords[sid]
        _, _, rgba, _, (x1, y1) = leaves[sid]
        cells.append({"frame": frame, "shape": sid, "rgbaSha256": sha(rgba),
                      "sx": sx, "sy": sy, "sw": sw, "sh": sh,
                      "x": (outer[4] + tx + x1) / 20, "y": (outer[5] + (ty + y1) * sy_scale) / 20,
                      "width": sw, "height": sh * sy_scale})
    return png, {"sha256": digest, "actor": symbol, "outerMatrix": outer, "firstFrame": start,
                 "idleCallbackFrame": start + 61, "fps": 30, "cells": cells,
                 "asset": {"file": f"{fighter}.png", "width": aw, "height": ah, "sha256": sha(png)}}


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    for p in ["originals", "ffdec", "output"]:
        ap.add_argument(p, type=Path)
    a = ap.parse_args()
    require(not a.output.resolve().is_relative_to(Path(__file__).resolve().parents[3]), "private output only")
    require(sha(a.ffdec.read_bytes()) == winner["FFDEC_SHA"], "unexpected FFDec")
    packs = {f: export(f, (a.originals / f"{f}.swf").resolve(), a.ffdec.resolve()) for f in START}
    a.output.mkdir(mode=0o700, parents=True)
    for f, (png, _) in packs.items():
        (a.output / f"{f}.png").write_bytes(png)
    (a.output / "manifest.json").write_text(json.dumps(
        {"game": "BVN 3.3", "fighters": {f: proof for f, (_, proof) in packs.items()}}, indent=2) + "\n")


if __name__ == "__main__":
    main()
