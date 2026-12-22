#!/usr/bin/env python3
"""Export the three original training-menu packs to a new private directory."""
import argparse
import hashlib
from io import BytesIO
import json
from pathlib import Path
import runpy
import struct
import tempfile
import zlib
from PIL import Image


# These are the manifest pins already enforced by the runtime loaders.
MANIFESTS = {
    "pause": "0667b164298194283b950541017755e2c6c4307df60043a1647bf0f6598fea39",
    "move-list": "d2e05915ef8a627fb2d971b8d117de4cf8743c461ebf837b851f8bfa75614b07",
    "title-confirm": "42c35114a8913f3a4359ad2162def4561692b0cd057af6578d19cbe3d3ad076c",
}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def canonical_font_png(path, record):
    # Pillow's reference ZipEncode uses filtered scanlines and classic zlib
    # (level=9, wbits=15, memLevel=9). Wheels linked to zlib-ng can emit
    # different IDAT bytes even when all RGBA pixels match the reference.
    data = path.read_bytes()
    source = Image.open(BytesIO(data)).convert("RGBA")
    if digest(source.tobytes()) != record["rgbaSha256"]:
        raise ValueError(f"unexpected decoded glyphs: {path.name}")
    pos = 8
    chunks = []
    while pos < len(data):
        size, kind = struct.unpack_from(">I4s", data, pos)
        chunks.append((kind, data[pos + 8:pos + 8 + size]))
        pos += 12 + size
    if [kind for kind, _ in chunks] != [b"IHDR", b"IDAT", b"IEND"]:
        raise ValueError(f"unexpected PNG layout: {path.name}")
    encoder = zlib.compressobj(9, zlib.DEFLATED, 15, 9, zlib.Z_FILTERED)
    pixels = zlib.decompress(chunks[1][1])
    chunks[1] = (b"IDAT", encoder.compress(pixels) + encoder.flush())
    encoded = data[:8] + b"".join(struct.pack(">I", len(body)) + kind + body
                                  + struct.pack(">I", zlib.crc32(kind + body)) for kind, body in chunks)
    if Image.open(BytesIO(encoded)).convert("RGBA").tobytes() != source.tobytes():
        raise ValueError(f"encoded glyphs changed: {path.name}")
    path.write_bytes(encoded)
    record["sha256"] = digest(encoded)


def export(main, out):
    tool = Path(__file__).resolve()
    out = out.resolve()
    if out.is_relative_to(tool.parents[3]) or out.exists():
        raise ValueError("choose a new private output directory outside the repository")
    with tempfile.TemporaryDirectory(dir=out.parent) as work:
        stage = Path(work) / "assets"
        for part, expected in MANIFESTS.items():
            folder = stage / f"stock-practice-{part}"
            runpy.run_path(str(tool.with_name(f"export-stock-practice-{part}.py")))["export"](main, folder)
            manifest = folder / "manifest.json"
            if digest(manifest.read_bytes()) != expected:
                rows = json.loads(manifest.read_bytes())
                records = rows["words"].values() if "words" in rows else (rows["back"],)
                for record in records:
                    canonical_font_png(folder / record["name"], record)
                manifest.write_bytes((json.dumps(rows, indent=2) + "\n").encode())
            if digest(manifest.read_bytes()) != expected:
                raise ValueError(f"manifest did not reproduce the original {part} pack")
        stage.rename(out)
    print(f"Verified all three original training UI packs: {out}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    export(args.main, args.output)
