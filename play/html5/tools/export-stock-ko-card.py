#!/usr/bin/env python3
"""Export only original normal KO card #194 F145–190, to a private atlas."""
import argparse
from decimal import Decimal
from pathlib import Path
import json
import runpy
import tempfile

from PIL import Image

_result = runpy.run_path(str(Path(__file__).with_name("export-stock-round-result.py")))
_j = _result["_j"]
require, sha = _result["require"], _result["sha"]
UI_SHA, FFDEC_SHA = _result["UI_SHA"], _result["FFDEC_SHA"]
render_symbol, verify_svg = _result["render_symbol"], _result["verify_svg"]
ROOT = 194
FRAMES = tuple(range(145, 191))
BLANK = frozenset((184, 186, 188, 189, 190))
PNG_SIZE = _result["PNG_WIDTH_HEIGHT"][ROOT]
OFFSET = _result["FFDEC_TRANSLATE"][ROOT]
SVG_PROBES = (145, 148, 149, 154, 158, 183, 184, 185, 186, 187, 188, 189, 190)

K_ENTERS = (
    (15320, 6250, 3602), (32058, 5963, 3209), (48798, 5678, 2815), (65536, 5392, 2422),
)
O_ENTERS = (
    (13273, 8649, 3602), (30694, 8356, 3182), (48115, 8064, 2763), (65536, 7772, 2342),
)
GEOMETRY = {178: (0, 2240, 0, 3080), 180: (0, 1240, 0, 1280), 182: (0, 2200, 0, 3160)}


def authored_layers(frame):
    if frame in BLANK:
        return {}

    def place(sprite, scale, x, y):
        return sprite, (scale, 0, 0, scale, x, y), None, _j["COLOR_IDENTITY"]

    layers = {4: place(178, *K_ENTERS[min(3, frame - 145)])}
    if frame >= 149:
        layers[3] = place(180, 65536, 7092, 4222)
    if frame >= 154:
        layers[2] = place(182, *O_ENTERS[min(3, frame - 154)])
    if frame >= 158:
        layers[1] = place(180, 65536, 9392, 4222)
    return layers


def verified(raw):
    require(sha(raw) == UI_SHA, "unrecognized canonical FightUI source hash")
    root = _j["load_timeline"](raw)
    game_hud = _j["definition"](root, 39, 195)
    hud = _j["tracked_frames"](_j["tags"](game_hud, 4), {1})[1][1]
    require(hud[150] == (ROOT, _j["IDENTITY"], "startKOmc", _j["COLOR_IDENTITY"]), "unexpected FightUI card parent")
    clip = _j["definition"](root, 39, ROOT)
    records = tuple(_j["tags"](clip, 4))
    for frame, (label, display) in _j["tracked_frames"](records, set(FRAMES)).items():
        require(label == {145: "ko", 190: "stop"}.get(frame), "unexpected KO card label")
        require(display == authored_layers(frame), "unrecognized source KO placement/color/depth")
    for symbol, bounds in GEOMETRY.items():
        shape = _j["definition"](root, 2, symbol)
        require(_j["rect"](shape, 2)[0] == bounds, "unexpected KO letter footprint")
    frame = 1
    for kind, _ in records:
        require(frame not in FRAMES or kind not in (15, 89), "unexpected card-owned sound")
        if kind == 1:
            frame += 1


