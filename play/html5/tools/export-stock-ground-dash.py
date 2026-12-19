#!/usr/bin/env python3
"""Export first-form ground L actor frames from locally verified BVN 3.3 files."""
import argparse
import json
from pathlib import Path
import runpy

W = runpy.run_path(str(Path(__file__).with_name("export-stock-walk.py")))
MANIFEST = "b60e3affdbbbad28cf27b5312d0e0b30cce0c3aefdeccd76d52d51cbe72254bb"


def export(fighter, raw):
    source_sha, actor_id, *_ = W["SOURCE"][fighter]
    require = W["require"]
    require(W["sha"](raw) == source_sha, "unexpected source digest")
    root = W["load_timeline"](raw)
    parents = W["frame_states"](root, 2)[1][1]
    require(set(parents) == {1}, "unexpected parent placements")
    id_at_depth, outer, name = parents[1]
    require(id_at_depth == actor_id and name == "mc" and outer[1] == outer[2] == 0,
            "unexpected actor registration")
    states = W["frame_states"](W["tags"](W["definition"](root, 39, actor_id), 4), 48)
    require(states[33][0] == "瞬步", "missing ground L label")
    rows = [(n, *W["visual_slot"](states[n - 1][1])[:2]) for n in range(34, 49)]
    cuts = {i: W["shape_pixels"](root, i) for i in dict.fromkeys(i for _, i, _ in rows)}
    png, width, height, rects = W["build_atlas"](cuts)
    cells, pins = [], []
    ax, ay = outer[0] / 65536, outer[3] / 65536
    for n, i, m in rows:
        ww, hh, pixels, bitmap, offset = cuts[i]
        sx, sy, sw, sh = rects[i]
        x = (outer[4] + (m[4] + offset[0]) * ax) / 20
        y = (outer[5] + (m[5] + offset[1]) * ay) / 20
        cells.append(dict(frame=n, sx=sx, sy=sy, sw=sw, sh=sh, x=x, y=y, width=ww * ax, height=hh * ay))
        pins.append(dict(frame=n, shapeId=i, bitmapId=bitmap, actorMatrix=m,
                         bitmapOffsetTwips=offset, rgbaSha256=W["sha"](pixels)))
    return png, dict(asset=dict(path=f"stock-ground-dash/{fighter}.png", sha256=W["sha"](png),
                               width=width, height=height), layout=dict(dash=cells),
                     source=dict(game="BVN 3.3", sha256=source_sha, actorId=actor_id, outerFrame=2,
                                 outerMatrix=outer, fps=30, facing="right", firstFrame=34, lastFrame=48,
                                 frames=dict(dash=pins)))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("originals", type=Path)
    parser.add_argument("private_asset_root", type=Path)
    args = parser.parse_args()
    output = args.private_asset_root.resolve() / "stock-ground-dash"
    W["require"](not output.is_relative_to(Path(__file__).resolve().parents[3]),
                 "refusing to write original assets into the repo")
    bundles = {name: export(name, (args.originals / f"{name}.swf").read_bytes())
               for name in ("ichigo", "naruto")}
    manifest = (json.dumps({name: item for name, (_, item) in bundles.items()}, indent=2) + "\n").encode()
    W["require"](W["sha"](manifest) == MANIFEST, "unexpected descriptor digest")
    output.mkdir(mode=0o700)
    for name, (png, _) in bundles.items():
        (output / f"{name}.png").write_bytes(png)
    (output / "manifest.json").write_bytes(manifest)


if __name__ == "__main__":
    main()
