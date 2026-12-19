#!/usr/bin/env python3
"""Export seven canonical BVN 3.3 character-select components to a private directory.

The offline renderer handles original Flash vector and bitmap fills. This
tool never exports portrait files, font, menu BGM, FLAs or a Flash runtime.
"""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import runpy
import subprocess
import tempfile
import xml.etree.ElementTree as ET

from PIL import Image

_main = runpy.run_path(str(Path(__file__).with_name("export-round-opening-audio.py")))
_swf = runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
MAIN_SHA = _main["MAIN_SHA"]
SELECT_SHA = "ec01c4f354a074569c97590a21136b069db1ab67e82beba0498ba7639d275749"
FFDEC_SHA = "3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3"
BINARY_ID = 2210
SCHEMA = "bvn33-stock-character-select-chrome/v1"
VIEW = (800, 600)
NAMES = {"stg_select": 75, "slt_item_mc": 79, "ctmc": 81, "selected_item_p2_mc": 84,
         "selected_item_p1_mc": 87, "select_item_mc": 106}
# ID => filename stem, raw PNG size, SVG natural bounds and translation,
# pinned decoded RGBA from a separate render of the same source member.
ART = {
    72: ("background", (800, 600), ("800.0px", "599.95px"), ("0.0", "0.0"),
         "61dbba387fa5d299f71242103edae240dafb366f490cb25dffe1391bd4917ad3"),
    74: ("header", (465, 96), ("465.0px", "96.0px"), ("0.0", "0.0"),
         "10f8f026c4d62e5b9d205380785c834770561c8d2313f4a2e52c6de3d0bfb803"),
    78: ("tile-outline", (60, 60), ("60.0px", "60.0px"), ("4.5", "4.75"),
         "624339965969f252093b307c37db7fc6282333531faaf29756ee60e39a58e461"),
    102: ("cursor-p1", (95, 111), ("95.0px", "111.0px"), ("0.0", "0.0"),
          "95ea918b6c5c65229ae6289ebaabc727d2f4782f1880e3ec5aba2be76616f7ab"),
    104: ("cursor-p2", (101, 111), ("101.0px", "111.0px"), ("6.0", "0.0"),
          "d38f0248b8e622574d3b4079e8db97283959b1c44894973143711ce9e29b4838"),
    86: ("panel-p1", (253, 70), ("253.0px", "70.0px"), ("0.0", "0.0"),
         "e1f19688d4d07e30703958192b9df2de5a49d32ce1a4fcb5e7ce7cc4d39412b7"),
    83: ("panel-p2", (253, 70), ("253.0px", "70.0px"), ("0.0", "0.0"),
         "073504edc2ae740dcbca9ae8ea3c4e6ecd19199524c504969e671b78f857ed22"),
}
IDENTITY = _swf["IDENTITY"]
COLOR = _swf["COLOR_IDENTITY"]
RGB_CUE = [0, 67, 133, 200, 160, 120, 80, 40, 0]  # #106 F5–F13, alpha unchanged
MASK_POINTS_TWIPS = [(4868, 1210), (0, 1210), (0, 0), (4237, 0), (4868, 491), (4868, 1210)]


def sha(data):
    return sha256(data).hexdigest()


def require(ok, message):
    if not ok:
        raise ValueError(message)


def extract_source(data):
    if sha(data) == MAIN_SHA and data[:3] == b"FWS":
        body = data[8:]
        members = [p[6:] for k, p in _main["tags"](body, _main["root_tag_start"](body))
                   if k == 87 and len(p) > 6 and _main["u16"](p) == BINARY_ID]
        require(len(members) == 1, "expected sole #2210 stock select binary")
        data = members[0]
    require(sha(data) == SELECT_SHA and data[:4] == b"CWS\x0f", "unverified character-select source")
    return data


def symbol_class(items):
    found = {}
    for kind, body in items:
        if kind == 76:
            at = 2
            for _ in range(_swf["u16"](body)):
                ident = _swf["u16"](body, at)
                end = body.index(0, at + 2)
                found[body[at + 2:end].decode()] = ident
                at = end + 1
    return found


def frames(items, ident, frame_ids=(1,)):
    content = _swf["definition"](items, 39, ident)
    return _swf["tracked_frames"](_swf["tags"](content, 4), set(frame_ids))


def placement(symbol, x=0, y=0, name=None, reflect_x=False, color=COLOR):
    return symbol, (65536 if not reflect_x else -65536, 0, 0, 65536, x, y), name, color


