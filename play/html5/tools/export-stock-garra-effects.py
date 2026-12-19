#!/usr/bin/env python3
"""Export original #679 Type-5 hit and #776 Naruto-assist portal for private native use."""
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
bundle=runpy.run_path(str(HERE.with_name("export-stock-kon-effects.py")))
fx,select,require=bundle["fx"],bundle["selection"],bundle["require"]
swf=select["_swf"]
SCHEMA="bvn33-stock-garra-effects/v1"
EFFECTS={
    "hit-type5":{
        "symbol":679,"class":"XG_mfdjx","sound":(6,"snd_mfdjx"),"projection":4400,"columns":3,
        "spriteSha":"64dbdc63fd1b0eb60efafc4bf2812f6ef94fde3081eec5814ebbd0fd01cd30d4",
        "rgbaSha":"6c838ede1736de7cc75f4c540de8881f6e946b1f65241ba5eb8f3aba4fc99a0e",
        "source":tuple(i for i in range(636,651,2) for _ in range(2))+(None,),
    },
    "naruto-portal":{
        "symbol":776,"class":"XG_fz_naruto_mc","sound":(10,"snd_fz"),"projection":4450,"columns":3,
        "spriteSha":"01feeb5d144b06ba104a8248af1643d1627509a716e4bf317b1b87e5ad91f580",
        "rgbaSha":"3e27d51178e3044c174ca417903b28ec1414ea6375ce6d490a7410cad3514795",
        "source":tuple(i for i in range(767,776,2) for _ in range(2))+(None,None),
    },
}


def verify_and_cache(items,mode):
    spec=EFFECTS[mode]
    source,*_=fx["definition"](items,39,spec["symbol"])
    require(fx["sha"](source)==spec["spriteSha"] and fx["u16"](source,2)==len(spec["source"]),
            "unexpected original hit or portal effect identity")
    placements=[]
    active=None
    for kind,p,*_ in fx["tags"](source,4):
        if kind==26:
            if active is None and p[:3] in (b"\x06\x01\x00",b"\x0e\x01\x00"):
                active=p
            elif active is not None and p[:3]==b"\x0d\x01\x00" and mode=="hit-type5" and len(placements)==1:
                # F2 moves existing shape #636 with a new matrix and color.
                active=b"\x0e"+p[1:3]+active[3:5]+p[3:]
            else:
                require(active is not None and p[:3]==b"\x03\x01\x00" and len(p)==5,
                        "unexpected layered or moving effects source placement")
                active=active[:3]+p[3:5]+active[5:]
        elif kind==28:
            require(active is not None and p==b"\x01\x00","unexpected removed depth")
            active=None
        elif kind==1:
            placements.append(active)
        else:
            require(kind in (0,45),"unexpected source effect script, label or cue")
    require(tuple(fx["u16"](p,3) if p else None for p in placements)==spec["source"],
            "unexpected original clip frame/blank cadence")
    for i,p in enumerate(placements):
        if not p:continue
        mat,off=swf["matrix"](p,5)
        if mode=="hit-type5":
            color,end=swf["color_transform"](p,off)
            expected=((45875,0,0,45875,-2005,-1997),((256,256,256,205),(-82,110,255,0))) if not i else (
                (58523,0,0,58523,-2545,-2537),((256,256,256,230),(-255,50,255,0)))
            require((mat,color)==expected and end==len(p),"unexpected Type-5 local alpha, scale, color or translation")
        else:
            require(mat==swf["IDENTITY"] and off==len(p),"unexpected Naruto portal source local transform")
    recipe=placements[:-1]
    return recipe,list(dict.fromkeys(p for p in recipe if p is not None))


def static_projections(raw,body,items,tracks):
    tag=fx["raw_tag"]
    more=[]
    ids=[]
    for mode,(_,cells) in tracks.items():
        for i,place in enumerate(cells):
            id=EFFECTS[mode]["projection"]+i
            require(not any(k==39 and fx["u16"](d)==id for k,d,*_ in items),"collision in temporary offline clip IDs")
            ids.append(id)
            more.append(tag(39,struct.pack("<HH",id,1)+tag(26,place)+tag(1)+tag(0)))
    require(items[-1][0]==0,"expected canonical source root End")
    end=items[-1][2]
    offline=body[:end]+b"".join(more)+body[end:]
    return b"FWS"+raw[3:4]+struct.pack("<I",len(offline)+8)+offline,ids


