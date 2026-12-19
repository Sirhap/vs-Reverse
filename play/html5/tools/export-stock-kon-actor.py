#!/usr/bin/env python3
"""Extract original BVN 3.3 Kon actor cels, without SWF in the native runtime."""
import argparse
import io
import json
from pathlib import Path
import runpy
import struct
import tempfile
from zipfile import ZipFile
import zlib

from PIL import Image

HERE = Path(__file__).resolve()
swf = runpy.run_path(str(HERE.with_name("export-stock-first-j.py")))
select = runpy.run_path(str(HERE.with_name("export-stock-character-select.py")))
ARCHIVE = "ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14"
SOURCE = "1bd1f24764606358c1f64037d0881051fd1a2b98e8835c4a2c7f2a71538682fe"
MEMBER = "assets/fighter/fz/kon.swf"
SCHEMA = "bvn33-stock-kon-actor/v1"
FIRST, LAST, REMOVE, TOTAL = 2, 100, 101, 102
IDLE_SHAPES = (2, 4, 6, 8)
ACTION_SHAPES = (10, 12, 14, 16, 21, 23, 25, 27, 29, 31, 33, 35, 37, 39, 41, 43, 46, 48, 50)
SHAPES = IDLE_SHAPES + ACTION_SHAPES
IDLE_MATRIX = swf["IDENTITY"][:4] + (-277, -717)
ACTION_MATRIX = swf["IDENTITY"][:4] + (-860, -1660)
IDENTITY_COLOR = swf["COLOR_IDENTITY"]
require, sha = swf["require"], swf["sha"]


def source_bytes(data):
    if sha(data) == select["MAIN_SHA"]:
        memory = data[526923:526923 + 65699574]
        require(sha(memory) == ARCHIVE, "unexpected original resource archive")
        with ZipFile(io.BytesIO(memory)) as archive:
            info = archive.getinfo(MEMBER)
            require(info.file_size == 27801, "unexpected Kon member size")
            data = archive.read(info)
    require(data[:4] == b"CWS\x0f" and len(data) == 27801 and sha(data) == SOURCE, "unverified Kon actor source")
    return data


