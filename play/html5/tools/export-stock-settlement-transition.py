#!/usr/bin/env python3
"""Export only the source BVN 3.3 settlement overlay to a new private atlas directory.

FFDec 26.6.0 is a pinned offline build dependency. Neither the browser nor
the private output directory contains a SWF or exec code.
"""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import xml.etree.ElementTree as ET

from PIL import Image


_sw = runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
_main = runpy.run_path(str(Path(__file__).with_name("export-round-opening-audio.py")))
MAIN_SHA = _main["MAIN_SHA"]
COMMON_UI_SHA = "c1f865c30b219b4b9687df32e7933fd1facf0bb8f6565101ba1ee550c260faf7"
FFDEC_SHA = "3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3"
EMBEDDED_BINARY, TRANSITION_ID, MOVING_SHAPE, HOLD_SHAPE = 225, 5, 2, 4
SCHEMA = "bvn33-stock-settlement-transition/v1"
VIEW = (800, 600)
RAW_VIEW = (7434, 600)
SOURCE_ORIGIN = (3380, 0)
STAGE_CROP = (3380, 0, 4180, 600)
INCOMING, OUTGOING = tuple(range(10, 27)), tuple(range(45, 62))
LABELS = {10: "fadin", 26: "stop", 45: "fadout", 61: "stop"}
MOVING_TWIPS = {
    **dict(zip(INCOMING[:-1], (-67600, -64987, -62373, -59760, -57147, -54534, -51920, -49307,
                               -46693, -44080, -41466, -38853, -36240, -33627, -31013, -28400))),
    **dict(zip(OUTGOING[:-1], (-25200, -22747, -20293, -17840, -15387, -12934, -10480, -8027,
                               -5573, -3120, -666, 1787, 4240, 6693, 9147, 11600))),
}
# Pre-exported edition-pinned viewport sentinels include the gradient's
# near-transparent first frame, its mid-slides, the real black hold, and blank.
SURFACE_PINS = {
    10: "72f205534775dbeab33a9065ed056f71f1ee4d292fb2660253fbb52ba542f12e",
    18: "17b46020f2446fa39e733ef8dcf6130d8d6894da28aea7c0bd42d6ee818cf211",
    26: "a7aff0f8e3f44663c369e1e75a981b90b66949586d71035771921871d67e334e",
    45: "dbd87e94f77a21c10c0a9a6c8aa06b05655726c66ef956722eecfcc703b885ec",
    53: "df6be8452e2db94284821399b3a6f8280c8a13d798ac27e7624b1adc7249ff8d",
    61: "124617c1f65e92d3bc895fbd869e4bb16a30754b198f59e6e973949b9aaa1b01",
}


def sha(data):
    return sha256(data).hexdigest()


def require(ok, message):
    if not ok:
        raise ValueError(message)


def extract_source(data):
    if sha(data) == MAIN_SHA and data[:3] == b"FWS":
        body = data[8:]
        matches = [p[6:] for k, p in _main["tags"](body, _main["root_tag_start"](body))
                   if k == 87 and len(p) > 6 and _main["u16"](p) == EMBEDDED_BINARY]
        require(len(matches) == 1, "expected exactly one original main binary #225")
        data = matches[0]
    require(sha(data) == COMMON_UI_SHA and data[:4] == b"CWS\x0f", "unverified original common_ui.swf")
    return data


def verify_reference(data):
    items = _sw["load_timeline"](data)
    names = []
    for kind, payload in items:
        if kind != 76:
            continue
        at = 2
        for _ in range(_sw["u16"](payload)):
            ident = _sw["u16"](payload, at)
            end = payload.index(0, at + 2)
            if payload[at + 2:end] == b"trans_mc":
                names.append(ident)
            at = end + 1
    require(names == [TRANSITION_ID], "unexpected trans_mc linkage")
    for ident, width in [(MOVING_SHAPE, 69480), (HOLD_SHAPE, 16000)]:
        shape = _sw["definition"](items, 2, ident)
        require(_sw["rect"](shape, 2)[0] == (0, width, 0, 12000), "unexpected overlay shape bounds")
    clip = _sw["definition"](items, 39, TRANSITION_ID)
    require(_sw["u16"](clip, 2) == 70, "unexpected trans_mc root extent")
    tags = list(_sw["tags"](clip, 4))
    require(not any(kind == 15 for kind, _ in tags), "unexpected trans_mc sound cue")
    rows = _sw["tracked_frames"](tags, set(INCOMING + OUTGOING))
    for frame, (label, display) in rows.items():
        require(label == LABELS.get(frame), f"unexpected trans_mc label at F{frame}")
        if frame == 61:
            require(not display, "outgoing stop is not blank")
        else:
            ident = HOLD_SHAPE if frame == 26 else MOVING_SHAPE
            placement = (65536, 0, 0, 65536, MOVING_TWIPS.get(frame, 0), 0)
            require(display == {1: (ident, placement, None, _sw["COLOR_IDENTITY"])},
                    f"unexpected original trans_mc placement at F{frame}")


def selected_export(ffdec, source, output, kind, selection, java):
    call = subprocess.run(
        [java, "-Djava.awt.headless=true", "-Xmx600m", "-jar", str(ffdec), "-selectid", str(TRANSITION_ID),
         "-select", f"{TRANSITION_ID}:{selection}", "-format", f"sprite:{kind}",
         "-export", "sprite", str(output), str(source)],
        capture_output=True, check=True, timeout=180,
    )
    require(b"Export finished." in call.stdout, "offline export did not finish")
    return {int(p.stem): p for p in output.rglob(f"*.{kind}") if p.stem.isdecimal()}


