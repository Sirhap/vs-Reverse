#!/usr/bin/env python3
"""Derive the original 2P assist board from a verified local BVN 3.3 archive."""
import argparse
import io
import json
from pathlib import Path
import runpy
import sys
from xml.etree import ElementTree
from zipfile import ZipFile

_SOURCE = runpy.run_path(str(Path(__file__).with_name("extract-select-grid.py")))
SOURCE = _SOURCE["MAIN"]
SELECT = _SOURCE["FILES"]["select"]
ASSIST = "1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51"
LAYOUT = "f6f498e143b4363b1deb2fd37b17300ccb4e6f4df139bbd8ac9b17686d60eedf"
sha, checked, pair = (_SOURCE[k] for k in ("sha", "checked", "pair"))

def extract(archive):
    select = ElementTree.fromstring(checked(archive.read("assets/config/select.xml"), SELECT))
    assist = ElementTree.fromstring(checked(archive.read("assets/config/assist.xml"), ASSIST))
    if select.find("stage_setting/layout").attrib != {
        "x":"0", "y":"0", "width":"800", "height":"600", "left":"15", "right":"15", "top":"100", "bottom":"10",
    }:
        raise ValueError("Wrong assist board stage bounds")
    faces = {actor.attrib["id"]: actor for actor in assist.findall("fighter")}
    rows = select.findall("assist_list/row")
    if len(faces) != 37 or len(rows) != 6 or any(len(row.findall("item")) != 10 for row in rows):
        raise ValueError("Wrong assist roster dimensions")
    slots, lines = [], []
    for r, row in enumerate(rows):
        raw_row = row.get("offset")
        rx, ry = pair(raw_row)
        for c, item in enumerate(row.findall("item")):
            id_ = (item.text or "").strip() or None
            raw_cell = item.get("offset")
            cx, cy = pair(raw_cell)
            x, y = 15 + 80*c + rx + cx, 100 + 88*r + ry + cy
            lines.append("\t".join(str(v) for v in (c, r, id_ or "", raw_row or "", raw_cell or "", x, y)))
            slot = {"column":c, "row":r, "id":id_, "x":x, "y":y, "rowOffset":raw_row, "itemOffset":raw_cell}
            if id_:
                actor = faces[id_]
                face = actor.find("face")
                panel = face.get("big_url")
                slot.update(name=actor.attrib["name"], comicType=int(actor.attrib["comic_type"]),
                            tile=face.attrib["url"], panel=panel, random=panel is None)
            slots.append(slot)
    ids = [slot["id"] for slot in slots if slot["id"]]
    if len(ids) != 37 or set(ids) != faces.keys() or sum(slot.get("random", False) for slot in slots) != 3:
        raise ValueError("Wrong assist roster identity")
    checked(("\n".join(lines)+"\n").encode(), LAYOUT)
    if (slots[0]["id"], slots[9]["id"]) != ("kon", "garra"):
        raise ValueError("Wrong default assist slots")
    return {"schema":"bvn33-assist-grid/v1", "sourceSha256":SOURCE, "selectXmlSha256":SELECT,
            "assistXmlSha256":ASSIST, "documentOrderSha256":LAYOUT, "mode":21,
            "columns":10, "rows":6, "defaultSlots":[0,9], "slots":slots}

def load_original(path):
    with path.open("rb") as reader:
        raw = reader.read(_SOURCE["SOURCE_FRAME_SIZE"] + 1)
    if len(raw) != _SOURCE["SOURCE_FRAME_SIZE"]:
        raise ValueError("Wrong original archive size")
    checked(raw, SOURCE)
    start, size = _SOURCE["ARCH_START"], _SOURCE["ARCH_SIZE"]
    checked(raw[start:start+size], _SOURCE["ARCHIVE"])
    with ZipFile(io.BytesIO(raw[start:start+size])) as archive:
        return extract(archive)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("original", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    try:
        output = args.output.resolve()
        if output.is_relative_to(Path(__file__).resolve().parents[3]):
            raise ValueError("Write generated original menu data outside this checkout")
        data = (json.dumps(load_original(args.original), ensure_ascii=False, separators=(",",":"))+"\n").encode()
        with output.open("xb") as handle:
            handle.write(data)
        print(sha(data))
    except (ValueError, OSError, KeyError, ElementTree.ParseError) as error:
        sys.exit(str(error))
