#!/usr/bin/env python3
"""Reproduce private FFDec BVN 3.3 Rukia J3 actor/slash composite reference cels."""
import argparse
import json
from pathlib import Path
import runpy
import struct
import tempfile
import xml.etree.ElementTree as ET
import zlib

BASE = runpy.run_path(str(Path(__file__).with_name("export-stock-rukia-walk.py")))
TITLE = runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
W = BASE["WALK"]
SHA = "cd3c4618344c5624427e495088e3051a0873af91741d4b37491a787b468ca3bf"
NS = "{https://www.free-decompiler.com/flash}"


def project(raw, slash_only):
    # Project only the authored visible actor and slash depths through F216.
    # FFDec does not execute Flash scripts that normally hide collision cels.
    body = zlib.decompress(raw[8:])
    start = W["rect"](body)[1] + 4
    rows = []
    tag, u16, tags = TITLE["tag"], W["u16"], W["tags"]
    for kind, data in tags(body, start):
        if kind == 39 and u16(data) == 499:
            children, frame = [], 1
            for code, payload in tags(data, 4):
                if code == 1:
                    children.append(tag(code, payload))
                    frame += 1
                    if frame == 217:
                        break
                    continue
                if code in (26, 28):
                    depth = u16(payload, int(code == 26))
                    if depth in (1, 28) or (depth == 23 and slash_only):
                        continue
                    if depth == 24 and (frame < 214 or code == 28 and frame == 214):
                        continue
                children.append(tag(code, payload))
            BASE["require"](frame == 217, "truncated actor")
            data = struct.pack("<HH", 499, 216) + b"".join(children) + tag(0)
        rows.append(tag(kind, data))
    projection = body[:start] + b"".join(rows)
    return raw[:4] + struct.pack("<I", len(projection) + 8) + zlib.compress(projection)


def export(main, jar, out):
    from PIL import Image
    sha, require = BASE["sha"], BASE["require"]
    raw = BASE["get_source"](main)
    require(sha(raw) == BASE["SOURCE_SHA"], "unrecognized Rukia actor SWF")
    require(sha(jar.read_bytes()) == TITLE["FFDEC_SHA"], "unexpected FFDec build")
    require(not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),
            "refusing to put original assets in the repository")
    out.mkdir(mode=0o700, parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as temp:
        scratch = Path(temp)
        for scope in ("composite", "slash"):
            swf = scratch / f"{scope}.swf"
            swf.write_bytes(project(raw, scope == "slash"))
            for fmt in ("png", "svg"):
                TITLE["ffdec"](jar, swf, scratch / f"{scope}-{fmt}", "499:211-215", "499", "sprite", fmt)
        entries = []
        for frame in range(211, 216):
            row = {"frame": frame}
            for scope in ("composite", "slash"):
                src = next((scratch / f"{scope}-png").rglob(f"{frame}.png"))
                svg = next((scratch / f"{scope}-svg").rglob(f"{frame}.svg"))
                group = next(iter(ET.parse(svg).getroot()))
                require(TITLE["translated_origin"](svg) == (163.35, 151.8), "unexpected FFDec stage origin")
                expected = ([141] if scope == "composite" else []) + [61 + 2 * (frame - 211)]
                require([int(c.get(NS + "characterId")) for c in group] == expected,
                        "unexpected original paint depth")
                with Image.open(src) as image:
                    rgba = image.convert("RGBA")
                    bbox = rgba.getbbox()
                    require(rgba.size == (304, 323) and bbox, "invalid composite reference raster")
                name = f"{scope}-{frame}.png"
                payload = src.read_bytes()
                (out / name).write_bytes(payload)
                row[scope] = dict(name=name, sha256=sha(payload), bbox=bbox, x=-163.9, y=-175.5)
            entries.append(row)
    manifest = dict(source="Offline FFDec 26.6.0; synthetic filtering removes hidden body/AI/hit marker placements, retaining original visible placement tags",
                    size=[304, 323], actorOrigin=[163.9, 175.5], frames=entries)
    output = (json.dumps(manifest, indent=2) + "\n").encode("utf-8")
    require(sha(output) == SHA, "FFDec reference pixels differ from the pinned proof")
    (out / "proof.json").write_bytes(output)
    print(SHA)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main", type=Path)
    parser.add_argument("ffdec", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    export(args.main, args.ffdec, args.output)
