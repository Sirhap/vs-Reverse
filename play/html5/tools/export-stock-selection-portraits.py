#!/usr/bin/env python3
"""Extract canonical fighter/assist portrait bytes and build a private selection atlas."""
import argparse
from hashlib import sha256
import io
import json
from pathlib import Path
import re
import runpy
import struct
import xml.etree.ElementTree as ET
import zipfile

from PIL import Image

_ref = runpy.run_path(str(Path(__file__).with_name("verify-reference.py")))
SCHEMA = "bvn33-stock-selection-portraits/v1"
CONFIG_SHA = {
    "select": "fa8118962bc072d2dd83dcaa33aee0328b14876e2812c7304e713d0316dcd943",
    "fighter": "b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624",
    "assist": "1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51",
}
RANDOM = {"random", "random_bleach", "random_naruto"}
JPEG_PATHS = {
    "assets/face/ichigo_wj.png", "assets/face/byakuya_wj.png", "assets/face/kenshin.png",
}
FACE = re.compile(r"assets/face/[A-Za-z0-9_][A-Za-z0-9_-]*\.png\Z")
FIGHTER = re.compile(r"[a-z][a-z0-9_]*\Z")
BOARD = {"fighter": ("char_list", 7, 51), "assist": ("assist_list", 6, 37)}
PACK_GRID = {"small": (16, 50, 49, 72), "big": (8, 245, 62, 69)}


def digest(data):
    return sha256(data).hexdigest()


def check(ok, message):
    if not ok:
        raise ValueError(message)


def archive_bytes(raw):
    check(len(raw) == _ref["FILE_SIZE"] and digest(raw) == _ref["FILE_SHA256"], "unverified canonical BVN 3.3 reference")
    check(raw[:4] == b"FWS\x0e" and struct.unpack_from("<I", raw, 4)[0] == len(raw), "unexpected source SWF header")
    start = _ref["ZIP_OFFSET"]
    check(struct.unpack_from("<HI", raw, start - 6) == (222, 0), "unexpected BinaryData #222 wrapper")
    embedded = raw[start:start + _ref["ZIP_SIZE"]]
    check(digest(embedded) == _ref["ZIP_SHA256"], "unverified ZIP222 bytes")
    return embedded


def xml_source(z, name):
    data = z.read(f"assets/config/{name}.xml")
    check(digest(data) == CONFIG_SHA[name], f"unexpected {name} XML")
    return ET.fromstring(data)


def registered_faces(z):
    """Read exact IDs in each nonempty original tile; no guesses or path rewrite."""
    choose = xml_source(z, "select")
    boards = {}
    for kind, (tag, expected_rows, expected_entries) in BOARD.items():
        config = xml_source(z, kind)
        definitions = {e.attrib["id"]: e for e in config if "id" in e.attrib}
        check(len(definitions) == (59 if kind == "fighter" else 37), "wrong registered identity count")
        rows = choose.find(tag).findall("row")
        check(len(rows) == expected_rows and all(len(row.findall("item")) == 10 for row in rows),
              "unexpected canonical selection grid")
        selected = {}
        for row in rows:
            for item in row.findall("item"):
                ident = (item.text or "").strip()
                if not ident:
                    continue
                check(ident not in selected and FIGHTER.fullmatch(ident) and ident in definitions,
                      "unregistered or duplicate selection ID")
                record = definitions[ident]
                paths = record.find("face").attrib
                small = paths.get("url")
                big = paths.get("big_url")
                check(small and FACE.fullmatch(small), "invalid original face path")
                check((big is None and ident in RANDOM) or
                      (big is not None and FACE.fullmatch(big) and ident not in RANDOM),
                      "unexpected original big face path or random placeholder")
                selected[ident] = {
                    "id": ident, "name": record.attrib["name"], "comicType": int(record.attrib["comic_type"]),
                    "small": small, "big": big,
                }
        check(len(selected) == expected_entries and RANDOM.issubset(selected), "wrong selected portrait count")
        boards[kind] = selected
    return boards


