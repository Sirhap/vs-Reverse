#!/usr/bin/env python3
"""Compose the original BVN 3.3 UPDATE and OK word bitmaps for private preview."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import xml.etree.ElementTree as ET
import zipfile

from PIL import Image

MAIN_SHA = "5ddf9410af93872c2b988af81e2580d466cc0f87d5e885198687f129cc00ba3e"
XML_SHA = "a2ad49c46fcc1537d0da41d1b7c436edf7c567d2196f18e5f4df15d3f9d3e3be"
PNG_SHA = "3f08a98fa30fd9edd4d9840fb479c73f65f5edb8dff0059e4e4e4182ba950668"
ZIP_OFFSET = 526923
ZIP_SIZE = 65699574
CHAR_GAP = -8
OFFSET_Y = -5


def sha(data):
    return hashlib.sha256(data).hexdigest()


def pinned(data, expected, label):
    if sha(data) != expected:
        raise ValueError(f"{label} source pin mismatch")
    return data


def compose(atlas, glyphs, word, height, minimum_y):
    cells = [glyphs[ord(c)] for c in word]
    width = sum(g["width"] + CHAR_GAP for g in cells) - CHAR_GAP
    result = Image.new("RGBA", (width, height))
    dx = 0
    for glyph in cells:
        x, y, w, h, yo = (glyph[k] for k in ("x", "y", "width", "height", "yoffset"))
        dy = yo - minimum_y + OFFSET_Y
        # BitmapFont.translate ignores xoffset and xadvance. Flash clips to
        # the bitmap bounds and merges overlapping glyph alpha (copyPixels).
        top = max(0, -dy)
        bottom = min(h, height - dy)
        if bottom > top:
            result.alpha_composite(atlas.crop((x, y + top, x + w, y + bottom)),
                                   (dx, max(0, dy)))
        dx += w + CHAR_GAP
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main_swf", type=Path)
    parser.add_argument("private_out", type=Path)
    args = parser.parse_args()
    raw = pinned(args.main_swf.read_bytes(), MAIN_SHA, "original SWF")
    with zipfile.ZipFile(io.BytesIO(raw[ZIP_OFFSET:ZIP_OFFSET + ZIP_SIZE])) as archive:
        xml = pinned(archive.read("assets/font/font1.xml"), XML_SHA, "font XML")
        png = pinned(archive.read("assets/font/font1.png"), PNG_SHA, "font atlas")
    glyphs = {}
    for element in ET.fromstring(xml).findall("chars/char"):
        cell = {k: int(v) for k, v in element.attrib.items()}
        glyphs[cell["id"]] = cell
    height = max(g["height"] for g in glyphs.values())
    minimum_y = min(g["yoffset"] for g in glyphs.values())
    with Image.open(io.BytesIO(png)) as image:
        atlas = image.convert("RGBA")
    if (atlas.size, height, minimum_y) != ((316, 316), 44, 10):
        raise ValueError("unrecognized original glyph metrics")
    args.private_out.mkdir(parents=True, exist_ok=True)
    manifest = {"schema": 1, "source": {"mainSha256": MAIN_SHA, "fontXmlSha256": XML_SHA,
                                       "fontPngSha256": PNG_SHA}, "words": {}}
    for word, width in (("UPDATE", 144), ("OK", 60)):
        output = compose(atlas, glyphs, word, height, minimum_y)
        if output.size != (width, 44) or output.getbbox() is None:
            raise ValueError(f"unexpected {word} bitmap")
        dest = args.private_out / f"{word.lower()}.png"
        output.save(dest, compress_level=9)
        manifest["words"][word] = {"name": dest.name, "width": width, "height": 44,
                                   "sha256": sha(dest.read_bytes()),
                                   "rgbaSha256": sha(output.tobytes())}
    data = (json.dumps(manifest, indent=2, sort_keys=True) + "\n").encode()
    (args.private_out / "manifest.json").write_bytes(data)
    print(sha(data))


if __name__ == "__main__":
    main()