def mask_polygon(shape):
    bounds, at = _swf["rect"](shape, 2)
    require(bounds == (0, 4868, 0, 1210), "unexpected masked portrait bounds")
    # #80 uses one solid RGB swatch (fully opaque mask), no lines.
    require(shape[at:at + 6] == bytes.fromhex("01000066cc00"), "unexpected mask fill")
    b = _swf["Bits"](shape, at + 6)
    fill, line = b.take(4), b.take(4)
    current_x = current_y = 0
    points = []
    while True:
        if not b.take(1):
            flags = b.take(5)
            if not flags:
                return points
            require(flags < 16, "unexpected mask style change")
            if flags & 1:
                n = b.take(5)
                current_x, current_y = b.take(n, True), b.take(n, True)
                points.append((current_x, current_y))
            if flags & 2:
                b.take(fill)
            if flags & 4:
                b.take(fill)
            if flags & 8:
                b.take(line)
        else:
            require(b.take(1) == 1, "unexpected curved mask edge")
            n = b.take(4) + 2
            if b.take(1):
                dx, dy = b.take(n, True), b.take(n, True)
            elif b.take(1):
                dx, dy = 0, b.take(n, True)
            else:
                dx, dy = b.take(n, True), 0
            current_x += dx
            current_y += dy
            points.append((current_x, current_y))


def verify_source(data):
    items = _swf["load_timeline"](data)
    observed = symbol_class(items)
    require(all(observed.get(name) == ident for name, ident in NAMES.items()), "source component linkage changed")
    require(frames(items, 75)[1] == (None, {1: placement(72, name="bg"), 3: placement(74, 3660, 259)}),
            "unexpected board order")
    require(frames(items, 72)[1] == (None, {1: (71, (81920, 0, 0, 109226, 0, 0), None,
                                                  ((256, 256, 256, 256), (-255, 0, 0, 0)))}),
            "unexpected original bitmap background treatment")
    require(frames(items, 79)[1] == (None, {1: placement(76, name="ct"), 3: placement(78)}),
            "unexpected face tile layer order")
    require(frames(items, 76)[1] == (None, {}), "dynamic portrait slot not empty")
    clip = _swf["definition"](items, 39, 81)
    require(list(_swf["tags"](clip, 4)) == [
        (26, bytes.fromhex("4601005000000400")), (26, bytes.fromhex("2602004c0000637400")), (1, b""), (0, b""),
    ], "unexpected #81 portrait mask depths/nested holder")
    require(mask_polygon(_swf["definition"](items, 2, 80)) == MASK_POINTS_TWIPS,
            "unexpected #80 mask polygon")
    require(frames(items, 87)[1] == (None, {1: placement(81, 95, 95, "ct"), 6: placement(86)}),
            "unexpected P1 portrait mirroring/position")
    require(frames(items, 84)[1] == (None, {1: placement(81, 4972, 95, "ct", True), 6: placement(83)}),
            "unexpected P2 portrait mirroring/position")
    require(frames(items, 105, (1, 2)) == {1: (None, {1: placement(102)}), 2: (None, {1: placement(104)})},
            "unexpected cursor seat artwork choice")
    for frame, (label, display) in frames(items, 106, tuple(range(1, 14))).items():
        add = RGB_CUE[frame - 5] if frame >= 5 else 0
        color = (COLOR[0], (add, add, add, 0))
        require(label == ("select" if frame == 5 else None) and display == {1: placement(105, -360, -520, "mc", color=color)},
                f"unexpected source cue at F{frame}")


def layout():
    polygon = [[x / 20, y / 20] for x, y in MASK_POINTS_TWIPS[:-1]]
    return {
        "baseOrder": [
            {"assetId": "background", "x": 0, "y": 0},
            {"assetId": "header", "x": 183, "y": 12.95},
        ],
        "tile": {"outline": {"assetId": "tile-outline", "x": -4.5, "y": -4.75},
                 "portrait": {"x": 0, "y": 0, "width": 50, "height": 50}},
        "seatOrder": [1, 2],
        "seats": {
            "1": {"cursor": {"assetId": "cursor-p1", "x": -18, "y": -26},
                  "group": {"x": 10, "y": 520, "panelAssetId": "panel-p1", "captionAlign": "right"},
                  "bigFace": {"x": 4.75, "y": 4.75, "scaleX": 1, "width": 245, "height": 62, "clipLocal": polygon}},
            "2": {"cursor": {"assetId": "cursor-p2", "x": -24, "y": -26},
                  "group": {"x": 535, "y": 520, "panelAssetId": "panel-p2", "captionAlign": "left"},
                  "bigFace": {"x": 248.6, "y": 4.75, "scaleX": -1, "width": 245, "height": 62, "clipLocal": polygon}},
        },
        "cursorConfirm": {"rootId": 106, "start": 5, "finish": 13, "fps": 30, "addRGB": RGB_CUE},
    }


