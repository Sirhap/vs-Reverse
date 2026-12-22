#!/usr/bin/env python3
"""Export genuine BVN 3.3 Kon F69 owner's buff visual clips, not buff logic."""
import argparse
from hashlib import sha256
import json
import math
from pathlib import Path
import runpy
import struct
import tempfile
import xml.etree.ElementTree as ET

from PIL import Image

HERE=Path(__file__).resolve()
base=runpy.run_path(str(HERE.with_name("export-stock-kon-effects.py")))
fx,select=base["fx"],base["selection"]
require=base["require"]
swf=select["_swf"]
SCHEMA="bvn33-stock-kon-owner-buff-fx/v1"
ORIGINALS={
    "grant":{
        "symbol":159,"class":"xg_buff_effect_power","projection":4200,"cols":4,
        "source":tuple(i for i in range(143,158,2) for _ in range(2))+(None,),
        "spriteSha":"79c1bee8e0173ee790f147cf4efe258af60a83bd2b89ed37143ec32c03a72235",
        "matrix":(16798,0,0,16798,-1099,-2620),"rgb":(255,-255,-255,0),
        "projectedPixels":"bd84d1f3acf1914f44684204a444753e2dabfa24245c7081d0a2f8ce99ca558d",
    },
    "sustain":{
        "symbol":141,"class":"xg_buff_power","projection":4250,"cols":2,
        "source":tuple(i for i in range(133,140,2) for _ in range(2)),
        "spriteSha":"411ba23c7e5df4412787a5a169601c304bbe1ec1f220133368b551c775f43fb8",
        "matrix":(11419,0,0,8912,-650,-218),"rgb":(255,-177,-251,0),
        "projectedPixels":"3491e30fa912b43bb35c94dd50321972f9220569c4049b60d46b1f09d8e5c13b",
    },
}


def sprite_cache(items,spec):
    sprite,*_=fx["definition"](items,39,spec["symbol"])
    require(fx["sha"](sprite)==spec["spriteSha"] and fx["u16"](sprite,2)==len(spec["source"]),
            "buff effect sprite identity changed")
    all_frames=[]
    current=None
    for kind,p,*_ in fx["tags"](sprite,4):
        if kind==26:
            if current is None and p[:3]==b"\x0e\x01\x00":
                current=p
            else:
                require(current is not None and p[:3]==b"\x03\x01\x00" and len(p)==5,
                        "unexpected original buff placement change")
                current=current[:3]+p[3:5]+current[5:]
        elif kind==28:
            require(p==b"\x01\x00" and current is not None,"unexpected removed visual depth")
            current=None
        elif kind==1:
            all_frames.append(current)
        else:
            require(kind in (0,45),"unexpected source buff sound or frame label")
    require(tuple(fx["u16"](p,3) if p else None for p in all_frames)==spec["source"],
            "unexpected buff cel sequence")
    mat, pos=swf["matrix"](all_frames[0],5)
    cx, end=swf["color_transform"](all_frames[0],pos)
    require(mat==spec["matrix"] and cx==((256,256,256,256),spec["rgb"]) and end==len(all_frames[0]),
            "unexpected buff registration or local color treatment")
    cache=all_frames[:-1]
    return cache,list(dict.fromkeys(cache))


def project(raw,body,items,frames,specs=ORIGINALS):
    tags=[]
    ids=[]
    tag=fx["raw_tag"]
    for kind,(_,cells) in frames.items():
        for j,p in enumerate(cells):
            symbol=specs[kind]["projection"]+j
            require(not any(k==39 and fx["u16"](d)==symbol for k,d,*_ in items),
                    "offline projection Sprite ID collision")
            body1=struct.pack("<HH",symbol,1)+tag(26,p)+tag(1)+tag(0)
            ids.append(symbol)
            tags.append(tag(39,body1))
    require(items[-1][0]==0,"expected original End tag")
    end=items[-1][2]
    graph=body[:end]+b"".join(tags)+body[end:]
    return b"FWS"+raw[3:4]+struct.pack("<I",len(graph)+8)+graph,ids