def pack_cells(root,items,mode,cache,cells):
    spec=EFFECTS[mode]
    all_raster=sha256()
    rows=[]
    sources=[]
    for i,placement in enumerate(cells):
        x,y,affineW,affineH=fx["affine_bounds"](items,[placement])
        w,h=int(affineW),int(affineH)  # EffectVO BitmapData constructor int extent.
        key=f"DefineSprite_{spec['projection']+i}"
        vector=ET.parse(root/"svg"/key/"1.svg").getroot()
        naturalW=float(vector.get("width")[:-2])
        naturalH=float(vector.get("height")[:-2])
        require(list(vector)[0].get("transform")==f"matrix(1.0, 0.0, 0.0, 1.0, {-x}, {-y})" and
                abs(naturalW-affineW)<0.055 and abs(naturalH-affineH)<0.055,
                "independent FFDec capture registration inconsistent with source affine bounds")
        with Image.open(root/"png"/key/"1.png") as image:
            rgba=image.convert("RGBA")
        require(rgba.size==(math.ceil(naturalW),math.ceil(naturalH)) and rgba.width>=w and rgba.height>=h,
                "unexpected effect cell source extent")
        cell=rgba.crop((0,0,w,h))
        require(cell.getbbox(),"unexpected blank nonterminal source effect cell")
        pixels=cell.tobytes()
        all_raster.update(pixels)
        sources.append(cell)
        rows.append({"sourceFrame":cache.index(placement)+1,"shapeId":fx["u16"](placement,3),
                     "sw":w,"sh":h,"x":x,"y":y,"affineWidth":affineW,"affineHeight":affineH,
                     "rgbaSha256":fx["sha"](pixels)})
    require(all_raster.hexdigest()==spec["rgbaSha"],"native projected hit/portal original pixels differ")
    cols=spec["columns"]
    stepX,stepY=max(i.width for i in sources)+2,max(i.height for i in sources)+2
    atlas=Image.new("RGBA",(cols*stepX,((len(cells)+cols-1)//cols)*stepY))
    for j,(row,image) in enumerate(zip(rows,sources)):
        sx,sy=j%cols*stepX+1,j//cols*stepY+1
        atlas.paste(image,(sx,sy))
        require(atlas.crop((sx,sy,sx+image.width,sy+image.height)).tobytes()==image.tobytes(),
                "packed source effect changed pixel data")
        row.update(sx=sx,sy=sy)
    return atlas,rows


def export(effect,ffdec,dest,java="java"):
    dest=dest.resolve()
    require(not dest.is_relative_to(HERE.parents[3]) and not dest.exists(),
            "use a new private output directory outside the checkout")
    require(fx["sha"](ffdec.read_bytes())==bundle["FFDEC"],"use the verified FFDec 26.6.0")
    raw,body,items=fx["unpack_source"](effect)
    names=select["symbol_class"]([(kind,p) for kind,p,*_ in items])
    require(all(names[x["class"]]==x["symbol"] and names[x["sound"][1]]==x["sound"][0]
                for x in EFFECTS.values()),"unexpected original Garra effect/audio linkage")
    recipes={mode:verify_and_cache(items,mode) for mode in EFFECTS}
    graph,ids=static_projections(raw,body,items,recipes)
    rendered={}
    with tempfile.TemporaryDirectory(prefix="bvn-garra-hit-portal-") as tmp:
        root=Path(tmp)
        stage=root/"only-offline-swf-projections.swf"
        stage.write_bytes(graph)
        for ext in ("png","svg"):
            bundle["render"](ffdec,stage,root/ext,ids,ext,java)
        for mode,(cache,cels) in recipes.items():
            rendered[mode]=pack_cells(root,items,mode,cache,cels)
    dest.mkdir(mode=0o700)
    effects={}
    for mode,(image,rows) in rendered.items():
        cache,cels=recipes[mode]
        frame_cells=[cels.index(p) if p is not None else None for p in cache]
        record=EFFECTS[mode]
        hit=mode=="hit-type5"
        png=dest/(mode+".png")
        image.save(png,optimize=False,compress_level=9)
        effects[mode]={
            "symbolId":record["symbol"],"className":record["class"],"sourceFrameCount":len(record["source"]),
            "frameCells":frame_cells,"firstAnimateRepeatsFirstVisible":True,
            "removeAtAnimateCallback":len(cache),"lastRenderedSourceFrame":len(cache)-1,
            "lastVisibleSourceFrame":max(i for i,row in enumerate(frame_cells[:-1],1) if row is not None),
            "blendMode":"add" if hit else "normal","direction":1,"defaultSmoothing":False,"playerLayer":True,
            "anchor":"exact-overlap-center" if hit else "assist-position-at-entry-or-exit",
            "followTarget":False,
            "rotation":{"kind":"random-integer-degrees-on-start","min":0,"max":359,"rotateLocalOffset":True}
                if hit else None,
            "shine":{"color":16777215,"alpha":0.2} if hit else None,
            "shake":{"x":0,"y":6,"ms":400} if hit else None,"freezeMs":400 if hit else 0,
            "sound":{"id":record["sound"][0],"className":record["sound"][1]},
            "art":{"path":png.name,"width":image.width,"height":image.height,
                   "sha256":fx["sha"](png.read_bytes()),"cells":rows},
        }
    data=(json.dumps({"schema":SCHEMA,"source":{"effectSha256":fx["EFFECT_SHA"],"ffdecJarSha256":bundle["FFDEC"]},
                      "effectFpsDefault":30,"konFlashReuseSymbol":842,"effects":effects},indent=2)+"\n").encode()
    (dest/"manifest.json").write_bytes(data)
    return fx["sha"](data)


if __name__=="__main__":
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument("source",type=Path)
    cli.add_argument("ffdec",type=Path)
    cli.add_argument("output",type=Path)
    cli.add_argument("--java",default="java")
    args=cli.parse_args()
    print(export(args.source,args.ffdec,args.output,args.java))
