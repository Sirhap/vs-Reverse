#!/usr/bin/env python3
"""Export complete original loading movies as private native frame atlases."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import runpy
import struct
import tempfile
import zlib

from PIL import Image

HERE = Path(__file__).resolve()
load = runpy.run_path(str(HERE.with_name("export-stock-loading-chrome.py")))
swf, require = load["_swf"], load["require"]
load_source, verify = load["read_source"], load["verify_source"]
hash_bytes = load["digest"]
SCHEMA = "bvn33-stock-loading-motion/v1"
BG_SYMBOLS = tuple(range(202, 245, 3))
DECOR_SYMBOLS = tuple(range(301, 360, 2))
SOURCE_RASTER = {
    "background": (BG_SYMBOLS, 103, 5, 15, (1400, 1050), (316, 208, 1116, 808),
                   "bdd3310bd8626b913ff86f7fdf857a487c13f2a929225c6856d6fcac833a90cc",
                   "95159c38e9fffabb379a2637c0df2de695c32daae54bd3fc1324ce04f997772b"),
    "decoration": (DECOR_SYMBOLS, 96, 10, 29, (88, 20), None,
                   "cb00ee31b8806dc74f668885e7b57c22bef04a180ce7e3f1634cd14d6ab6f52e",
                   "a863a43368917894d7882506883f3ff44a11305bcb3a195259ae26cec7d15cd1"),
}


def tag(kind, payload=b""):
    n = len(payload)
    return struct.pack("<H", kind << 6 | min(n, 63)) + (struct.pack("<I", n) if n >= 63 else b"") + payload


def sprite(ident, sequence):
    return tag(39, struct.pack("<HH", ident, len(sequence)) +
               b"".join(tag(26, frame) + tag(1) for frame in sequence) + tag(0))


def remap_child(items, source, destination, before, after):
    body = swf["definition"](items, 39, source)
    tags, hits = [], 0
    for kind, data in swf["tags"](body, 4):
        if kind == 26 and data[0] & 2 and struct.unpack_from("<H", data, 3)[0] == before:
            data = data[:3] + struct.pack("<H", after) + data[5:]
            hits += 1
        tags.append(tag(kind, data))
    require(hits == 1, "unexpected source nesting")
    return tag(39, struct.pack("<H", destination) + body[2:4] + b"".join(tags))


def offline_movie_export_graph(raw):
    items = verify(raw)
    body = zlib.decompress(raw[8:])
    start = load["_root"]["root_tag_start"](body)
    root = list(swf["tags"](body, start))
    require(root[-1] == (0, b""), "unexpected source tag ending")
    require(all(not 200 <= struct.unpack_from("<H", raw_tag, 0)[0] <= 359
                for kind, raw_tag in root if kind in (2, 6, 7, 10, 11, 14, 20, 21, 22, 32, 33,
                                                    34, 35, 36, 37, 39, 46, 48, 60, 75, 83, 84, 87, 90)),
            "clone symbol IDs collide with source")
    clone = []
    # FFDec exports #103's own F1 but cannot select its grandson #35's time.
    # Each offline clone replaces only that nested ID with the same authoring
    # placement after choosing its stable, independently decoded leaf.
    for n, leaf in enumerate(range(6, 35, 2)):
        i = 200 + 3 * n
        clone += [
            sprite(i, [bytes.fromhex("060100") + struct.pack("<H", leaf) + b"\0"]),
            remap_child(items, 36, i + 1, 35, i),
            remap_child(items, 103, i + 2, 36, i + 1),
        ]
    # Similarly keep all exact #95 matrices but rotate the timeline origin.
    # Keeping the full 30F sequence preserves FFDec's stable union extent.
    absolute, current = [], None
    for kind, data in swf["tags"](swf["definition"](items, 39, 95), 4):
        if kind == 26:
            require(data[:3] in (b"\x06\x01\x00", b"\x05\x01\x00"), "unexpected spinner placement update")
            current = data[5:] if data[0] == 6 else data[3:]
        if kind == 1:
            require(current is not None, "missing spinner transform")
            absolute.append(current)
    require(len(absolute) == 30, "unexpected spinner timeline")
    for n in range(30):
        i = 300 + 2 * n
        mats = absolute[n:] + absolute[:n]
        sequence = [bytes.fromhex("0601005e00") + mats[0], *(bytes.fromhex("050100") + mat for mat in mats[1:])]
        clone += [sprite(i, sequence), remap_child(items, 96, i + 1, 95, i)]
    expanded = body[:start] + b"".join(tag(k, data) for k, data in root[:-1]) + b"".join(clone) + tag(0)
    return b"FWS" + raw[3:4] + struct.pack("<I", 8 + len(expanded)) + expanded


def pack_frames(key, folder):
    ids, symbol, cols, unique, size, crop, ordered_pin, first_pin = SOURCE_RASTER[key]
    w, h = size if crop is None else (crop[2] - crop[0], crop[3] - crop[1])
    sheet = Image.new("RGBA", (cols * (w + 2), ((unique + cols - 1) // cols) * (h + 2)))
    aggregate = sha256()
    cache, rows = {}, []
    for index, ident in enumerate(ids):
        image = load["image_rgba"](folder / f"DefineSprite_{ident}" / "1.png")
        require(image.size == size, f"unexpected offline movie extent #{ident}")
        if crop:
            image = image.crop(crop)
        rgba = image.tobytes()
        pixel_sha = hash_bytes(rgba)
        if index == 0:
            require(pixel_sha == first_pin, f"{key} F1 differs from separate stock export")
        aggregate.update(rgba)
        if pixel_sha not in cache:
            j = len(cache)
            xy = ((j % cols) * (w + 2) + 1, (j // cols) * (h + 2) + 1)
            sheet.paste(image, xy)
            cache[pixel_sha] = [*xy, w, h]
        x, y, sw, sh = cache[pixel_sha]
        require(sheet.crop((x, y, x + sw, y + sh)).tobytes() == rgba, "loading motion packing altered a pixel")
        rows.extend([cache[pixel_sha]] * (2 if key == "background" else 1))
    require(aggregate.hexdigest() == ordered_pin and len(cache) == unique and len(rows) == 30,
            f"unexpected source motion pixels: {key}")
    return symbol, sheet, rows, ordered_pin


def export(source, ffdec, destination, java="java"):
    destination = destination.resolve()
    require(not destination.is_relative_to(HERE.parents[3]), "keep motion atlases outside the checkout")
    require(not destination.exists(), "use a new private output directory")
    raw = load_source(source.read_bytes())
    require(hash_bytes(ffdec.read_bytes()) == load["FFDEC"], "use the verified FFDec 26.6.0 jar")
    results = {}
    with tempfile.TemporaryDirectory(prefix="bvn-loading-motion-") as temp:
        root = Path(temp)
        clip_file = root / "offline-extraction-graph.swf"
        clip_file.write_bytes(offline_movie_export_graph(raw))
        movie = root / "frames"
        load["ffdec_export"](ffdec, clip_file, movie, "sprite", "png", BG_SYMBOLS + DECOR_SYMBOLS, java)
        for key in SOURCE_RASTER:
            results[key] = pack_frames(key, movie)
    destination.mkdir(mode=0o700)
    assets = {}
    layout = {"fps": 30}
    for key, (symbol, image, frames, pixel_pin) in results.items():
        asset = f"loading-{key}-frames"
        out = destination / (asset + ".png")
        image.save(out, optimize=False, compress_level=9)
        assets[asset] = {"symbolId": symbol, "path": out.name, "width": image.width, "height": image.height,
                         "sha256": hash_bytes(out.read_bytes()), "orderedUniqueSourceCelRgbaSha256": pixel_pin}
        layout[key] = {"assetId": asset, "frames": frames}
    manifest = {"schema": SCHEMA, "view": {"width": 800, "height": 600}, "assets": assets,
                "layout": layout, "source": {"game": "BVN 3.3", "mainBinaryId": 229, "sha256": load["SOURCE"],
                                              "rootSymbolId": 104, "ffdecJarSha256": load["FFDEC"]}}
    out = (json.dumps(manifest, indent=2) + "\n").encode()
    (destination / "manifest.json").write_bytes(out)
    return hash_bytes(out)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("source", type=Path)
    cli.add_argument("ffdec", type=Path)
    cli.add_argument("output", type=Path)
    cli.add_argument("--java", default="java")
    opts = cli.parse_args()
    print(export(opts.source, opts.ffdec, opts.output, opts.java))