def make_atlas(folder,kind,items,cache,cels,specs=ORIGINALS):
    spec=specs[kind]
    digest=sha256()
    all_images=[]
    rows=[]
    for n,placement in enumerate(cels):
        x,y,bw,bh=fx["affine_bounds"](items,[placement])
        w,h=int(bw),int(bh)
        foldername=f"DefineSprite_{spec['projection']+n}"
        svg=ET.parse(folder/"svg"/foldername/"1.svg").getroot()
        naturalW=float(svg.get("width")[:-2])
        naturalH=float(svg.get("height")[:-2])
        # FFDec narrows the continuous SWF affine bounds to whole twips in
        # the offline pixel render. Retain the authored and raster offsets.
        narrowedX,narrowedY=(math.trunc(axis*20 + (1e-10 if axis>=0 else -1e-10))/20 for axis in (x,y))
        require(list(svg)[0].get("transform")==f"matrix(1.0, 0.0, 0.0, 1.0, {-narrowedX}, {-narrowedY})" and
                abs(naturalW-bw)<0.06 and abs(naturalH-bh)<0.06, "FFDec source geometry drift")
        with Image.open(folder/"png"/foldername/"1.png") as src:
            image=src.convert("RGBA")
        require(image.size==(math.ceil(naturalW),math.ceil(naturalH)) and min(w,h)>0,
                "FFDec projected effect extent mismatch")
        image=image.crop((0,0,w,h))  # AS3 BitmapData int dimensions.
        pixels=image.tobytes()
        require(image.getbbox(),"unexpected blank owner buff cel")
        digest.update(pixels)
        all_images.append(image)
        rows.append({"sourceFrame":cache.index(placement)+1,"shapeId":fx["u16"](placement,3),
                     "sw":w,"sh":h,"x":x,"y":y,"rasterX":narrowedX,"rasterY":narrowedY,
                     "sourceWidth":bw,"sourceHeight":bh,"rgbaSha256":fx["sha"](pixels)})
    require(digest.hexdigest()==spec["projectedPixels"],"original owner buff pixel sequence changed")
    cols=spec["cols"]
    strideX,strideY=max(i.width for i in all_images)+2,max(i.height for i in all_images)+2
    atlas=Image.new("RGBA",(cols*strideX,((len(cels)+cols-1)//cols)*strideY))
    for n,(row,image) in enumerate(zip(rows,all_images)):
        sx,sy=1+n%cols*strideX,1+n//cols*strideY
        atlas.paste(image,(sx,sy))
        require(atlas.crop((sx,sy,sx+image.width,sy+image.height)).tobytes()==image.tobytes(),
                "owner buff packing changed pixel values")
        row.update(sx=sx,sy=sy)
    return atlas,rows


def export(effect,ffdec,dest,java,*,specs=ORIGINALS,schema=SCHEMA,trigger=("konSourceTriggerFrame",69)):
    dest=dest.resolve()
    require(not dest.is_relative_to(HERE.parents[3]) and not dest.exists(),
            "use a new private output directory outside source control")
    require(fx["sha"](ffdec.read_bytes())==base["FFDEC"],"use the verified FFDec 26.6.0 jar")
    raw,body,items=fx["unpack_source"](effect)
    names=select["symbol_class"]([(tag,p) for tag,p,*_ in items])
    require(all(names[spec["class"]]==spec["symbol"] for spec in specs.values()),"wrong stock owner buff classes")
    frames={key:sprite_cache(items,spec) for key,spec in specs.items()}
    graph,ids=project(raw,body,items,frames,specs)
    results={}
    with tempfile.TemporaryDirectory(prefix="bvn-kon-owner-buff-") as tmp:
        root=Path(tmp)
        clip=root/"projections.swf"
        clip.write_bytes(graph)
        for ext in ("png","svg"):
            base["render"](ffdec,clip,root/ext,ids,ext,java)
        for key,(cache,cels) in frames.items():
            results[key]=make_atlas(root,key,items,cache,cels,specs)
    dest.mkdir(mode=0o700)
    effects={}
    for key,(image,rows) in results.items():
        spec=specs[key]
        cache,cels=frames[key]
        sustain=key=="sustain"
        p=dest/(key+".png")
        image.save(p,optimize=False,compress_level=9)
        effects[key]={
            "symbolId":spec["symbol"],"className":spec["class"],"sourceFrameCount":len(spec["source"]),
            "frameCells":[cels.index(i) for i in cache],"lastVisibleSourceFrame":len(cache)-1,
            "firstAnimateRepeatsFirstVisible":True,"loopPeriod":len(cache)-1 if sustain else None,
            "removeAtAnimateCallback":None if sustain else len(cache),
            "blendMode":"add","sound":None,"targetTint":None,"playerLayer":True,"defaultSmoothing":False,
            "anchor":"owner-live-position" if sustain else "owner-position-at-grant",
            "facing":"owner-facing-at-grant" if sustain else "right",
            "lifetime":"remove-on-effect-render-when-owner-buff-finished" if sustain else "authored-one-shot",
            "art":{"path":p.name,"width":image.width,"height":image.height,"sha256":fx["sha"](p.read_bytes()),
                   "cells":rows},
        }
    manifest={"schema":schema,"source":{"effectSha256":fx["EFFECT_SHA"],"ffdecJarSha256":base["FFDEC"]},
              trigger[0]:trigger[1],"effectFpsDefault":30,"effects":effects}
    data=(json.dumps(manifest,indent=2)+"\n").encode()
    (dest/"manifest.json").write_bytes(data)
    return fx["sha"](data)


if __name__=="__main__":
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument("source",type=Path)
    cli.add_argument("ffdec",type=Path)
    cli.add_argument("output",type=Path)
    cli.add_argument("--java",default="java")
    opts=cli.parse_args()
    print(export(opts.source,opts.ffdec,opts.output,opts.java))
