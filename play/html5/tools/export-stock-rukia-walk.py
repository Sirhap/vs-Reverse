#!/usr/bin/env python3
"""Build a private Rukia base-form standing and walking atlas from BVN 3.3."""
import argparse
from io import BytesIO
import json
from pathlib import Path
import runpy
import zipfile

WALK = runpy.run_path(str(Path(__file__).with_name("export-stock-walk.py")))
ROOT = runpy.run_path(str(Path(__file__).with_name("export-round-opening-audio.py")))
SOURCE_SHA = "2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a"
ACTOR, IDLE, OUTER = 499, 15, (65536, 0, 0, 65536, -11, -474)
STAND_MATRIX = (65536, 0, 0, 65536, -335, -426)
WALK_MATRIX = (65536, 0, 0, 65536, -550, -377)
BODY_MATRIX = (21528, 0, 0, 72356, -216, -416)
sha, require = WALK["sha"], WALK["require"]


def get_source(main):
    raw = main.read_bytes()
    digest = sha(raw)
    if digest == SOURCE_SHA:
        return raw
    if digest == "ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14":
        with zipfile.ZipFile(BytesIO(raw)) as original:
            extracted = original.read("assets/fighter/rukia.swf")
        require(sha(extracted) == SOURCE_SHA, "wrong original Rukia member")
        return extracted
    require(digest == ROOT["MAIN_SHA"], "unrecognized original main SWF or signed archive")
    with zipfile.ZipFile(BytesIO(raw[526923:526923 + 65699574])) as original:
        return original.read("assets/fighter/rukia.swf")


def export(raw):
    require(len(raw) == 643114 and sha(raw) == SOURCE_SHA, "unrecognized original Rukia SWF")
    root = WALK["load_timeline"](raw)
    get = lambda kind, ident: WALK["definition"](root, kind, ident)
    states, tags, u16 = (WALK[name] for name in ("frame_states", "tags", "u16"))
    require(states(root, 2)[1][1] == {1: (ACTOR, OUTER, "mc")}, "wrong form/outer anchor")
    actor = get(39, ACTOR)
    require(u16(actor, 2) == 1111, "unexpected base actor frame count")
    frames = states(tags(actor, 4), 25)
    require(frames[0][0] == "站立" and frames[9][0] == "走", "unexpected actor labels")
    require(all(slots[28] == (5, BODY_MATRIX, "bdmn") and
                slots[1] == (6, (65536, 0, 0, 65536, 10, 9), "AImain")
                for _, slots in frames), "unexpected hidden body geometry")
    require(WALK["rect"](get(32, 4), 2)[0] == (0, 1319, 0, 810), "unexpected body bounds")
    idle = get(39, IDLE)
    require(WALK["visual_slot"](frames[0][1]) == (IDLE, STAND_MATRIX, None)
            and u16(idle, 2) == 16, "unexpected idle registration or period")
    stand = []
    for frame, (_, slots) in enumerate(states(tags(idle, 4), 16), 1):
        shape, transform, _ = WALK["visual_slot"](slots)
        require(transform == WALK["IDENTITY"] and shape == 8 + ((frame - 1) // 4) * 2, "unexpected idle leaf")
        stand.append((frame, shape, STAND_MATRIX))
    walk = []
    for frame in range(10, 25):
        shape, transform, _ = WALK["visual_slot"](frames[frame-1][1])
        require(shape == min(29, 17 + ((frame - 10) // 2) * 2)
                and transform == WALK_MATRIX, "unexpected walk registration")
        walk.append((frame, shape, transform))
    clips = {shape: WALK["shape_pixels"](root, shape) for _, shape, _ in stand + walk}
    png, atlas_w, atlas_h, rects = WALK["build_atlas"](clips)
    layout, provenance = {}, {}
    for pose, cells in (("stand", stand), ("walk", walk)):
        layout[pose], provenance[pose] = [], []
        for frame, shape, matrix in cells:
            width, height, rgba, bitmap, offset = clips[shape]
            sx, sy, sw, sh = rects[shape]
            require(offset == (0, 0), "unexpected bitmap displacement")
            x, y = ((OUTER[i] + matrix[i]) / 20 for i in (4, 5))
            layout[pose].append(dict(frame=frame, sx=sx, sy=sy, sw=sw, sh=sh,
                                     x=x, y=y, width=width, height=height))
            provenance[pose].append(dict(frame=frame, shapeId=shape, bitmapId=bitmap,
                                         actorMatrix=matrix, bitmapOffsetTwips=offset, rgbaSha256=sha(rgba)))
    return png, {"asset": {"path": "stock-rukia-walk/rukia.png", "sha256": sha(png),
                            "width": atlas_w, "height": atlas_h}, "layout": layout,
                 "source": {"game": "BVN 3.3", "sha256": SOURCE_SHA, "outerFrame": 2,
                            "outerMatrix": OUTER, "actorId": ACTOR, "standingActorFrame": 1,
                            "standingClipId": IDLE, "standingInitialChildFrame": 2,
                            "walkLoopCallbackFrame": 25, "fps": 30, "facing": "right",
                            "footstepFrames": [14, 22], "frames": provenance}}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main", type=Path, help="Canonical original main SWF")
    parser.add_argument("output", type=Path, help="Private stock-rukia-walk directory")
    args = parser.parse_args()
    output = args.output.resolve()
    require(not output.is_relative_to(Path(__file__).resolve().parents[3]),
            "refusing to put original assets in the repository")
    png, manifest = export(get_source(args.main))
    output.mkdir(mode=0o700, parents=True, exist_ok=True)
    (output / "rukia.png").write_bytes(png)
    path = output / "manifest.json"
    path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf8")
    print(sha(path.read_bytes()))
