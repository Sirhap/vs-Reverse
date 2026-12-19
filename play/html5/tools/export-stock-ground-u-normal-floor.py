#!/usr/bin/env python3
"""Export original BVN 3.3 type-0 floor impact #543, art only."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import runpy
import subprocess
import tempfile
import xml.etree.ElementTree as ET

from PIL import Image

HERE = Path(__file__).resolve()
FX = runpy.run_path(str(HERE.with_name("export-naruto-guard-effects.py")))
CLASS = "XG_hitfloor"
SYMBOL = 543
SPRITE = "6c0bd3b1cf281e0b3cefc4f129ab7a2c5db72da3860f602f7e325bd70da3275f"
FFDEC = "3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3"
EXPECTED = [534,534,536,536,538,538,538,540,540,540,542,542,542]
BOUNDS = (-91.73662643432617,-73.53624725341797,184.77859497070312,86.13739013671875)
W,H = 184,86


def require(ok, error):
    if not ok:
        raise ValueError(error)


def export(effect, ffdec, out):
    require(not out.resolve().is_relative_to(HERE.parents[3]) and not out.exists(),
            "choose a new private destination")
    require(sha256(ffdec.read_bytes()).hexdigest()==FFDEC,"use verified FFDec")
    raw, _, items=FX["unpack_source"](effect)
    sprite,*_=FX["definition"](items,39,SYMBOL)
    require(sha256(sprite).hexdigest()==SPRITE and FX["u16"](sprite,2)==13,"invalid source sprite")
    binding=runpy.run_path(str(HERE.with_name("export-stock-character-select.py")))["symbol_class"]
    require(binding([(k,p) for k,p,*_ in items]).get(CLASS)==SYMBOL,"wrong source linkage")
    frames=[]
    placement=None
    for kind,payload,*_ in FX["tags"](sprite,4):
        if kind==26:
            if placement is None:
                require(payload[:3]==b"\x06\x01\x00","bad initial placement")
                placement=payload
            else:
                require(payload[:3]==b"\x03\x01\x00" and len(payload)==5,"bad replacement placement")
                placement=placement[:3]+payload[3:5]+placement[5:]
            require(FX["affine_bounds"](items,[placement])==BOUNDS,"original #543 bounds drift")
        elif kind==1:
            require(placement is not None,"source frame is empty")
            frames.append(FX["u16"](placement,3))
        elif kind not in (0,45):
            raise ValueError("unexpected #543 tag")
    require(frames==EXPECTED,"original #543 shape schedule changed")
    unique=list(dict.fromkeys(frames))
    page=Image.new("RGBA",((W+2)*len(unique),H+2))
    rows, hashes=[],{}
    with tempfile.TemporaryDirectory(prefix="stock-ground-u-normal-floor-") as tmp:
        root=Path(tmp)
        for ext in ("png","svg"):
            result=subprocess.run(["java","-Djava.awt.headless=true","-jar",str(ffdec),"-selectid",str(SYMBOL),
                "-zoom","1","-format","sprite:"+ext,"-export","sprite",str(root/ext),str(effect)],
                capture_output=True,text=True,check=True,timeout=90)
            require("v.26.6.0" in result.stdout and "Export finished." in result.stdout,"source renderer failed")
        clip=f"DefineSprite_{SYMBOL}_{CLASS}"
        for frame,shape in enumerate(frames,1):
            svg=ET.parse(root/"svg"/clip/f"{frame}.svg").getroot()
            require(svg.get("width")=="184.7px" and svg.get("height")=="86.1px" and
                list(svg)[0].get("transform")=="matrix(1.0, 0.0, 0.0, 1.0, 91.7, 73.5)",
                "FFDec source crop registration changed")
            with Image.open(root/"png"/clip/f"{frame}.png") as image:
                require(image.mode=="RGBA" and image.size==(185,87),"unexpected FFDec source raster")
                crop=image.crop((0,0,W,H))
            rgba=sha256(crop.tobytes()).hexdigest()
            require(crop.getbbox() is not None,"original floor frame unexpectedly blank")
            if shape in hashes:
                require(hashes[shape]==rgba,"repeated authored floor pixels changed")
                continue
            hashes[shape]=rgba
            sx,sy=1+(W+2)*len(rows),1
            page.paste(crop,(sx,sy))
            rows.append(dict(sourceFrame=frame,shape=shape,sx=sx,sy=sy,sw=W,sh=H,x=BOUNDS[0],y=BOUNDS[1],
                rgbaSha256=rgba))
    out.mkdir(mode=0o700)
    png=out/"floor.png"
    page.save(png,optimize=False,compress_level=9)
    data=png.read_bytes()
    manifest=dict(schema="bvn33-stock-ground-u-normal-floor/v1",sourceSha256=sha256(raw).hexdigest(),
        spriteSha256=SPRITE,ffdecSha256=FFDEC,symbol=SYMBOL,className=CLASS,blendMode="normal",
        path=png.name,width=page.width,height=page.height,byteLength=len(data),sha256=sha256(data).hexdigest(),
        sourceFrameCount=13,removeAtAnimateCallback=12,frameCells=[unique.index(s) for s in frames[:-1]],cells=rows)
    raw=(json.dumps(manifest,sort_keys=True,separators=(",",":"))+"\n").encode()
    (out/"manifest.json").write_bytes(raw)
    print(sha256(raw).hexdigest())


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    for arg in ("effect","ffdec","out"):
        parser.add_argument(arg,type=Path)
    args=parser.parse_args()
    export(args.effect,args.ffdec,args.out)
