#!/usr/bin/env python3
"""Read only BVN 3.3's original mode-21 load queue labels and BGM choices."""
import argparse
import io
import json
from pathlib import Path
import runpy
from xml.etree import ElementTree
from zipfile import ZipFile

source = runpy.run_path(str(Path(__file__).with_name("extract-select-grid.py")))


def catalog(path):
    with path.open("rb") as handle:
        raw = handle.read(source["SOURCE_FRAME_SIZE"] + 1)
    checked = source["checked"]
    checked(raw, source["MAIN"])
    start, size = source["ARCH_START"], source["ARCH_SIZE"]
    with ZipFile(io.BytesIO(checked(raw[start:start + size], source["ARCHIVE"]))) as archive:
        fighter_sha = source["FILES"]["fighter"]
        map_sha = "50d035869529ebfb1701ef4b2b3999aade13972ca7e9de9772691aee34e9a475"
        data = {}
        for key, digest in (("fighter", fighter_sha), ("map", map_sha)):
            rows = ElementTree.fromstring(checked(archive.read(f"assets/config/{key}.xml"), digest))
            table = {}
            for row in rows:
                ident, name = row.attrib["id"], row.attrib["name"]
                if ident in table:
                    raise ValueError("Duplicate original loading item")
                voice = row.find("bgm")
                record = {"name": name}
                if voice is not None and voice.get("url"):
                    record["bgm"] = voice.attrib["url"]
                    if key == "fighter":
                        record["bgmRate"] = int(voice.get("rate", "0")) / 100
                table[ident] = record
            data[key] = table
    return {"schema": "bvn33-stock-loading-catalog/v1", "fighterModel": data["fighter"], "mapModel": data["map"]}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("original", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    output = args.output.resolve()
    if output.is_relative_to(Path(__file__).resolve().parents[3]):
        parser.error("Use a private output directory outside the checkout")
    output.parent.mkdir(parents=True, exist_ok=True)
    raw = (json.dumps(catalog(args.original), ensure_ascii=False, separators=(",", ":")) + "\n").encode()
    with output.open("xb") as handle:
        handle.write(raw)
    print(source["sha"](raw))
