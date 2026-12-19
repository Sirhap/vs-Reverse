#!/usr/bin/env python3
"""Export only private BVN 3.3 Rukia gigai standing hurt art."""
import argparse
import json
from pathlib import Path
import runpy

BASE = runpy.run_path(str(Path(__file__).with_name("export-stock-rukia-walk.py")))
J = runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
W = BASE["WALK"]
sha, require = BASE["sha"], BASE["require"]
ACTOR_MATRIX = (65536, 0, 0, 65536, -453, -407)
BODY_MATRIX = (21528, 0, 0, 72356, -66, -416)
SHAPES = {410: 409, 412: 411, 414: 413}


def export(raw):
    require(sha(raw) == BASE["SOURCE_SHA"], "unrecognized original Rukia SWF")
    root = W["load_timeline"](raw)
    get = lambda kind, ident: W["definition"](root, kind, ident)
    require(W["frame_states"](root, 2)[1][1] == {1: (BASE["ACTOR"], BASE["OUTER"], "mc")},
            "wrong form/outer registration")
    actor = get(39, BASE["ACTOR"])
    frames = range(854, 867)
    require(W["rect"](get(32, 4), 2)[0] == (0, 1319, 0, 810), "unexpected body bounds")
    body = get(39, 5)
    require(W["frame_states"](W["tags"](body, 4), 1)[0][1] == {1: (4, W["IDENTITY"], None)},
            "unexpected hurt body child")
    states = J["tracked_frames"](W["tags"](actor, 4), set(range(854, 868)))
    require(states[854][0] == "被打" and states[867][0] == "击飞", "unexpected hurt/fly labels")
    sound_tags = []
    f = 1
    for tag, data in W["tags"](actor, 4):
        if tag == 1:
            f += 1
        if f in frames and tag in (15, 18, 19, 45, 89):
            sound_tags.append((f, tag))
    require(not sound_tags, "unexpected authored hurt frame sounds")
    clips = {shape: W["shape_pixels"](root, shape) for shape in SHAPES}
    require(all(clip[:2] == (45, 46) and clip[3:] == (SHAPES[shape], (0, 0))
                for shape, clip in clips.items()), "unexpected hurt bitmap bounds/registration")
    png, width, height, rects = W["build_atlas"](clips)
    layout, provenance = [], []
    identity = J["COLOR_IDENTITY"]
    for frame in frames:
        slots = states[frame][1]
        shape = 410 if frame <= 855 or frame >= 863 else 412 if frame <= 857 else 414
        require(set(slots) == {1, 23, 28} and slots[23] == (shape, ACTOR_MATRIX, None, identity) and
                slots[28] == (5, BODY_MATRIX, "bdmn", identity) and
                slots[1] == (6, (65536, 0, 0, 65536, 10, 9), "AImain", identity),
                "unexpected hurt art/geometry")
        bw, bh, rgba, bitmap, offset = clips[shape]
        sx, sy, sw, sh = rects[shape]
        x, y = ((BASE["OUTER"][i] + ACTOR_MATRIX[i]) / 20 for i in (4, 5))
        layout.append(dict(frame=frame, child=0, sx=sx, sy=sy, sw=sw, sh=sh,
                           x=x, y=y, width=bw, height=bh))
        provenance.append(dict(frame=frame, child=0, shapeId=shape, bitmapId=bitmap,
                               actorMatrix=ACTOR_MATRIX, bitmapOffsetTwips=offset, rgbaSha256=sha(rgba)))
    return png, {"asset": {"path": "stock-rukia-hurt/rukia.png", "sha256": sha(png),
                            "width": width, "height": height}, "layout": {"hurt": layout},
                 "source": {"game": "BVN 3.3", "sha256": BASE["SOURCE_SHA"], "outerFrame": 2,
                            "outerMatrix": BASE["OUTER"], "actorId": BASE["ACTOR"], "fps": 30,
                            "facing": "right", "label": "被打", "firstFrame": 854, "lastFrame": 866,
                            "nextLabelFrame": 867, "frameSoundTags": sound_tags,
                            "body": {"spriteId": 5, "shapeId": 4, "matrix": BODY_MATRIX,
                                     "idleMatrix": BASE["BODY_MATRIX"], "rectTwips": [0, 1319, 0, 810]},
                            "frames": {"hurt": provenance}}}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main", type=Path, help="Canonical original main SWF")
    parser.add_argument("output", type=Path, help="Private stock-rukia-hurt directory")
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