def original_image(z, path, kind):
    with z.open(path) as stream:
        payload = stream.read(64_001)
    check(0 < len(payload) <= 64_000 and FACE.fullmatch(path), "wrong portrait size or file reference")
    with Image.open(io.BytesIO(payload)) as image:
        expected_format = "JPEG" if path in JPEG_PATHS else "PNG"
        check(image.format == expected_format, "wrong canonical portrait encoding")
        w, h = image.size
        if kind == "small":
            check((w, h) == (50, 49 if path in ("assets/face/naruto_yw.png", "assets/face/naruto_xr.png") else 48),
                  f"unexpected original tile resolution {path}")
        else:
            expected_width = {"assets/face/kon_b.png": 200, "assets/face/suigetsu_b.png": 231}.get(path, 245)
            check((w, h) == (expected_width, 62), f"unexpected original big portrait resolution {path}")
        image.load()
        return payload, image.convert("RGBA"), expected_format


def pack(z, boards):
    assets, atlases, portraits, sources = {}, {}, {}, {}
    for kind, (columns, max_w, max_h, expected_paths) in PACK_GRID.items():
        paths = sorted({row[kind] for board in boards.values() for row in board.values() if row[kind] is not None})
        check(len(paths) == expected_paths, "wrong unique source portrait count")
        width = columns * (max_w + 1) + 1
        height = ((len(paths) + columns - 1) // columns) * (max_h + 1) + 1
        atlas = Image.new("RGBA", (width, height))
        tiles = {}
        for i, path in enumerate(paths):
            payload, image, fmt = original_image(z, path, kind)
            x, y = 1 + (i % columns) * (max_w + 1), 1 + (i // columns) * (max_h + 1)
            atlas.paste(image, (x, y))
            tiles[path] = {
                "sx": x, "sy": y, "sw": image.width, "sh": image.height, "format": fmt,
                "sha256": digest(payload), "rgbaSha256": digest(image.tobytes()),
            }
            check(path not in sources, "same raw input unexpectedly used by both small and big layouts")
            sources[path] = payload
        stream = io.BytesIO()
        atlas.save(stream, format="PNG", optimize=False, compress_level=9)
        png = stream.getvalue()
        assets[kind] = {"path": f"selection-portraits/{kind}.png", "sha256": digest(png), "width": width, "height": height}
        atlases[kind], portraits[kind] = png, tiles
    return assets, atlases, portraits, sources


def export(raw):
    with zipfile.ZipFile(io.BytesIO(archive_bytes(raw))) as z:
        members = z.namelist()
        check(len(members) == len(set(members)) == 407, "unexpected verified ZIP inventory")
        boards = registered_faces(z)
        assets, atlases, portraits, sources = pack(z, boards)
    return {
        "schema": SCHEMA, "assets": assets,
        "layout": {
            "boards": boards, "portraits": portraits,
            "drawSize": {"small": [50, 50], "big": [245, 62]},
        },
        "source": {
            "game": "BVN 3.3", "mainSha256": _ref["FILE_SHA256"], "zipSha256": _ref["ZIP_SHA256"],
            "zipBinaryId": 222, "configSha256": CONFIG_SHA,
            "nonemptyTiles": {"fighter": 51, "assist": 37},
            "uniqueMedia": {"small": 72, "big": 69},
        },
    }, atlases, sources


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main_swf", type=Path, help="verified BVN 3.3 main.swf containing ZIP222")
    parser.add_argument("output", type=Path, help="new private directory outside the source checkout")
    args = parser.parse_args()
    output = args.output.resolve()
    check(not output.is_relative_to(Path(__file__).resolve().parents[3]),
          "refusing to put original assets in the repository")
    with args.main_swf.open("rb") as stream:
        raw = stream.read(_ref["FILE_SIZE"] + 1)
    descriptor, atlases, raw_sources = export(raw)
    output.mkdir(mode=0o700, parents=True)
    (output / "selection-portraits").mkdir()
    (output / "raw" / "assets" / "face").mkdir(parents=True)
    for kind, png in atlases.items():
        (output / descriptor["assets"][kind]["path"]).write_bytes(png)
    for path, payload in raw_sources.items():
        # Do not pass original names to generic unzip; these passed the fixed FACE grammar.
        (output / "raw" / path).write_bytes(payload)
    (output / "stock-selection-portraits.json").write_text(
        json.dumps(descriptor, ensure_ascii=False, indent=2) + "\n",
    )


if __name__ == "__main__":
    main()
