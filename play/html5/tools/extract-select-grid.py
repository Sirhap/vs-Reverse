#!/usr/bin/env python3
"""Extract original character/assist configuration metadata, not game media."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import re
import sys
from xml.etree import ElementTree
from zipfile import ZipFile

MAIN="5ddf9410af93872c2b988af81e2580d466cc0f87d5e885198687f129cc00ba3e"
ARCHIVE="ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14"
SOURCE_FRAME_SIZE=69_431_196
ARCH_START,ARCH_SIZE=526_923,65_699_574
FILES={"select":"fa8118962bc072d2dd83dcaa33aee0328b14876e2812c7304e713d0316dcd943",
       "fighter":"b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624"}
GRID_SHA="5fca006df2f2dd5cc1cae5d88554b2555881e104f89978533d169fd43354f401"
def sha(data): return hashlib.sha256(data).hexdigest()
def checked(raw,pin):
    if sha(raw)!=pin: raise ValueError("Unverified original select source")
    return raw
def pair(text):
    if text is None:return (0,0)
    if not re.fullmatch(r"-?\d+,-?\d+",text):raise ValueError("Invalid authored source offset")
    return tuple(map(int,text.split(",")))
def extract(z):
    select=ElementTree.fromstring(checked(z.read("assets/config/select.xml"),FILES["select"]))
    roster=ElementTree.fromstring(checked(z.read("assets/config/fighter.xml"),FILES["fighter"]))
    ids={row.attrib["id"]:row for row in roster.findall("fighter")}
    layout=select.find("stage_setting/layout")
    if layout is None or {k:int(v) for k,v in layout.attrib.items()} != {
        "x":0,"y":0,"width":800,"height":600,"left":15,"right":15,"top":100,"bottom":10
    }: raise ValueError("Invalid verified select stage layout")
    lines=[]
    slots=[]
    for ir,row in enumerate(select.findall("char_list/row")):
        iraw=row.get("offset")
        rx,ry=pair(iraw)
        for ic,item in enumerate(row.findall("item")):
            identifier=(item.text or "").strip() or None
            craw=item.get("offset")
            cx,cy=pair(craw)
            x3,y3=45+240*ic+3*(rx+cx),300+220*ir+3*(ry+cy)
            lines.append("\t".join(str(v) for v in [ic,ir,identifier or "",iraw or "",craw or "",x3,y3]))
            slot={"column":ic,"row":ir,"id":identifier,"x":x3/3,"y":y3/3,"rowOffset":iraw,"itemOffset":craw}
            if identifier:
                char=ids[identifier]
                face=char.find("face")
                slot.update(name=char.attrib["name"],comicType=int(char.get("comic_type","-1")),
                    tile=face.get("url"),panel=face.get("big_url"),random=face.get("big_url") is None)
            slots.append(slot)
    if len(slots)!=70 or sum(s["id"] is None for s in slots)!=19 or sum(s.get("random",False) for s in slots)!=3:
        raise ValueError("Wrong stock roster")
    checked(("\n".join(lines)+"\n").encode(), GRID_SHA)
    if (slots[0]["id"],slots[9]["id"])!=("ichigo","naruto"):
        raise ValueError("Wrong default players")
    return {"schema":"bvn33-select-grid/v1","sourceSha256":MAIN,"mode":21,
            "columns":10,"rows":7,"documentOrderSha256":GRID_SHA,"defaultSlots":[0,9],"slots":slots}
def load_original(path):
    with path.open("rb") as fh: raw=fh.read(SOURCE_FRAME_SIZE+1)
    if len(raw)!=SOURCE_FRAME_SIZE: raise ValueError("Invalid original SWF size")
    checked(raw,MAIN)
    archived=checked(raw[ARCH_START:ARCH_START+ARCH_SIZE],ARCHIVE)
    with ZipFile(io.BytesIO(archived)) as z:return extract(z)
if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("original",type=Path)
    parser.add_argument("output",type=Path)
    args=parser.parse_args()
    try:
        output=args.output.resolve()
        if output.is_relative_to(Path(__file__).resolve().parents[3]):
            raise ValueError("Write generated original menu data outside this checkout")
        data=(json.dumps(load_original(args.original),ensure_ascii=False,separators=(",",":"))+"\n").encode()
        with output.open("xb") as handle: handle.write(data)
        print(sha(data))
    except (ValueError, OSError, KeyError, ElementTree.ParseError) as error:
        sys.exit(str(error))