def verify_registration(paths):
    require(set(paths) == set(LABELS), "wrong SVG registration sentinel set")
    for path in paths.values():
        node = ET.parse(path).getroot()
        require((node.get("width"), node.get("height")) == ("7434.0px", "600.0px"),
                "unexpected original transition union extent")
        require(len(node) and list(node)[0].get("transform") == "matrix(1.0, 0.0, 0.0, 1.0, 3380.0, 0.0)",
                "unexpected original logical viewport registration")


def crop_reference(image):
    require(image.size == RAW_VIEW, "unregistered original sprite export")
    return image.convert("RGBA").crop(STAGE_CROP)


def pack_stage_frames(images, frames):
    """Pack already-clipped original views, preserving registration and exact RGBA."""
    require(set(images) == set(frames), "incorrect frame set")
    blank_count = 0
    rows = []
    tiles = []
    x = y = 1
    shelf = 0
    width = 1
    for frame in frames:
        image = images[frame]
        require(image.mode == "RGBA" and image.size == VIEW, "incorrect logical viewport")
        bounds = image.getchannel("A").getbbox()
        frame_sha = sha(image.tobytes())
        if bounds is None:
            require(frame == 61, f"unexpected stage blank at F{frame}")
            blank_count += 1
            rows.append({"frame": frame, "blank": True, "rgbaSha256": frame_sha})
            continue
        require(frame != 61, "F61 must remain blank")
        crop = image.crop(bounds)
        if x + crop.width + 1 > 4096:
            x, y, shelf = 1, y + shelf + 1, 0
        tiles.append(((x, y), crop))
        rows.append({"frame": frame, "x": bounds[0], "y": bounds[1], "width": crop.width, "height": crop.height,
                     "sx": x, "sy": y, "sw": crop.width, "sh": crop.height, "rgbaSha256": frame_sha})
        width = max(width, x + crop.width + 1)
        x += crop.width + 1
        shelf = max(shelf, crop.height)
    require(blank_count == int(61 in frames), "incorrect blank count")
    height = y + shelf + 1
    require(width <= 4096 and height <= 4096, "transition atlas outside texture budget")
    atlas = Image.new("RGBA", (width, height))
    for xy, patch in tiles:
        atlas.paste(patch, xy)
    return atlas, rows


def reproduce_source_views(data, ffdec, java):
    verify_reference(data)
    require(sha(ffdec.read_bytes()) == FFDEC_SHA, "FFDec must be the verified 26.6.0 jar")
    with tempfile.TemporaryDirectory(prefix="bvn-settlement-transition-") as temporary:
        folder = Path(temporary)
        source = folder / "common-ui.swf"
        source.write_bytes(data)
        graphics = selected_export(ffdec, source, folder / "png", "png", "10-26,45-61", java)
        require(set(graphics) == set(INCOMING + OUTGOING), "incorrect FFDec transition frame count")
        verify_registration(selected_export(ffdec, source, folder / "svg", "svg", "10,26,45,61", java))
        images = {}
        for frame, path in graphics.items():
            with Image.open(path) as image:
                images[frame] = crop_reference(image)
        for frame, digest in SURFACE_PINS.items():
            require(sha(images[frame].tobytes()) == digest, f"unexpected viewport raster at F{frame}")
        return images


def export(source, ffdec, destination, java="java"):
    root = Path(__file__).resolve().parents[3]
    destination = destination.resolve()
    require(not destination.is_relative_to(root), "output must be outside the source checkout")
    require(not destination.exists(), "use a new private output directory")
    images = reproduce_source_views(extract_source(source.read_bytes()), ffdec, java)
    destination.mkdir(mode=0o700)
    assets, layouts = {}, {}
    for name, frames in [("incoming", INCOMING), ("outgoing", OUTGOING)]:
        atlas, rows = pack_stage_frames({frame: images[frame] for frame in frames}, frames)
        path = destination / f"{name}.png"
        atlas.save(path, optimize=False, compress_level=9)
        assets[name] = {"path": path.name, "width": atlas.width, "height": atlas.height,
                        "sha256": sha(path.read_bytes())}
        layouts[name] = rows
    document = {
        "schema": SCHEMA, "view": {"width": VIEW[0], "height": VIEW[1]}, "assets": assets, "layout": layouts,
        "source": {"game": "BVN 3.3", "sha256": COMMON_UI_SHA, "mainBinaryId": EMBEDDED_BINARY,
                   "symbolId": TRANSITION_ID, "labels": LABELS, "fps": 30,
                   "unionRegistration": list(SOURCE_ORIGIN), "ffdecJarSha256": FFDEC_SHA},
    }
    (destination / "manifest.json").write_text(json.dumps(document, indent=2) + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="private authenticated main SWF or exact common_ui #225")
    parser.add_argument("ffdec", type=Path, help="pinned FFDec 26.6.0 jar")
    parser.add_argument("output", type=Path, help="new existing-parent folder outside source checkout")
    parser.add_argument("--java", default="java")
    args = parser.parse_args()
    export(args.source, args.ffdec, args.output, args.java)
    print("Exported 34 canonical stage-cropped transition frames into two private atlases.")


if __name__ == "__main__":
    main()
