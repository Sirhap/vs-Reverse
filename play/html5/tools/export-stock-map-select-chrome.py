#!/usr/bin/env python3
"""Export canonical stock MapSelectUI chrome; generated media stays private."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import runpy
import subprocess
import tempfile
import zlib
import struct
from PIL import Image

_here = Path(__file__).resolve()
_select = runpy.run_path(str(_here.with_name("export-stock-character-select.py")))
_swf = _select["_swf"]
require = _select["require"]
hash_bytes = _select["sha"]
place = _select["placement"]
frames = _select["frames"]
SCHEMA = "bvn33-stock-map-select-chrome/v1"
SOURCE_SHA = _select["SELECT_SHA"]
FFDEC_SHA = _select["FFDEC_SHA"]
# Authenticated leaves, raw extent from the DefineShape twip bounds, independent decoded RGBA.
ART = {
    89: ("map-label", (183, 32), "fc10625081473b425d20c016a36f6d7d176aa91909baa1b27c08771a0432aff3"),
    92: ("map-background", (486, 286), "6f8949925e47136f22cac6365c2efd644b2dc29919a48947bf7adedf46d6f58c"),
    95: ("map-arrow", (47, 50), "3b3513a9684f8d6b06df9013c09d2c19c5f5668f30fd8a03898d058b5f4a230c"),
    98: ("map-frame", (458, 248), "bbc5289fecdf75e720173ab16fa4818439593456deb87a70d6ac3d84f5b4d288"),
}
# Sprite exports are independently hashed over every decoded frame in time
# order. The #96 movie's 57-wide natural canvas includes the 10px movement.
# Preserve it; a second translation or color transform would alter the source.
MOVIES = {
    93: ("map-background", (486, 286), 63, 3, 3,
         "8ca6022b4441c630499aebdd5075a6be730c51f5306fbefa44abf69d74a5f6b9"),
    96: ("map-arrow", (57, 50), 60, 57, 10,
         "7a015e5e44ccbc91c721975f61015ea0939e9ece2246b171af229e87be5a6548"),
    99: ("map-frame", (458, 248), 60, 43, 7,
         "f405877320e2560fdeff4c37f51175b3bccda7186945f99dd32e766ce80476b4"),
}


def only_nested_child(items, symbol, leaf, count):
    data = _swf["definition"](items, 39, symbol)
    require(struct.unpack_from("<H", data, 2)[0] == count, f"unexpected movieclip length #{symbol}")
    require(all(k in (0, 1, 26) for k, _ in _swf["tags"](data, 4)),
            f"unexpected script or timeline behavior #{symbol}")
    sequence = []
    for label, depths in frames(items, symbol, tuple(range(1, count + 1))).values():
        require(label is None and tuple(depths) == (1,), f"unexpected nested display list #{symbol}")
        ident, (sx, skewx, skewy, sy, x, y), name, (mul, add) = depths[1]
        require((ident, sx, skewx, skewy, sy, y, name) == (leaf, 65536, 0, 0, 65536, 0, None),
                f"unexpected nested registration #{symbol}")
        sequence.append((x, mul, add))
    return sequence


def verify_source(data):
    raw = zlib.decompress(data[8:])
    header_end = _swf["rect"](raw, 0)[1]
    require(struct.unpack_from("<H", raw, header_end)[0] == 30 * 256, "unexpected artwork timeline fps")
    items = _swf["load_timeline"](data)
    bindings = _select["symbol_class"](items)
    require((bindings["select_map_mc"], bindings["select_map_txt_mc"]) == (100, 90), "unexpected movieclip linkage")
    require(frames(items, 100)[1] == (None, {
        1: place(93, name="bg"),
        3: place(96, 10123, 2360, "right_arrow"),
        5: place(96, -420, 2360, "left_arrow", reflect_x=True),
        7: place(76, 390, 481, "ct"),
        9: place(99, 280, 380, "kuang"),
    }), "unexpected map display list")
    require(frames(items, 90)[1] == (None, {1: place(89)}) and frames(items, 76)[1] == (None, {}),
            "unexpected caption or dynamic picture holder")
    require(list(_swf["tags"](_swf["definition"](items, 39, 100), 4))[-2][0] == 1,
            "expected authored single active root frame")
    for ident, (_, (w, h), _) in ART.items():
        require(_swf["rect"](_swf["definition"](items, 2, ident), 2)[0] == (0, w * 20, 0, h * 20),
                f"unexpected shape extent #{ident}")
    bg = only_nested_child(items, 93, 92, 63)
    arrows = only_nested_child(items, 96, 95, 60)
    frame = only_nested_child(items, 99, 98, 60)
    bg_mul = []
    offset = []
    pulse = []
    for i, row in enumerate(bg, 1):
        alpha = {25: 205, 27: 179}.get(i, 256)
        require(row == (0, (256, 256, 256, alpha), (0, 0, 0, 0)), f"unexpected backdrop F{i}")
        bg_mul.append(alpha)
    for i, (arrow, border) in enumerate(zip(arrows, frame), 1):
        dx, mul, add = arrow
        require(mul == (256, 256, 256, 256) and add == (0, add[1], add[1], 0) and
                0 <= add[1] <= 50 and 0 <= dx <= 200 and border == (0, mul, add),
                f"unexpected arrow/frame animation F{i}")
        offset.append(dx)
        pulse.append(add[1])
    require((offset[0], offset[29], offset[-1], pulse[0], pulse[29], pulse[-1]) ==
            (0, 200, 0, 0, 50, 0), "unexpected map-highlight endpoints")
    return {
        # MapSelectUI: _mapmc.x=(800-486)/2; _mapmc.y=600*.25;
        # _mapmc.ct.x-=2; _txtmc positioned separately under the roller.
        "layers": [
            {"role": "background", "assetId": "map-background", "x": 157, "y": 150, "scaleX": 1},
            {"role": "right-arrow", "assetId": "map-arrow", "x": 663.15, "y": 268, "scaleX": 1},
            {"role": "left-arrow", "assetId": "map-arrow", "x": 136, "y": 268, "scaleX": -1},
            {"role": "preview", "x": 174.5, "y": 174.05, "scaleX": 1, "width": 450, "height": 240},
            {"role": "frame", "assetId": "map-frame", "x": 171, "y": 169, "scaleX": 1},
            {"role": "label", "assetId": "map-label", "x": 308.5, "y": 533, "scaleX": 1},
        ],
        "timelines": {"fps": 30, "backgroundAlpha256": bg_mul, "arrowDXTwips": offset, "greenBlueAdd": pulse},
        "entrance": {"x": 400, "y": 300, "durationMs": 300},
    }


def pack_movies(ffdec, archive, root, java):
    source_dir = root / "sprites"
    parts = [java, "-Djava.awt.headless=true", "-Xmx520m", "-jar", str(ffdec),
             "-selectid", ",".join(map(str, MOVIES)), "-format", "sprite:png",
             "-export", "sprite", str(source_dir), str(archive)]
    proc = subprocess.run(parts, timeout=140, check=True, capture_output=True)
    require(b"Export finished." in proc.stdout, "FFDec did not finish map chrome movies")
    rows = {}
    for ident, (name, (w, h), length, unique, cols, authored_rgba) in MOVIES.items():
        originals = source_dir / f"DefineSprite_{ident}"
        require({p.stem for p in originals.glob("*.png")} == {str(i) for i in range(1, length + 1)},
                f"unexpected frame coverage for #{ident}")
        sheet = Image.new("RGBA", (cols * (w + 2), ((unique + cols - 1) // cols) * (h + 2)))
        decoded_frames = sha256()
        cache = {}
        clips = []
        for i in range(1, length + 1):
            with Image.open(originals / f"{i}.png") as picture:
                art = picture.convert("RGBA")
            require(art.size == (w, h), f"unexpected movie extent #{ident} F{i}")
            rgba = art.tobytes()
            decoded_frames.update(rgba)
            digest = hash_bytes(rgba)
            if digest not in cache:
                index = len(cache)
                x, y = (w + 2) * (index % cols) + 1, (h + 2) * (index // cols) + 1
                sheet.paste(art, (x, y))
                cache[digest] = [x, y, w, h]
            x, y, sw, sh = cache[digest]
            require(sheet.crop((x, y, x + sw, y + sh)).tobytes() == rgba,
                    f"unexpected packed pixels #{ident} F{i}")
            clips.append(cache[digest])
        require(len(cache) == unique and decoded_frames.hexdigest() == authored_rgba,
                f"unexpected canonical movie pixels #{ident}")
        rows[name] = (ident, sheet, clips, authored_rgba)
    return rows


def export(source, ffdec, destination, java="java"):
    destination = destination.resolve()
    require(not destination.is_relative_to(_here.parents[3]), "keep original media outside the source checkout")
    require(not destination.exists(), "use a new private output directory")
    data = _select["extract_source"](source.read_bytes())
    layout = verify_source(data)
    require(hash_bytes(ffdec.read_bytes()) == FFDEC_SHA, "use the verified FFDec 26.6.0 jar")
    assets = {}
    with tempfile.TemporaryDirectory(prefix="bvn-stock-map-select-") as tmp:
        root = Path(tmp)
        archive = root / "select.swf"
        archive.write_bytes(data)
        count = ",".join(map(str, ART))
        for ext in ("png", "svg"):
            _select["ffdec_run"](ffdec, archive, root / ext, "shape", ext, count, java)
        validation = {}
        for ident, (name, (w, h), rgba) in ART.items():
            validation[ident] = _select["validate_render"](
                (name, (w, h), (f"{w}.0px", f"{h}.0px"), ("0.0", "0.0"), rgba),
                root / "png" / f"{ident}.png", root / "svg" / f"{ident}.svg",
            )
        movies = pack_movies(ffdec, archive, root, java)
        destination.mkdir(mode=0o700)
        for ident, (name, (w, h), rgba) in ART.items():
            image_path = destination / (name + ".png")
            validation[ident].save(image_path, optimize=False, compress_level=9)
            assets[name] = {"symbolId": ident, "path": image_path.name, "width": w, "height": h,
                            "sha256": hash_bytes(image_path.read_bytes()), "rgbaSha256": rgba}
        animations = layout["animatedFrames"] = {}
        for name, (ident, sheet, clips, rgba) in movies.items():
            asset_id = name + "-frames"
            image_path = destination / (asset_id + ".png")
            sheet.save(image_path, optimize=False, compress_level=9)
            assets[asset_id] = {"symbolId": ident, "path": image_path.name, "width": sheet.width,
                                "height": sheet.height, "sha256": hash_bytes(image_path.read_bytes()),
                                "orderedFrameRgbaSha256": rgba}
            animations[name] = {"assetId": asset_id, "frames": clips}
    manifest = {
        "schema": SCHEMA, "view": {"width": 800, "height": 600}, "assets": assets,
        "layout": layout, "source": {"game": "BVN 3.3", "mainBinaryId": 2210, "sha256": SOURCE_SHA,
                                       "rootSymbolId": 100, "ffdecJarSha256": FFDEC_SHA},
    }
    raw = (json.dumps(manifest, indent=2) + "\n").encode()
    (destination / "manifest.json").write_bytes(raw)
    return hash_bytes(raw)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("ffdec", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--java", default="java")
    args = parser.parse_args()
    print(export(args.source, args.ffdec, args.output, args.java))


if __name__ == "__main__":
    main()
