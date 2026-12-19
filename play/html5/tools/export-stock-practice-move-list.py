#!/usr/bin/env python3
"""Copy the exact private BVN 3.3 embedded MoveList bitmap and original BACK word."""
import argparse
from io import BytesIO
import json
from pathlib import Path
import runpy
import xml.etree.ElementTree as ET
import zipfile
from PIL import Image

FONT=runpy.run_path(str(Path(__file__).with_name("export-stock-update-font.py")))
ROOT=runpy.run_path(str(Path(__file__).with_name("export-round-opening-audio.py")))
NAME="movelist_jpg$3c22acb3cd853a5c0e8a636f154cc1bd-1736392622"
SYMBOL=2219
JPEG="03b220462169ce055d61f2fd0c34f0510bf47d9717bce4c1d319e8e3ce3ed58e"
RGBA="5ae134be76b1c0af7b5c15f681aa379561b205774fef9703bebcb621f649c86f"


def export(main,out):
    raw=FONT["pinned"](main.read_bytes(),FONT["MAIN_SHA"],"original main SWF")
    if out.resolve().is_relative_to(Path(__file__).resolve().parents[3]):
        raise ValueError("private output required outside repository")
    body=raw[8:]
    tags=list(ROOT["tags"](body,ROOT["root_tag_start"](body)))
    matches=[]
    for kind,data in tags:
        if kind!=76:
            continue
        at=2
        for _ in range(ROOT["u16"](data)):
            symbol=ROOT["u16"](data,at)
            end=data.index(0,at+2)
            name=data[at+2:end].decode("utf8")
            at=end+1
            if name==NAME:
                matches.append(symbol)
    if matches!=[SYMBOL]:
        raise ValueError("wrong original MoveList SymbolClass")
    jpeg=FONT["pinned"](ROOT["definition"](tags,21,SYMBOL)[2:],JPEG,"MoveList DefineBitsJPEG2")
    with Image.open(BytesIO(jpeg)) as img:
        rgba=img.convert("RGBA")
        if len(jpeg)!=350910 or img.format!="JPEG" or img.mode!="RGB" or img.size!=(800,600):
            raise ValueError("wrong original MoveList JPEG geometry")
        FONT["pinned"](rgba.tobytes(),RGBA,"MoveList decoded RGBA")
    start=FONT["ZIP_OFFSET"]
    with zipfile.ZipFile(BytesIO(raw[start:start+FONT["ZIP_SIZE"]])) as original:
        xml=FONT["pinned"](original.read("assets/font/font1.xml"),FONT["XML_SHA"],"font XML")
        png=FONT["pinned"](original.read("assets/font/font1.png"),FONT["PNG_SHA"],"font atlas")
    rows=[{k:int(v) for k,v in e.attrib.items()} for e in ET.fromstring(xml).findall("chars/char")]
    chars={r["id"]:r for r in rows}
    with Image.open(BytesIO(png)) as img:
        atlas=img.convert("RGBA")
    height=max(r["height"] for r in rows)
    min_y=min(r["yoffset"] for r in rows)
    if (atlas.size,height,min_y)!=((316,316),44,10):
        raise ValueError("wrong original font1 metrics")
    back=FONT["compose"](atlas,chars,"BACK",height,min_y)
    if back.size!=(103,44) or not back.getbbox():
        raise ValueError("wrong original BACK dimensions")
    out.mkdir(mode=0o700,parents=True,exist_ok=True)
    (out/"move-list.jpg").write_bytes(jpeg)
    p=out/"back.png"
    back.save(p,compress_level=9)
    manifest={"schema":"bvn33-stock-practice-move-list/v1",
              "source":{"mainSha256":FONT["MAIN_SHA"],"characterId":SYMBOL,"tag":21,"symbolClass":NAME,
                        "fontXmlSha256":FONT["XML_SHA"],"fontPngSha256":FONT["PNG_SHA"]},
              "image":{"name":"move-list.jpg","byteLength":len(jpeg),"width":800,"height":600,
                       "sha256":JPEG,"rgbaSha256":RGBA,"x":0,"y":0},
              "back":{"name":"back.png","label":"BACK","width":103,"height":44,"sha256":FONT["sha"](p.read_bytes()),
                      "rgbaSha256":FONT["sha"](back.tobytes())}}
    payload=(json.dumps(manifest,indent=2)+"\n").encode()
    (out/"manifest.json").write_bytes(payload)
    print(FONT["sha"](payload))


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main",type=Path)
    parser.add_argument("output",type=Path)
    args=parser.parse_args()
    export(args.main,args.output)
