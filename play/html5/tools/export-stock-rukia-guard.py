#!/usr/bin/env python3
"""Export exact private BVN 3.3 Rukia gigai ground guard/return sprites."""
import argparse
import json
from pathlib import Path
import runpy

BASE = runpy.run_path(str(Path(__file__).with_name("export-stock-rukia-walk.py")))
J = runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
W = BASE["WALK"]
sha, require = BASE["sha"], BASE["require"]
LABELS = {830: "防御", 836: "防御恢复"}
FRAMES = (830, 831, 832, 833, 836)
ANCHOR = (65536, 0, 0, 65536, -353, -408)
BODY = (21528, 0, 0, 72356, -66, -416)


def export(raw):
    require(sha(raw) == BASE["SOURCE_SHA"], "unrecognized original Rukia SWF")
    root = W["load_timeline"](raw)
    require(W["frame_states"](root, 2)[1][1] == {1: (BASE["ACTOR"], BASE["OUTER"], "mc")},
            "wrong form/outer registration")
    get = lambda kind, ident: W["definition"](root, kind, ident)
    actor = get(39, BASE["ACTOR"])
    states = J["tracked_frames"](W["tags"](actor, 4), set(range(830, 837)))
    require(W["rect"](get(32, 4), 2)[0] == (0, 1319, 0, 810), "unexpected guard body shape")
    require(W["frame_states"](W["tags"](get(39, 5), 4), 1)[0][1] == {1: (4, W["IDENTITY"], None)},
            "unexpected guard body child")
    clips = {shape: W["shape_pixels"](root, shape) for shape in (406, 408)}
    require(all(clip[:2] == (34, 46) and clip[3:] == (shape - 1, (0, 0))
                for shape, clip in clips.items()), "unexpected guard bitmap bounds or anchor")
    png, width, height, rects = W["build_atlas"](clips)
    layout, provenance = [], []
    x, y = ((BASE["OUTER"][i] + ANCHOR[i]) / 20 for i in (4, 5))
    identity = J["COLOR_IDENTITY"]
    for frame, (label, slots) in states.items():
        shape = 406 if frame in LABELS else 408
        require(label == LABELS.get(frame) and set(slots) == {1, 23, 28} and
                slots[1] == (6, (65536, 0, 0, 65536, 10, 9), "AImain", identity) and
                slots[23] == (shape, ANCHOR, None, identity) and
                slots[28] == (5, BODY, "bdmn", identity), "unexpected guard frame registration")
        if frame not in FRAMES:
            continue
        bw, bh, rgba, bitmap, offset = clips[shape]
        sx, sy, sw, sh = rects[shape]
        layout.append(dict(frame=frame, child=0, sx=sx, sy=sy, sw=sw, sh=sh,
                           x=x, y=y, width=bw, height=bh))
        provenance.append(dict(frame=frame, child=0, shapeId=shape, bitmapId=bitmap,
                               actorMatrix=ANCHOR, bitmapOffsetTwips=offset, rgbaSha256=sha(rgba)))
    return png, {"asset": {"path": "stock-rukia-guard/rukia.png", "sha256": sha(png),
                            "width": width, "height": height}, "layout": {"guard": layout},
                 "source": {"game": "BVN 3.3", "sha256": BASE["SOURCE_SHA"], "outerFrame": 2,
                            "outerMatrix": BASE["OUTER"], "actorId": BASE["ACTOR"], "fps": 30,
                            "facing": "right", "rootLabels": LABELS, "heldFrame": 833, "returnFrame": 836,
                            "body": {"spriteId": 5, "shapeId": 4, "matrix": BODY,
                                     "idleMatrix": BASE["BODY_MATRIX"], "rectTwips": [0, 1319, 0, 810]},
                            "frames": {"guard": provenance}}}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main", type=Path, help="Canonical original main SWF")
    parser.add_argument("output", type=Path, help="Private stock-rukia-guard directory")
    args = parser.parse_args()
    output = args.output.resolve()
    require(not output.is_relative_to(Path(__file__).resolve().parents[3]),
            "refusing to put original assets in the repository")
    png, manifest = export(BASE["get_source"](args.main))
    output.mkdir(mode=0o700, parents=True, exist_ok=True)
    (output / "rukia.png").write_bytes(png)
    target = output / "manifest.json"
    target.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
    print(sha(target.read_bytes()))