def assemble(frames):
    require(set(frames) == set(FRAMES), "KO render did not return the full source interval")
    tiles, by_frame = {}, {}
    shelf_x = shelf_y = 1
    shelf_h = 0
    max_width = 2048
    for frame in FRAMES:
        rgba = frames[frame].convert("RGBA")
        require(rgba.size == PNG_SIZE, "unexpected original KO frame canvas extent")
        alpha_bbox = rgba.getchannel("A").getbbox()
        require(bool(alpha_bbox) == (frame not in BLANK), "incorrect source blank")
        if alpha_bbox is None:
            by_frame[frame] = None
            continue
        crop = rgba.crop(alpha_bbox)
        key = (crop.width, crop.height, crop.tobytes())
        if key not in tiles:
            if shelf_x + crop.width >= max_width:
                shelf_x, shelf_y, shelf_h = 1, shelf_y + shelf_h + 1, 0
            tiles[key] = (crop, (shelf_x, shelf_y))
            shelf_x += crop.width + 1
            shelf_h = max(shelf_h, crop.height)
        by_frame[frame] = key, alpha_bbox
    require(len(tiles) == 10, "unexpected distinct KO card paint states")
    width = max(x + c.width for c, (x, _) in tiles.values()) + 1
    height = shelf_y + shelf_h + 1
    require(width <= max_width and height <= 4096, "KO atlas exceeds texture limits")
    atlas = Image.new("RGBA", (width, height))
    for crop, (x, y) in tiles.values():
        atlas.paste(crop, (x, y))
    layout = []
    for frame, entry in by_frame.items():
        if entry is None:
            layout.append({"frame": frame, "blank": True})
            continue
        key, (left, top, _, _) = entry
        crop, (x, y) = tiles[key]
        layout.append({
            "frame": frame, "sx": x, "sy": y, "sw": crop.width, "sh": crop.height,
            "x": float(Decimal(left) - OFFSET[0]), "y": float(Decimal(top) - OFFSET[1]),
            "width": crop.width, "height": crop.height,
        })
    return atlas, layout


def export(raw, ffdec):
    verified(raw)
    require(sha(ffdec.read_bytes()) == FFDEC_SHA, "expected verified FFDec 26.6.0 jar")
    with tempfile.TemporaryDirectory(prefix="bvn-ko-card-") as temp:
        dst = Path(temp)
        original = dst / "fight-ui.swf"
        original.write_bytes(raw)
        pngs = render_symbol(ffdec, original, ROOT, "145-190", dst / "png", "png")
        svg_selection = ",".join(str(frame) for frame in SVG_PROBES)
        svgs = render_symbol(ffdec, original, ROOT, svg_selection, dst / "svg", "svg")
        require(set(svgs) == set(SVG_PROBES), "missing independent SVG origin probes")
        for svg in svgs.values():
            verify_svg(svg, ROOT)
        frames = {}
        for frame, path in pngs.items():
            with Image.open(path) as image:
                frames[frame] = image.copy()
        return assemble(frames)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("fight_ui", type=Path, help="verified original FightUI SWF #226")
    parser.add_argument("ffdec", type=Path, help="verified FFDec 26.6.0 jar")
    parser.add_argument("output", type=Path, help="new private output directory outside the checkout")
    args = parser.parse_args()
    output = args.output.resolve()
    require(not output.is_relative_to(Path(__file__).resolve().parents[3]), "refusing to put original assets in the repository")
    require(not output.exists(), "output directory already exists")
    atlas, layout = export(args.fight_ui.read_bytes(), args.ffdec.resolve())
    output.mkdir(mode=0o700, parents=True)
    (output / "round-ko").mkdir(mode=0o700)
    asset = output / "round-ko" / "normal-ko.png"
    atlas.save(asset, optimize=False, compress_level=9)
    descriptor = {
        "asset": {"path": "round-ko/normal-ko.png", "sha256": sha(asset.read_bytes()),
                  "width": atlas.width, "height": atlas.height},
        "layout": {"ko": layout},
        "source": {
            "game": "BVN 3.3", "sha256": UI_SHA, "mainBinaryId": 226, "rootSymbol": ROOT,
            "ffdecJarSha256": FFDEC_SHA, "fps": 30, "resultRootY": 0, "firstFrame": 145,
            "uniqueVisibleCels": 10, "blankFrames": sorted(BLANK), "cardTimelineSounds": [],
            # A blank is never interpreted as completion. Only the source F190
            # frame script dispatches COMPLETE to FightUI.koBack.
            "completion": {"frame": 190, "label": "stop", "event": "complete"},
        },
    }
    (output / "stock-round-ko.json").write_text(json.dumps(descriptor, indent=2) + "\n")


if __name__ == "__main__":
    main()
