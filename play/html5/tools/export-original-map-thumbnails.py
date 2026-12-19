#!/usr/bin/env python3
"""Export only verified BVN 3.3 map-selection PNGs and their menu order."""
import argparse
import io
import json
from pathlib import Path
import runpy
import struct
import sys
from xml.etree import ElementTree
from zipfile import ZipFile

_SOURCE = runpy.run_path(str(Path(__file__).with_name("extract-select-grid.py")))
MAP_XML = "50d035869529ebfb1701ef4b2b3999aade13972ca7e9de9772691aee34e9a475"
IDS = ("random", "xianshi", "liuhunjie", "jingyantin", "shuangji", "shihunjietongdao",
       "jianchang", "zoulang", "muyecun", "wenquan", "pubu", "louding", "yuzhibocun",
       "senlin", "wuyingcun")
sha, checked = (_SOURCE[k] for k in ("sha", "checked"))

def collect(archive):
    root = ElementTree.fromstring(checked(archive.read("assets/config/map.xml"), MAP_XML))
    if root.tag != "map_config":
        raise ValueError("Wrong map metadata root")
    entries = root.findall("map")
    if tuple(entry.get("id") for entry in entries) != IDS:
        raise ValueError("Wrong map order")
    maps, files = [], {}
    for entry in entries:
        id_ = entry.attrib["id"]
        name = entry.attrib["name"]
        path = entry.find("img").attrib["url"]
        random = id_ == "random"
        if path != f"assets/map/{id_}.png" or not name or \
                (random != (entry.find("file") is None and entry.find("bgm") is None)):
            raise ValueError("Map menu registration mismatch")
        png = archive.read(path)
        signature = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"
        if not png.startswith(signature) or not 24 < len(png) < 65536:
            raise ValueError("Wrong thumbnail PNG")
        width, height = struct.unpack_from(">II", png, 16)
        if (width, height) != (450, 240):
            raise ValueError("Wrong original thumbnail dimensions")
        thumbnail = f"map-thumbnails/{id_}.png"
        files[f"{id_}.png"] = png
        maps.append({"id":id_, "name":name, "thumbnail":thumbnail,
                     "width":width, "height":height, "sha256":sha(png), "random":random})
    return {"schema":"bvn33-map-thumbnails/v1", "sourceSha256":_SOURCE["MAIN"],
            "mapXmlSha256":MAP_XML, "defaultIndex":0, "maps":maps}, files

def read_original(path):
    with path.open("rb") as reader:
        raw = reader.read(_SOURCE["SOURCE_FRAME_SIZE"] + 1)
    if len(raw) != _SOURCE["SOURCE_FRAME_SIZE"]:
        raise ValueError("Wrong original archive size")
    checked(raw, _SOURCE["MAIN"])
    start = _SOURCE["ARCH_START"]
    part = checked(raw[start:start+_SOURCE["ARCH_SIZE"]], _SOURCE["ARCHIVE"])
    with ZipFile(io.BytesIO(part)) as archive:
        return collect(archive)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("original", type=Path)
    parser.add_argument("output", type=Path, help="new private map-thumbnails directory")
    args = parser.parse_args()
    try:
        output = args.output.resolve()
        if output.is_relative_to(Path(__file__).resolve().parents[3]) or output.name != "map-thumbnails":
            raise ValueError("Write thumbnail data in an external map-thumbnails directory")
        manifest, files = read_original(args.original)
        data = (json.dumps(manifest, ensure_ascii=False, separators=(",", ":")) + "\n").encode()
        output.mkdir()
        for name, png in files.items():
            with (output / name).open("xb") as handle:
                handle.write(png)
        with (output / "manifest.json").open("xb") as handle:
            handle.write(data)
        print(sha(data))
    except (ValueError, OSError, KeyError, ElementTree.ParseError) as error:
        sys.exit(str(error))
