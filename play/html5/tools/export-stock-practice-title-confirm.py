#!/usr/bin/env python3
"""Reproduce the original font1 ConfrimUI title and answer bitmaps privately."""
import argparse
from io import BytesIO
import json
from pathlib import Path
import runpy
import xml.etree.ElementTree as ET
import zipfile
from PIL import Image

FONT=runpy.run_path(str(Path(__file__).with_name("export-stock-update-font.py")))
WORDS=(("BACK TITLE","back-title.png",198),("YES","yes.png",68),("NO","no.png",63))


def export(main,out):
    raw=FONT["pinned"](main.read_bytes(),FONT["MAIN_SHA"],"original SWF")
    if out.resolve().is_relative_to(Path(__file__).resolve().parents[3]):
        raise ValueError("private output required outside repository")
    start=FONT["ZIP_OFFSET"]
    with zipfile.ZipFile(BytesIO(raw[start:start+FONT["ZIP_SIZE"]])) as original:
        xml=FONT["pinned"](original.read("assets/font/font1.xml"),FONT["XML_SHA"],"font XML")
        png=FONT["pinned"](original.read("assets/font/font1.png"),FONT["PNG_SHA"],"font atlas")
    rows=[{k:int(v) for k,v in e.attrib.items()} for e in ET.fromstring(xml).findall("chars/char")]
    chars={row["id"]:row for row in rows}
    height=max(row["height"] for row in rows)
    minimum_y=min(row["yoffset"] for row in rows)
    with Image.open(BytesIO(png)) as img:
        atlas=img.convert("RGBA")
    if (atlas.size,height,minimum_y)!=((316,316),44,10):
        raise ValueError("unexpected original font1 metric")
    chars[32]={"x":0,"y":0,"width":10-FONT["CHAR_GAP"],"height":0,"yoffset":minimum_y}
    if ord("?") in chars:
        raise ValueError("unexpected source question-mark glyph")
    out.mkdir(mode=0o700,parents=True,exist_ok=True)
    records={}
    for label,name,width in WORDS:
        image=FONT["compose"](atlas,chars,label,height,minimum_y)
        if image.size!=(width,height) or not image.getbbox():
            raise ValueError("unexpected original ConfrimUI word metrics")
        dst=out/name
        image.save(dst,compress_level=9)
        with Image.open(dst) as reloaded:
            if reloaded.convert("RGBA").tobytes()!=image.tobytes():
                raise ValueError("lossless confirm bitmap copy differs")
        records[label]={"name":name,"width":width,"height":height,"sha256":FONT["sha"](dst.read_bytes()),
                        "rgbaSha256":FONT["sha"](image.tobytes())}
    manifest={"schema":"bvn33-stock-practice-title-confirm-font/v1",
              "source":{"mainSha256":FONT["MAIN_SHA"],"fontXmlSha256":FONT["XML_SHA"],"fontPngSha256":FONT["PNG_SHA"],
                        "charGap":FONT["CHAR_GAP"],"offsetY":FONT["OFFSET_Y"],"spaceAdvance":10},
              "requestedTitle":"BACK TITLE?","visibleTitle":"BACK TITLE","words":records}
    data=(json.dumps(manifest,indent=2)+"\n").encode()
    (out/"manifest.json").write_bytes(data)
    print(FONT["sha"](data))


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main",type=Path)
    parser.add_argument("output",type=Path)
    args=parser.parse_args()
    export(args.main,args.output)