def ffdec_run(ffdec, source, out, kind, form, ids, java):
    parts = [java, "-Djava.awt.headless=true", "-Xmx520m", "-jar", str(ffdec), "-selectid", ids]
    if kind == "sprite":
        parts += ["-select", "72:1"]
    parts += ["-format", f"{kind}:{form}", "-export", kind, str(out), str(source)]
    proc = subprocess.run(parts, timeout=140, check=True, capture_output=True)
    require(b"Export finished." in proc.stdout, "FFDec did not finish select art")


def validate_render(row, png, svg_path):
    _name, dimensions, natural, origin, rgba_sha = row
    xml = ET.parse(svg_path).getroot()
    require((xml.get("width"), xml.get("height")) == natural, "unexpected select asset SVG extent")
    gx, gy = origin
    require(len(xml) and list(xml)[0].get("transform") == f"matrix(1.0, 0.0, 0.0, 1.0, {gx}, {gy})",
            "unexpected select asset SVG registration")
    with Image.open(png) as img:
        rgba = img.convert("RGBA")
        require(rgba.size == dimensions and sha(rgba.tobytes()) == rgba_sha,
                "unexpected select asset RGBA")
        return rgba


def render(data, ffdec, java):
    verify_source(data)
    require(sha(ffdec.read_bytes()) == FFDEC_SHA, "use the verified FFDec 26.6.0 jar")
    images = {}
    with tempfile.TemporaryDirectory(prefix="bvn-stock-select-cache-") as temporary:
        folder = Path(temporary)
        source = folder / "select.swf"
        source.write_bytes(data)
        ids = ",".join(str(i) for i in ART if i != 72)
        for ext in ("png", "svg"):
            ffdec_run(ffdec, source, folder / "bg", "sprite", ext, "72", java)
            ffdec_run(ffdec, source, folder / "shape", "shape", ext, ids, java)
        sprites = list((folder / "bg").rglob("*.png"))
        require(len(sprites) == 1 and sprites[0].stem == "1", "expected #72's sole background frame")
        shapes = {int(p.stem): p for p in (folder / "shape").rglob("*.png")}
        require(set(shapes) == set(ART) - {72}, "expected only six exact shape exports")
        for ident, path in {**shapes, 72: sprites[0]}.items():
            images[ident] = validate_render(ART[ident], path, path.with_suffix(".svg"))
    return images


def export(source, ffdec, destination, java="java"):
    destination = destination.resolve()
    require(not destination.is_relative_to(Path(__file__).resolve().parents[3]),
            "put private art outside the source checkout")
    require(not destination.exists(), "use a new private output directory")
    images = render(extract_source(source.read_bytes()), ffdec, java)
    destination.mkdir(mode=0o700)
    assets = {}
    for ident, row in ART.items():
        name, (width, height), _natural, _origin, rgba_sha = row
        path = destination / f"{name}.png"
        images[ident].save(path, optimize=False, compress_level=9)
        assets[name] = {"symbolId": ident, "path": path.name, "width": width, "height": height,
                        "sha256": sha(path.read_bytes()), "rgbaSha256": rgba_sha}
    manifest = {"schema": SCHEMA, "view": {"width": VIEW[0], "height": VIEW[1]}, "assets": assets,
                "layout": layout(), "source": {"game": "BVN 3.3", "mainBinaryId": BINARY_ID,
                    "sha256": SELECT_SHA, "rootSymbolId": 75, "ffdecJarSha256": FFDEC_SHA}}
    (destination / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="verified main or exact #2210 select SWF")
    parser.add_argument("ffdec", type=Path, help="verified FFDec 26.6.0 jar")
    parser.add_argument("output", type=Path, help="new original-art directory outside the repository")
    parser.add_argument("--java", default="java")
    args = parser.parse_args()
    export(args.source, args.ffdec, args.output, args.java)
    print("Verified and exported seven private original Character Select components.")


if __name__ == "__main__":
    main()
