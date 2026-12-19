#!/usr/bin/env python3
"""Copy the exact private BVN 3.3 Rukia gigai combat HUD portrait."""
import argparse
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import runpy
import xml.etree.ElementTree as ET
import zipfile

from PIL import Image

ROOT=runpy.run_path(str(Path(__file__).with_name("export-round-opening-audio.py")))
MEMBER="assets/face/rukia_m.png"
PIN="5111093e2553cc32d62affcc66b831eb07f1a6d482010b7be47342b355896c62"


def export(main,out):
    raw=main.read_bytes()
    if sha256(raw).hexdigest()!=ROOT["MAIN_SHA"]:
        raise ValueError("wrong canonical BVN 3.3 archive")
    if out.resolve().is_relative_to(Path(__file__).resolve().parents[3]):
        raise ValueError("private output required outside repository")
    with zipfile.ZipFile(BytesIO(raw[526923:526923+65699574])) as original:
        config=original.read("assets/config/fighter.xml")
        fighter=ET.fromstring(config).find("./fighter[@id='rukia']")
        if (fighter is None or fighter.get("comic_type")!="0" or
            fighter.find("file").attrib!={"url":"assets/fighter/rukia.swf","startFrame":"1"} or
            fighter.find("face").get("bar_url")!=MEMBER):
            raise ValueError("wrong original Rukia gigai combat portrait declaration")
        png=original.read(MEMBER)
    if len(png)!=2498 or sha256(png).hexdigest()!=PIN:
        raise ValueError("wrong original combat portrait bytes")
    with Image.open(BytesIO(png)) as decoded:
        image=decoded.convert("RGBA")
        if decoded.format!="PNG" or image.size!=(102,64) or image.getchannel("A").getextrema()!=(255,255):
            raise ValueError("wrong original combat portrait geometry or alpha")
        pixel_sha=sha256(image.tobytes()).hexdigest()
    out.mkdir(mode=0o700,parents=True,exist_ok=True)
    saved=out/"portrait-rukia.png"
    saved.write_bytes(png)
    if saved.read_bytes()!=png:
        raise ValueError("private copy differs from original member")
    with Image.open(saved) as independent:
        if sha256(independent.convert("RGBA").tobytes()).hexdigest()!=pixel_sha:
            raise ValueError("private decoded pixels differ from original")
    manifest={"schema":"bvn33-rukia-gigai-fight-portrait/v1",
              "source":{"mainSha256":ROOT["MAIN_SHA"],"fighterXml":"assets/config/fighter.xml",
                        "fighterXmlSha256":sha256(config).hexdigest(),"fighterId":"rukia",
                        "startFrame":1,"actorId":499,"comicType":0},
              "asset":{"id":"portrait-rukia","file":saved.name,"member":MEMBER,"byteLength":len(png),
                       "sha256":PIN,"rgbaSha256":pixel_sha,"width":102,"height":64,"origin":{"x":0,"y":0}},
              "hud":{"maskSymbol":113,"maskedLayers":["portrait-back","portrait-rukia"],
                     "unmaskedTopLayer":"portrait-edge"}}
    path=out/"manifest.json"
    path.write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf8")
    print(sha256(path.read_bytes()).hexdigest())


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main",type=Path)
    parser.add_argument("output",type=Path)
    args=parser.parse_args()
    export(args.main,args.output)
