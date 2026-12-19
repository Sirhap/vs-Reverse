#!/usr/bin/env python3
"""Export genuine BVN 3.3 loading chrome to a private directory, without UI text or combat assets."""
import argparse
import json
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import xml.etree.ElementTree as ET
import zlib

from PIL import Image

_here = Path(__file__).resolve()
_sel = runpy.run_path(str(_here.with_name("export-stock-character-select.py")))
_root, _swf = _sel["_main"], _sel["_swf"]
require, digest = _sel["require"], _sel["sha"]
place, frames = _sel["placement"], _sel["frames"]
SOURCE = "969ea5e3d78d78e2e08abd6e9d1df8f89a20a7dde68922f0728509c7024ec4f9"
FFDEC = _sel["FFDEC_SHA"]
SCHEMA = "bvn33-stock-loading-chrome/v1"
LEAVES = {
    87: ("loading-bar-track", (764, 15), "c296e4bc87995b010fdfdd3e981d50a0b44d56041dc32a81214741ed5533a3fc"),
    89: ("loading-bar-fill", (760, 5), "4e082bd68b652c27e39936b956f98ba3380873491fce49a08d8b4e0c5ca83bab"),
}


def read_source(raw):
    if digest(raw) == _sel["MAIN_SHA"]:
        main = raw[8:]
        pieces = [p[6:] for k, p in _root["tags"](main, _root["root_tag_start"](main))
                  if k == 87 and len(p) > 6 and _root["u16"](p) == 229]
        require(len(pieces) == 1, "expected sole original loading binary #229")
        raw = pieces[0]
    require(raw[:4] == b"CWS\x0f" and digest(raw) == SOURCE, "unexpected loading source")
    return raw


