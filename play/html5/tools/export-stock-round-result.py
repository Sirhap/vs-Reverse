#!/usr/bin/env python3
"""Create private, exact source-derived TIME OVER, DRAW and WINNER RGBA atlas."""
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

_ref = runpy.run_path(str(Path(__file__).with_name("export-stock-round-opening.py")))
_j = _ref["_j"]
require, sha = _ref["require"], _ref["sha"]
UI_SHA, FFDEC_SHA = _ref["UI_SHA"], _ref["FFDEC_SHA"]
ROOT, WINNER = 194, 187
SEQUENCES = {"timeOver": range(220, 264), "draw": range(267, 310), "winner": range(1, 57)}
EMPTY = {"timeOver": {263}, "draw": {267, 309}, "winner": set()}
SVG_WIDTH_HEIGHT = {ROOT: ("661.85px", "465.3px"), WINNER: ("284.05px", "236.65px")}
PNG_WIDTH_HEIGHT = {ROOT: (662, 466), WINNER: (285, 237)}
FFDEC_TRANSLATE = {ROOT: (Decimal("3"), Decimal("100.9")), WINNER: (Decimal("30.05"), Decimal("12.7"))}
WINNER_SEATS = {"p1": {"x": 30, "y": 120}, "p2": {"x": 546, "y": 120}}


def verified(raw):
    require(sha(raw) == UI_SHA, "unrecognized canonical FightUI source hash")
    timeline = _j["load_timeline"](raw)
    clip = _j["definition"](timeline, 39, ROOT)
    want_parent = set(SEQUENCES["timeOver"]) | set(SEQUENCES["draw"]) | set(range(200, 211))
    states = _j["tracked_frames"](_j["tags"](clip, 4), want_parent)
    labels = {200: "winner", 210: "stop", 220: "timeover", 263: "stop", 267: "drawgame", 309: "stop"}
    transparent = EMPTY["timeOver"] | EMPTY["draw"]
    for frame, (label, display) in states.items():
        require(label == labels.get(frame), "unexpected result root label")
        require(bool(display) == (frame not in transparent), "unexpected result root blank")
        if frame in range(200, 211):
            require(display == {1: (WINNER, (65536, 0, 0, 65536, 541, 1784),
                                    "winnermc", _j["COLOR_IDENTITY"])},
                    "unexpected winner parent layout")
        else:
            require(not display or {slot[0] for slot in display.values()} == {189 if frame < 267 else 192},
                    "unexpected time/draw result graphic")
    winner = _j["definition"](timeline, 39, WINNER)
    for frame, (label, display) in _j["tracked_frames"](
        _j["tags"](winner, 4), set(SEQUENCES["winner"]),
    ).items():
        require(label == ("perfect" if frame == 30 else None), "unexpected winner perfect boundary")
        expected = {184} if frame < 33 else {184, 186}
        require({slot[0] for slot in display.values()} == expected,
                "unexpected WINNER/PERFECT art placement")


def verify_svg(path, symbol):
    svg = ET.parse(path).getroot()
    require((svg.get("width"), svg.get("height")) == SVG_WIDTH_HEIGHT[symbol],
            "unexpected original FFDec result canvas bounds")
    top = next(iter(svg))
    sx, sy = FFDEC_TRANSLATE[symbol]
    tf = top.get("transform")
    require(tf is not None and tf.startswith("matrix(") and tf.endswith(")"), "missing result origin transform")
    params = tuple(map(Decimal, tf[7:-1].split(",")))
    require(params == (1, 0, 0, 1, sx, sy), "unexpected FFDec result origin")


def render_symbol(ffdec, swf, symbol, selection, out, kind):
    proc = subprocess.run([
        "java", "-Djava.awt.headless=true", "-Xmx550m", "-jar", str(ffdec),
        "-selectid", str(symbol), "-select", f"{symbol}:{selection}", "-format", f"sprite:{kind}",
        "-export", "sprite", str(out), str(swf),
    ], timeout=120, check=True, capture_output=True)
    require(b"Export finished." in proc.stdout, "offline renderer did not complete")
    return {int(p.stem): p for p in out.rglob(f"*.{kind}") if p.stem.isdecimal()}


