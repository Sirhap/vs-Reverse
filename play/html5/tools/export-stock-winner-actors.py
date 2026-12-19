#!/usr/bin/env python3
"""Export first-form BVN 3.3 actor victory poses and held nested animations offline."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from decimal import Decimal
import json
from pathlib import Path
import runpy
import subprocess
import tempfile
import xml.etree.ElementTree as ET

from PIL import Image

_opening = runpy.run_path(str(Path(__file__).with_name("export-stock-round-opening.py")))
_j = _opening["_j"]
SOURCE = _j["SOURCE"]
require, sha = _j["require"], _j["sha"]
FFDEC_SHA = _opening["FFDEC_SHA"]
MATRIX_ID = _j["IDENTITY"]
COLOR_ID = _j["COLOR_IDENTITY"]
CONFIG = {
    "ichigo": {
        "entry": 941, "hold": 963, "loop": 576, "tail": tuple(range(553, 576, 2)), "marker": 17,
        "outer": (65536, 0, 0, 65536, 20, -479), "inner": (65536, 0, 0, 65536, -1420, -1485),
        "voiceBytes": bytes.fromhex("170200"), "voiceId": 535, "outPoint": None,
        "static": (530, 532, 534, 537, 539, 541, 543, 545, 547, 549, 551),
    },
    "naruto": {
        "entry": 1198, "hold": 1220, "loop": 696, "tail": (683, 685), "marker": 10,
        "outer": (65536, 0, 0, 65582, -13, -478), "inner": (65536, 0, 0, 65536, -403, -614),
        "voiceBytes": bytes.fromhex("a70202d7b10100"), "voiceId": 679, "outPoint": 111063,
        "static": (674, 676, 678, 681, 683, 685, 687, 689, 691, 693, 695),
    },
}


def verified(fighter, raw):
    digest, actor_id, *_ = SOURCE[fighter]
    facts = CONFIG[fighter]
    require(sha(raw) == digest, f"unrecognized canonical {fighter} source hash")
    root = _j["load_timeline"](raw)
    outer, inner = facts["outer"], facts["inner"]
    require(_j["frame_states"](root, 2)[1][1] == {1: (actor_id, outer, "mc")},
            "unexpected original actor F2 transform")
    actor = _j["definition"](root, 39, actor_id)
    records = tuple(_j["tags"](actor, 4))
    entry, hold = facts["entry"], facts["hold"]
    wanted = set(range(entry, hold + 1))
    expected = dict(enumerate((sid for sid in facts["static"] for _ in range(2)), entry))
    expected[hold] = facts["loop"]
    require(set(expected) == wanted, "internal victory profile is incomplete")
    states = _j["tracked_frames"](records, wanted)
    for frame, (label, slots) in states.items():
        require(label == ("胜利" if frame == entry else None), "unexpected winner actor frame label")
        visual = (expected[frame], inner, None, COLOR_ID)
        require(slots[23] == visual and set(slots) == {1, 23} and slots[1][0] == facts["marker"]
                and slots[1][2] == "AImain", "unexpected victory layer, geometry or color")
    timeline_frame = 1
    sounds = []
    for tag, data in records:
        if tag == 1:
            timeline_frame += 1
            if timeline_frame > hold:
                break
        elif tag == 15 and timeline_frame in wanted:
            sounds.append((timeline_frame, data))
    require(sounds == [(entry + 5, facts["voiceBytes"])], "unexpected original actor victory StartSound")
    tail = _j["definition"](root, 39, facts["loop"])
    child_ids = tuple(sid for sid in facts["tail"] for _ in range(2))
    require(_j["u16"](tail, 2) == len(child_ids), "unexpected stopped root's nested loop duration")
    nested = _j["tracked_frames"](_j["tags"](tail, 4), set(range(1, len(child_ids) + 1)))
    for f, (label, slots) in nested.items():
        require(label is None and slots == {1: (child_ids[f - 1], MATRIX_ID, None, COLOR_ID)},
                "unexpected source stop-hold nested asset transform or playback")
    selector = [(frame, 0, expected[frame]) for frame in range(entry, hold)]
    selector += [(hold, child, sid) for child, sid in enumerate(child_ids, 1)]
    bounds = {sid: _j["rect"](_j["definition"](root, 2, sid), 2)[0]
              for sid in dict.fromkeys(sid for _, _, sid in selector)}
    require(all(all(v % 20 == 0 for v in box) for box in bounds.values()), "unexpected fractional leaf bounds")
    return selector, bounds


def checked_svg(path, bounds):
    svg = ET.parse(path).getroot()
    x1, x2, y1, y2 = (Decimal(v) / 20 for v in bounds)
    require(tuple(Decimal(svg.get(k).removesuffix("px")) for k in ("width", "height"))
            == (x2 - x1, y2 - y1), "unexpected leaf SVG shape bounds")
    group = next(iter(svg))
    t = group.get("transform")
    require(t.startswith("matrix(") and t.endswith(")")
            and tuple(map(Decimal, t[7:-1].split(","))) == (1, 0, 0, 1, -x1, -y1),
            "unexpected leaf SVG raster origin")


def render_shapes(ffdec, swf, bounds, folder, kind):
    ids = ",".join(map(str, bounds))
    process = subprocess.run([
        "java", "-Djava.awt.headless=true", "-Xmx550m", "-jar", str(ffdec),
        "-selectid", ids, "-format", f"shape:{kind}", "-export", "shape", str(folder), str(swf),
    ], check=True, capture_output=True, timeout=120)
    require(b"Export finished." in process.stdout, "original leaf shape renderer did not finish")
    files = {int(path.stem): path for path in folder.rglob(f"*.{kind}") if path.stem.isdecimal()}
    require(set(files) == set(bounds), "unexpected selected leaf shapes")
    return files


def export(fighter, raw, ffdec):
    selector, bounds = verified(fighter, raw)
    require(sha(ffdec.read_bytes()) == FFDEC_SHA, "expected verified FFDec 26.6.0 jar")
    atlas_clips = {}
    with tempfile.TemporaryDirectory(prefix="bvn-winner-actor-") as folder:
        root = Path(folder)
        swf = root / f"{fighter}.swf"
        swf.write_bytes(raw)
        pngs = render_shapes(ffdec, swf, bounds, root / "png", "png")
        svgs = render_shapes(ffdec, swf, bounds, root / "svg", "svg")
        for sid, rect in bounds.items():
            x1, x2, y1, y2 = rect
            checked_svg(svgs[sid], rect)
            with Image.open(pngs[sid]) as raster:
                width, height = raster.size
                require((width, height) == ((x2 - x1) // 20, (y2 - y1) // 20), "wrong verified leaf raster dimensions")
                rgba = raster.convert("RGBA")
                require(rgba.getchannel("A").getbbox(), "unexpected blank original actor winner frame")
                # Do not crop a rectangular bitmap for #551: the source repeating-fill
                # shape has complex clipped geometry, faithfully rendered by JPEXS.
                atlas_clips[sid] = width, height, rgba.tobytes(), None, (x1, y1)

    png, aw, ah, coords = _j["build_atlas"](atlas_clips)
    facts = CONFIG[fighter]
    outer, inner = facts["outer"], facts["inner"]
    scale_y = outer[3] / 65536
    cells, proof = [], []
    for frame, child, shape_id in selector:
        sx, sy, sw, sh = coords[shape_id]
        _, _, rgba, _, (tx, ty) = atlas_clips[shape_id]
        cells.append({
            "frame": frame, "child": child, "sx": sx, "sy": sy, "sw": sw, "sh": sh,
            "x": (outer[4] + inner[4] + tx) / 20,
            "y": (outer[5] + (inner[5] + ty) * scale_y) / 20,
            "width": sw, "height": sh * scale_y,
        })
        proof.append({"frame": frame, "child": child, "shapeId": shape_id, "leafBoundsTwips": bounds[shape_id],
                      "rgbaSha256": sha(rgba)})
    digest, actor_id, *_ = SOURCE[fighter]
    return png, {
        "asset": {"path": f"winner-actors/{fighter}.png", "width": aw, "height": ah, "sha256": sha(png)},
        "layout": {"victory": cells},
        "source": {
            "game": "BVN 3.3", "sha256": digest, "actorId": actor_id, "outerFrame": 2,
            "outerMatrix": outer, "actorMatrix": inner, "fps": 30, "facing": "right", "label": "胜利",
            "entryFrame": facts["entry"], "holdFrame": facts["hold"], "holdChildId": facts["loop"],
            "holdChildCount": len(facts["tail"]) * 2, "holdInitialChild": 2,
            "voiceFrame": facts["entry"] + 5, "voiceSymbol": facts["voiceId"], "voiceOutPoint": facts["outPoint"],
            "ffdecJarSha256": FFDEC_SHA, "frames": {"victory": proof},
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("originals", type=Path, help="verified stock Ichigo and Naruto SWF directory")
    parser.add_argument("ffdec", type=Path, help="verified, private FFDec 26.6.0 jar")
    parser.add_argument("output", type=Path, help="new private directory outside the source checkout")
    args = parser.parse_args()
    output = args.output.resolve()
    require(not output.is_relative_to(Path(__file__).resolve().parents[3]),
            "refusing to put original assets in the repository")
    fighters = tuple(CONFIG)
    refs = {f: (args.originals / f"{f}.swf").read_bytes() for f in fighters}
    ffdec = args.ffdec.resolve()
    with ThreadPoolExecutor(max_workers=2) as pool:
        bundles = dict(zip(fighters, pool.map(lambda f: export(f, refs[f], ffdec), fighters), strict=True))
    output.mkdir(mode=0o700, parents=True)
    (output / "winner-actors").mkdir()
    for f, (png, descriptor) in bundles.items():
        (output / descriptor["asset"]["path"]).write_bytes(png)
    (output / "stock-winner-actors.json").write_text(
        json.dumps({f: descriptor for f, (_, descriptor) in bundles.items()}, ensure_ascii=False, indent=2) + "\n",
    )


if __name__ == "__main__":
    main()