def verify_source(raw):
    body = zlib.decompress(raw[8:])
    dimensions, offset = _swf["rect"](body, 0)
    require(dimensions == (0, 16000, 0, 12000) and _root["u16"](body[offset:]) == 30 * 256,
            "unexpected loading display geometry")
    items = _swf["load_timeline"](raw)
    bindings = _sel["symbol_class"](items)
    require([bindings[n] for n in ("loading_fight_mc", "loading_select_ui_mc", "loadingbar_mc")] == [104, 99, 98],
            "unexpected loading bindings")
    require(frames(items, 104)[1] == (None, {1: place(103), 7: place(99, name="sltui")}), "unexpected loading root")
    require(frames(items, 99)[1] == (None, {1: place(98, 340, 11102, "bar")}), "unexpected bar group")
    require(frames(items, 98)[1] == (None, {
        1: place(87), 2: place(90, 40, 100, "bar"), 4: place(96, 99, -429),
        7: place(97, 7082, 366, "txt"),
    }), "unexpected loading bar children")
    require(frames(items, 90)[1] == (None, {1: place(89)}), "unexpected dynamic fill leaf")
    require(frames(items, 96)[1] == (None, {1: place(92), 2: place(95, 140, 170)}), "unexpected loading decoration")
    require(frames(items, 103)[1] == (None, {
        1: (36, (114688, 0, 0, 114688, -6320, -4160), None, _sel["COLOR"]), 5: place(102)
    }), "unexpected loading background")
    require(frames(items, 36)[1] == (None, {
        1: place(4),
        2: (35, (81919, 0, 0, 81919, 0, 0), None, ((256, 256, 256, 256), (255, -150, -255, 0)))
    }), "unexpected background nesting")
    wave = frames(items, 35, tuple(range(1, 31)))
    for i, v in wave.items():
        require(v == (None, {1: place(6 + 2 * ((i - 1) // 2))}), f"unexpected background loop F{i}")
    spin = frames(items, 95, tuple(range(1, 31)))
    for i, (label, latest) in spin.items():
        ident, (x, y, z, w, dx, dy), name, col = latest[1]
        require((label, tuple(latest), ident, dx, dy, name, col) == (None, (1,), 94, 0, 0, None, _sel["COLOR"]) and
                x == w and -y == z, f"unexpected loading spinner F{i}")
    text = _swf["definition"](items, 37, 97)
    require(text.hex() == "610077fb0ff67fb00d80ed323200180100daf8ff010000000000002800003c7020616c69676e3d227269676874223e3c2f703e00",
            "unexpected initial loading text")
    return items


def ffdec_export(ffdec, swf, destination, layout, form, ids, java, select=None):
    cmd = [java, "-Djava.awt.headless=true", "-Xmx520m", "-jar", str(ffdec),
           "-selectid", ",".join(map(str, ids))]
    if select:
        cmd += ["-select", select]
    cmd += ["-format", f"{layout}:{form}", "-export", layout, str(destination), str(swf)]
    result = subprocess.run(cmd, capture_output=True, timeout=180, check=True)
    require(b"Export finished." in result.stdout, "loading source render was not completed")


def image_rgba(path):
    with Image.open(path) as image:
        return image.convert("RGBA")


def export(source, ffdec, destination, java="java"):
    destination = destination.resolve()
    require(not destination.is_relative_to(_here.parents[3]), "keep original loading media out of the checkout")
    require(not destination.exists(), "use a new private output directory")
    raw = read_source(source.read_bytes())
    verify_source(raw)
    require(digest(ffdec.read_bytes()) == FFDEC, "use the verified FFDec 26.6.0 jar")
    decoded = {}
    with tempfile.TemporaryDirectory(prefix="bvn-loading-chrome-") as temp:
        root = Path(temp)
        data = root / "fight.swf"
        data.write_bytes(raw)
        ffdec_export(ffdec, data, root / "shapes", "shape", "png", tuple(LEAVES), java)
        ffdec_export(ffdec, data, root / "sprites", "sprite", "png", (96, 103), java, "96:1,103:1")
        ffdec_export(ffdec, data, root / "vectors", "sprite", "svg", (96, 103), java, "96:1,103:1")
        for ident, (width, height, x, y) in {
            103: ("1400.0px", "1050.0px", 316.0, 208.0),
            96: ("87.9px", "19.7px", 2.85, 1.35),
        }.items():
            svg = ET.parse(root / "vectors" / f"DefineSprite_{ident}" / "1.svg").getroot()
            require((svg.get("width"), svg.get("height"), list(svg)[0].get("transform")) ==
                    (width, height, f"matrix(1.0, 0.0, 0.0, 1.0, {x}, {y})"), "loading clip anchor changed")
        for ident, (name, size, rgba) in LEAVES.items():
            image = image_rgba(root / "shapes" / f"{ident}.png")
            require(image.size == size and digest(image.tobytes()) == rgba, "loading bar pixel identity")
            decoded[name] = (ident, image)
        bg = image_rgba(root / "sprites" / "DefineSprite_103" / "1.png")
        decor = image_rgba(root / "sprites" / "DefineSprite_96" / "1.png")
        require(bg.size == (1400, 1050) and
                digest(bg.tobytes()) == "7b2360e3b99521106a2eb80a8cd84ba8613e2eeaa25d1d64beff90620c107842",
                "loading backdrop F1 pixel identity")
        require(decor.size == (88, 20) and
                digest(decor.tobytes()) == "a863a43368917894d7882506883f3ff44a11305bcb3a195259ae26cec7d15cd1",
                "loading decoration F1 pixel identity")
        decoded["loading-background"] = (103, bg.crop((316, 208, 1116, 808)))
        decoded["loading-decoration"] = (96, decor)
    destination.mkdir(mode=0o700)
    assets = {}
    for name, (symbol, image) in decoded.items():
        media = destination / (name + ".png")
        image.save(media, optimize=False, compress_level=9)
        assets[name] = {"symbolId": symbol, "path": media.name, "width": image.width, "height": image.height,
                        "sha256": digest(media.read_bytes()), "rgbaSha256": digest(image.tobytes())}
    layout = {
        "background": {"assetId": "loading-background", "x": 0, "y": 0, "frame": 1},
        "selectGroup": {"x": 0, "y": 0, "targetY": 80, "slideMs": 1000, "holdMs": 2000},
        "bar": {
            "track": {"assetId": "loading-bar-track", "x": 17, "y": 555.1},
            "fill": {"assetId": "loading-bar-fill", "x": 19, "y": 560.1, "initialScaleX": 1},
            "decoration": {"assetId": "loading-decoration", "x": 19.1, "y": 532.3, "frame": 1},
            "text": {"symbolId": 97, "x": 371.1, "y": 573.4, "bounds": [-2, -2, 408.6, 21.6],
                     "align": "right", "fontSize": 14, "color": "#daf8ff"},
        },
        "sourceLoops": {"fps": 30, "backgroundMovie": 35, "backgroundLength": 30, "spinnerMovie": 95,
                        "spinnerLength": 30, "includedFrames": [1]},
    }
    manifest = {"schema": SCHEMA, "view": {"width": 800, "height": 600}, "assets": assets,
                "layout": layout, "source": {"game": "BVN 3.3", "mainBinaryId": 229, "sha256": SOURCE,
                                              "rootSymbolId": 104, "ffdecJarSha256": FFDEC}}
    out = (json.dumps(manifest, indent=2) + "\n").encode()
    (destination / "manifest.json").write_bytes(out)
    return digest(out)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("source", type=Path)
    cli.add_argument("ffdec", type=Path)
    cli.add_argument("output", type=Path)
    cli.add_argument("--java", default="java")
    opts = cli.parse_args()
    print(export(opts.source, opts.ffdec, opts.output, opts.java))