def timeline(data):
    root = swf["load_timeline"](data)
    header = zlib.decompress(data[8:])[:18]
    stage, at = swf["rect"](header)
    require(stage == (0, 20, 0, 20) and struct.unpack_from("<HH", header, at) == (30 * 256, TOTAL),
            "unexpected source root frame rate or length")
    require(select["symbol_class"](root) == {"kon_fla.MainTimeline": 0}, "unexpected Kon document class")
    frames = swf["tracked_frames"](root, tuple(range(1, TOTAL + 1)))
    require(frames[1] == frames[102] == (None, {}), "unexpected source boundary blanks")
    require(frames[REMOVE] == (None, {1: (2, IDLE_MATRIX, None, IDENTITY_COLOR)}),
            "unexpected pre-disposal movieclip frame")
    found = set()
    for i in range(FIRST, LAST + 1):
        label, layers = frames[i]
        require(label is None and set(layers) == ({1, 2} if 37 <= i <= 64 else {1}), "unexpected visible layer count")
        shape, matrix, name, color = layers[1]
        action = 31 <= i <= 68
        require(shape in (ACTION_SHAPES if action else IDLE_SHAPES) and
                matrix == (ACTION_MATRIX if action else IDLE_MATRIX) and name is None and color == IDENTITY_COLOR,
                f"unexpected authored pose #{i}")
        if action:
            require(shape == ACTION_SHAPES[(i - 31) // 2], f"unexpected Kon action cel cadence F{i}")
        if 37 <= i <= 64:
            symbol, _, hit_name, hit_color = layers[2]
            require(symbol == 18 and hit_name == "atm1" and hit_color == IDENTITY_COLOR, "unexpected attack-marker sprite")
        found.add(shape)
    # The marker’s one leaf has a zero-alpha fill and no stroke; collision data
    # is not flattened into pixels and this exporter never authors attacks.
    marker = swf["definition"](root, 32, 17)
    _, offset = swf["rect"](marker, 2)
    require(marker[offset:offset+7] == bytes.fromhex("01000101010000"), "hit marker is not source-transparent")
    require(select["frames"](root, 18)[1] == (None, {1: select["placement"](17)}), "unexpected marker child")
    require(found == set(SHAPES), "unexpected logical Kon cel coverage")
    return root, frames


def decode_shape(root, shape_id):
    shape = swf["definition"](root, 2, shape_id)
    bounds, p = swf["rect"](shape, 2)
    require(shape[p:p+2] == bytes.fromhex("0141"), "expected one clipped source bitmap fill")
    bitmap_id = swf["u16"](shape, p+2)
    transform, a = swf["matrix"](shape, p+4)
    require(transform == (20 * 65536, 0, 0, 20 * 65536, 0, 0) and shape[a] == 0,
            "unexpected Kon leaf bitmap scale or outline")
    bitmap = swf["definition"](root, 36, bitmap_id)
    w, h, rgba = swf["decode_bitmap"](bitmap)
    require((w, h) == ((30, 40) if shape_id in IDLE_SHAPES else (185, 95)) and
            bounds == (0, w * 20, 0, h * 20), "unexpected complete Kon leaf rectangle")
    require(any(rgba[3::4]), "an active Kon cel cannot be substituted for a blank")
    return w, h, rgba, bitmap_id, (0, 0)


def verify_ffdec(data, ffdec, clips, java):
    require(sha(ffdec.read_bytes()) == select["FFDEC_SHA"], "use the verified FFDec 26.6.0 jar")
    with tempfile.TemporaryDirectory(prefix="bvn-kon-actor-exact-") as temp:
        folder = Path(temp)
        src = folder / "kon.swf"
        src.write_bytes(data)
        out = folder / "leaf"
        select["ffdec_run"](ffdec, src, out, "shape", "png", ",".join(map(str, clips)), java)
        inventory = {int(f.stem): f for f in out.glob("*.png")}
        require(set(inventory) == set(clips), "independent FFDec leaf export coverage")
        for ident, (w, h, rgba, _, _) in clips.items():
            with Image.open(inventory[ident]) as file:
                actual = file.convert("RGBA")
            require(actual.size == (w, h) and actual.tobytes() == rgba,
                    f"pixel mismatch between raw stock bitmap and FFDec shape #{ident}")


def export(original, ffdec, directory, java="java"):
    directory = directory.resolve()
    require(not directory.is_relative_to(HERE.parents[3]), "keep decoded original Kon assets outside source control")
    require(not directory.exists(), "use a new private output directory")
    data = source_bytes(original.read_bytes())
    root, frames = timeline(data)
    clips = {shape: decode_shape(root, shape) for shape in SHAPES}
    verify_ffdec(data, ffdec, clips, java)
    png, width, height, rects = swf["build_atlas"](clips)
    rows = []
    with Image.open(io.BytesIO(png)) as image:
        atlas = image.convert("RGBA")
    for frame in range(FIRST, LAST+1):
        shape, matrix, *_ = frames[frame][1][1]
        _, _, rgba, bitmap, _ = clips[shape]
        sx, sy, sw, sh = rects[shape]
        require(atlas.crop((sx, sy, sx+sw, sy+sh)).tobytes() == rgba, f"packed Kon pixels changed F{frame}")
        rows.append({"frame": frame, "sx": sx, "sy": sy, "sw": sw, "sh": sh,
                     "x": matrix[4]/20, "y": matrix[5]/20,
                     "shapeId": shape, "bitmapId": bitmap, "rgbaSha256": sha(rgba)})
    manifest = {
        "schema": SCHEMA,
        "source": {"game": "BVN 3.3", "sha256": SOURCE, "member": MEMBER, "fps": 30, "rootFrames": TOTAL,
                   "first": FIRST, "last": LAST, "remove": REMOVE, "facing": "right",
                   "documentClass": "kon_fla.MainTimeline", "rootSymbolId": 0, "rootBlankFrames": [1, 102],
                   "ffdecJarSha256": select["FFDEC_SHA"]},
        "asset": {"path": "actor.png", "sha256": sha(png), "width": width, "height": height},
        "frames": rows,
    }
    raw = (json.dumps(manifest, indent=2)+"\n").encode()
    directory.mkdir(mode=0o700)
    (directory / "actor.png").write_bytes(png)
    (directory / "manifest.json").write_bytes(raw)
    return sha(raw)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("ffdec", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--java", default="java")
    args = parser.parse_args()
    print(export(args.source,args.ffdec,args.output,args.java))
