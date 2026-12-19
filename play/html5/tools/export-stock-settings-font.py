#!/usr/bin/env python3
"""Compose original BVN 3.3 settings labels and values for private preview."""
import argparse
import io
import json
from pathlib import Path
import runpy
import xml.etree.ElementTree as ET
import zipfile

from PIL import Image

SOURCE = runpy.run_path(str(Path(__file__).with_name("export-stock-update-font.py")))
SHA = SOURCE["sha"]
ROWS = ("P1 KEY SET", "P2 KEY SET", "COM LEVEL", "OPERATE MODE", "LIFE",
        "TIME", "SOUND", "BGM", "QUALITY", "APPLY")
VOLUMES = ("0%", "10%", "30%", "50%", "70%", "100%")
OPTIONS = (
    ("VERY EASY", "EASY", "NORMAL", "HARD", "VERY HARD", "HELL"),
    ("NORMAL", "CLASSIC"),
    ("50%", "100%", "200%", "300%", "500%"),
    ("30s", "60s", "90s", "∞"),
    VOLUMES, VOLUMES,
    ("LOW", "MEDIUM", "HIGH", "BEST"),
)
WORDS = tuple(dict.fromkeys((*ROWS, *(word for row in OPTIONS for word in row))))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main_swf", type=Path)
    parser.add_argument("private_out", type=Path)
    opts = parser.parse_args()
    pinned = SOURCE["pinned"]
    raw = pinned(opts.main_swf.read_bytes(), SOURCE["MAIN_SHA"], "original SWF")
    start = SOURCE["ZIP_OFFSET"]
    with zipfile.ZipFile(io.BytesIO(raw[start:start + SOURCE["ZIP_SIZE"]])) as archive:
        xml = pinned(archive.read("assets/font/font1.xml"), SOURCE["XML_SHA"], "font XML")
        png = pinned(archive.read("assets/font/font1.png"), SOURCE["PNG_SHA"], "font atlas")
    records = [{k: int(v) for k, v in e.attrib.items()}
               for e in ET.fromstring(xml).findall("chars/char")]
    glyphs = {r["id"]: r for r in records}
    height = max(r["height"] for r in records)
    minimum_y = min(r["yoffset"] for r in records)
    with Image.open(io.BytesIO(png)) as image:
        atlas = image.convert("RGBA")
    if (atlas.size, height, minimum_y) != ((316, 316), 44, 10):
        raise ValueError("unrecognized original glyph metrics")
    opts.private_out.mkdir(parents=True, exist_ok=True)
    result = {"schema": 1, "source": {"mainSha256": SOURCE["MAIN_SHA"],
              "fontXmlSha256": SOURCE["XML_SHA"], "fontPngSha256": SOURCE["PNG_SHA"]}, "words": {}}
    # BitmapFont advances a space by 10 without drawing; a clamped zero-height
    # artificial space lets the shared compositor reuse the original gap rules.
    glyphs[32] = {"x": 0, "y": 0, "width": 10 - SOURCE["CHAR_GAP"],
                  "height": 0, "yoffset": minimum_y}
    for index, word in enumerate(WORDS):
        art = SOURCE["compose"](atlas, glyphs, word, height, minimum_y)
        if art.getbbox() is None:
            raise ValueError(f"empty original word {word!r}")
        filename = f"word-{index:02}.png"
        dest = opts.private_out / filename
        art.save(dest, compress_level=9)
        result["words"][word] = {"name": filename, "width": art.width, "height": art.height,
                                 "sha256": SHA(dest.read_bytes()), "rgbaSha256": SHA(art.tobytes())}
    if [result["words"][w]["width"] for w in ROWS] != [184,188,198,274,68,87,133,88,160,116]:
        raise ValueError("unexpected original row widths")
    encoded = (json.dumps(result, indent=2, ensure_ascii=False, sort_keys=True) + "\n").encode()
    (opts.private_out / "manifest.json").write_bytes(encoded)
    print(f"{len(WORDS)} words, manifest {SHA(encoded)}")


if __name__ == "__main__":
    main()