def assemble(rasters):
    width_cap = 2048
    tiles, coords = {}, {}
    x = y = 1
    shelf_height = 0
    for name, frames in SEQUENCES.items():
        require(set(rasters[name]) == set(frames), "result raster selectors incomplete")
        symbol = WINNER if name == "winner" else ROOT
        for frame in frames:
            png = rasters[name][frame].convert("RGBA")
            require(png.size == PNG_WIDTH_HEIGHT[symbol], "unexpected original result raster dimensions")
            alpha = png.getchannel("A").getbbox()
            require(bool(alpha) == (frame not in EMPTY[name]), "unexpected result alpha blank")
            if alpha is None:
                tiles[(name, frame)] = None
                continue
            crop = png.crop(alpha)
            identity = (crop.width, crop.height, crop.tobytes())
            tiles[(name, frame)] = (crop, identity, alpha)
            if identity in coords:
                continue
            if x + crop.width >= width_cap:
                x, y, shelf_height = 1, y + shelf_height + 1, 0
            coords[identity] = (x, y, crop.width, crop.height)
            x += crop.width + 1
            shelf_height = max(shelf_height, crop.height)
    width = max(x + w for x, _, w, _ in coords.values()) + 1
    height = y + shelf_height + 1
    require(height <= 4096, "result atlas exceeds safe texture dimensions")
    atlas = Image.new("RGBA", (width, height))
    layout = {name: [] for name in SEQUENCES}
    placed = set()
    for (name, frame), entry in tiles.items():
        if entry is None:
            layout[name].append({"frame": frame, "blank": True})
            continue
        crop, identity, alpha = entry
        sx, sy, sw, sh = coords[identity]
        if identity not in placed:
            atlas.paste(crop, (sx, sy))
            placed.add(identity)
        off_x, off_y = FFDEC_TRANSLATE[WINNER if name == "winner" else ROOT]
        layout[name].append({
            "frame": frame, "sx": sx, "sy": sy, "sw": sw, "sh": sh,
            "x": float(Decimal(alpha[0]) - off_x), "y": float(Decimal(alpha[1]) - off_y),
            "width": sw, "height": sh,
        })
    return atlas, layout, len(coords)


def export(raw, ffdec):
    verified(raw)
    require(sha(ffdec.read_bytes()) == FFDEC_SHA, "expected verified FFDec 26.6.0 jar")
    with tempfile.TemporaryDirectory(prefix="bvn-result-") as temp:
        dst = Path(temp)
        swf = dst / "fight-ui.swf"
        swf.write_bytes(raw)
        specs = ((ROOT, "220-263,267-309", "220,243,263,267,288,309"),
                 (WINNER, "1-56", "1,11,29,33,43,56"))

        def build(spec):
            symbol, png_sel, svg_sel = spec
            pngs = render_symbol(ffdec, swf, symbol, png_sel, dst / f"png-{symbol}", "png")
            svgs = render_symbol(ffdec, swf, symbol, svg_sel, dst / f"svg-{symbol}", "svg")
            require(set(svgs) == {int(v) for v in svg_sel.split(",")}, "missing original result origin probe")
            for svg in svgs.values():
                verify_svg(svg, symbol)
            images = {}
            for frame, path in sorted(pngs.items()):
                with Image.open(path) as image:
                    images[frame] = image.copy()
            return images

        with ThreadPoolExecutor(max_workers=2) as pool:
            parent, winner = pool.map(build, specs)
        expected = set(SEQUENCES["timeOver"]) | set(SEQUENCES["draw"])
        require(set(parent) == expected, "unexpected selected result root")
        rasters = {"timeOver": {f: parent[f] for f in SEQUENCES["timeOver"]},
                   "draw": {f: parent[f] for f in SEQUENCES["draw"]},
                   "winner": winner}
        return assemble(rasters)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("fight_ui", type=Path, help="verified FightUI SWF from main BinaryData #226")
    parser.add_argument("ffdec", type=Path, help="verified, private FFDec 26.6.0 jar")
    parser.add_argument("output", type=Path, help="new private directory outside the source checkout")
    args = parser.parse_args()
    output = args.output.resolve()
    require(not output.is_relative_to(Path(__file__).resolve().parents[3]),
            "refusing to put original assets in the repository")
    atlas, layout, count = export(args.fight_ui.read_bytes(), args.ffdec.resolve())
    output.mkdir(mode=0o700, parents=True)
    (output / "round-result").mkdir()
    asset = output / "round-result" / "round-result.png"
    atlas.save(asset, optimize=False, compress_level=9)
    descriptor = {
        "asset": {"path": "round-result/round-result.png", "sha256": sha(asset.read_bytes()),
                  "width": atlas.width, "height": atlas.height},
        "layout": layout,
        "source": {
            "game": "BVN 3.3", "sha256": UI_SHA, "mainBinaryId": 226, "actorId": ROOT,
            "winnerId": WINNER, "fps": 30, "winnerFps": 60, "winnerSeats": WINNER_SEATS,
            "winnerRootStart": 200, "winnerRootStop": 210, "winnerNormalStop": 29,
            "winnerPerfectStop": 56, "perfectFirstVisibleFrame": 33,
            "resultRootY": 0, "uniqueVisibleCels": count, "ffdecJarSha256": FFDEC_SHA,
        },
    }
    (output / "stock-round-result.json").write_text(json.dumps(descriptor, indent=2) + "\n")


if __name__ == "__main__":
    main()
