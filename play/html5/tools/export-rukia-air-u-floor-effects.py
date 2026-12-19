#!/usr/bin/env python3
"""Reproduce the original Air U heavy-down floor visuals as private PNGs."""
import argparse
from hashlib import sha256
import json
import math
from pathlib import Path
import runpy
import tempfile
import xml.etree.ElementTree as ET

from PIL import Image

HERE = Path(__file__).resolve()
bundle = runpy.run_path(str(HERE.with_name("export-stock-kon-effects.py")))
fx, require = bundle["fx"], bundle["require"]
specs = {
    "heavy-floor": (280, "xg_hitfllor_heavy", "fd65a569866cb99588cd31e315a2f9fb1d484fee7dca3b2584cf9fd43e7c62ec", 263, "normal", 4600),
    "floor-smoke": (246, "xg_hitfloor_yan", "ba136ce279abb885b7c3042702d676952a976d6a196465f0aa5faf9836aaa94c", 219, "lighten", 4650),
}
source_sha = "4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc"

def export(source, ffdec, dest):
    require(not dest.resolve().is_relative_to(HERE.parents[3]) and not dest.exists(), "choose a new private destination")
    require(sha256(ffdec.read_bytes()).hexdigest() == bundle["FFDEC"], "use verified FFDec")
    raw, body, items = fx["unpack_source"](source)
    require(sha256(raw).hexdigest() == source_sha, "unexpected original effect archive")
    names = bundle["selection"]["symbol_class"]([(k, p) for k, p, *_ in items])
    recipes = {}
    for key,(symbol,name,digest,shape,_,_) in specs.items():
        sprite,*_ = fx["definition"](items,39,symbol)
        require(names.get(name)==symbol and sha256(sprite).hexdigest()==digest and fx["u16"](sprite,2)==18, "unexpected original floor sprite")
        active=None
        frames=[]
        for kind,place,*_ in fx["tags"](sprite,4):
            if kind==26:
                if active is None:
                    require(place[0] in (6,14) and place[1:3]==b"\x01\x00" and fx["u16"](place,3)==shape,"unexpected initial floor transform")
                    active=place
                else:
                    require(place[:3]==b"\x03\x01\x00" and len(place)==5,"unexpected moving floor placement")
                    active=active[:3]+place[3:5]+active[5:]
            elif kind==1:
                require(active is not None,"unexpected blank floor frame")
                frames.append(active)
            else:
                require(kind in (0,45),"unexpected runtime floor tag")
        require(len(frames)==18,"unexpected floor frame count")
        cache=frames[:-1]
        recipes[key]=cache,list(dict.fromkeys(cache))
    # Use the existing source-only one-frame shape projection function.
    projections = bundle["projection"].__globals__
    projections["SPECS"] = {key:{"classProjection":spec[-1]} for key,spec in specs.items()}
    archive,ids = bundle["projection"](raw,body,items,recipes)
    builds={}
    with tempfile.TemporaryDirectory(prefix="bvn-air-u-floor-") as tmp:
        root=Path(tmp)
        graph=root/"offline-only.swf"
        graph.write_bytes(archive)
        for ext in ("svg","png"):
            bundle["render"](ffdec,graph,root/ext,ids,ext,"java")
        for key,(frames,unique) in recipes.items():
            symbol,name,digest,_,blend,base=specs[key]
            rows=[]
            images=[]
            for i,p in enumerate(unique):
                x,y,w,h=fx["affine_bounds"](items,[p])
                path=Path(f"DefineSprite_{base+i}")/"1"
                svg=ET.parse(root/"svg"/path.with_suffix(".svg")).getroot()
                naturalW=float(svg.get("width")[:-2])
                naturalH=float(svg.get("height")[:-2])
                require(list(svg)[0].get("transform")==f"matrix(1.0, 0.0, 0.0, 1.0, {-x}, {-y})" and abs(naturalW-w)<.055 and abs(naturalH-h)<.055, "floor translation/extent drift")
                with Image.open(root/"png"/path.with_suffix(".png")) as im:
                    rgba=im.convert("RGBA")
                require(rgba.size==(math.ceil(naturalW),math.ceil(naturalH)), "floor raster extent drift")
                crop=rgba.crop((0,0,int(w),int(h)))
                require(crop.getbbox(),"approved floor frame is blank")
                images.append(crop)
                rows.append(dict(frame=frames.index(p)+1,shape=fx["u16"](p,3),sw=crop.width,sh=crop.height,x=x,y=y))
            cols=4
            w,h=max(im.width for im in images)+2,max(im.height for im in images)+2
            page=Image.new("RGBA",(cols*w,((len(images)+cols-1)//cols)*h))
            for j,(row,crop) in enumerate(zip(rows,images)):
                sx,sy=j%cols*w+1,j//cols*h+1
                page.paste(crop,(sx,sy))
                require(page.crop((sx,sy,sx+crop.width,sy+crop.height)).tobytes()==crop.tobytes(),"floor atlas pixels changed")
                row.update(sx=sx,sy=sy)
            builds[key]=(page,dict(symbol=symbol,className=name,spriteSha256=digest,blendMode=blend,
              sourceFrameCount=18,removeAtAnimateCallback=17,frameCells=[unique.index(p) for p in frames],cells=rows))
    dest.mkdir(mode=0o700)
    effects={}
    for key,(png,data) in builds.items():
        out=dest/(key+".png")
        png.save(out,optimize=False,compress_level=9)
        data.update(path=out.name,width=png.width,height=png.height,sha256=sha256(out.read_bytes()).hexdigest())
        effects[key]=data
    manifest=dict(schema="bvn33-rukia-air-u-heavy-floor/v1",effectSha256=source_sha,effects=effects)
    result=(json.dumps(manifest,ensure_ascii=False,sort_keys=True,separators=(",",":"))+"\n").encode()
    (dest/"manifest.json").write_bytes(result)
    print(sha256(result).hexdigest())

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("source",type=Path)
    p.add_argument("ffdec",type=Path)
    p.add_argument("dest",type=Path)
    a=p.parse_args()
    export(a.source,a.ffdec,a.dest)
