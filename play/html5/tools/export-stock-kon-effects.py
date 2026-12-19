#!/usr/bin/env python3
"""Export original Kon entry/exit portal and non-super flash as private atlas media."""
import argparse
from hashlib import sha256
import json
import math
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import xml.etree.ElementTree as ET

from PIL import Image

HERE = Path(__file__).resolve()
fx = runpy.run_path(str(HERE.with_name("export-naruto-guard-effects.py")))
selection = runpy.run_path(str(HERE.with_name("export-stock-character-select.py")))
require = selection["require"]
SCHEMA = "bvn33-stock-kon-effects/v1"
FFDEC = selection["FFDEC_SHA"]
SPECS = {
    "portal": {
        "symbol": 336, "class": "XG_fz_bleach_mc", "sound": (20, "snd_dash"),
        "spritesha": "09658236ed20344713642fcdc7621d716c72ceb17b80cf9e3142cf284478c905",
        "source": tuple(range(315, 336, 2)), "blend": "normal", "offset": (0, 0),
        "classProjection": 4000, "cols": 5, "trigger": ("kon-enter", "kon-exit"),
        "pixels": "d0dc6745745768778cf7d7f70351ed48f72937d1381cc11a57c610049ee4b7fa",
    },
    "flash": {
        "symbol": 842, "class": "XG_bs", "sound": (8, "snd_bs"),
        "spritesha": "dbf18c3123bf038a2b3d377b2901e8ae0b6b55ea8ab73413e3978546c23df54b",
        "source": (830,830,832,834,834,836,836,838,838,840,840,None,None,None,None,None,None),
        "blend": "add", "offset": (0, -50), "classProjection": 4050, "cols": 3,
        "trigger": ("kon-frame-15-non-super-bisha",),
        "pixels": "f4c1469dbbb77b22dde0a2eaaac585308030d69f8b54f467212a66c3d78140fe",
    },
}


def source_clip(items, spec):
    sprite, *_ = fx["definition"](items, 39, spec["symbol"])
    require(fx["sha"](sprite) == spec["spritesha"] and fx["u16"](sprite, 2) == len(spec["source"]),
            "unexpected original Kon-linked effect sprite")
    source = []
    placement = None
    for kind, raw, *_ in fx["tags"](sprite, 4):
        if kind == 26:
            if placement is None and raw[0] in (6, 14):
                placement = raw
            else:
                require(placement is not None and raw[:3] == b"\x03\x01\x00" and len(raw) == 5,
                        "unexpected effect replacement or transform")
                placement = placement[:3] + raw[3:5] + placement[5:]
        elif kind == 28:
            require(raw == b"\x01\x00" and placement is not None, "unexpected removed effect depth")
            placement = None
        elif kind == 1:
            source.append(placement)
        else:
            require(kind in (0, 45), "unexpected source effect timeline callback or sound")
    require(tuple(fx["u16"](p,3) if p else None for p in source) == spec["source"],
            "unexpected original cache cadence")
    base = source[0]
    effect = selection["_swf"]
    transform, next_offset = effect["matrix"](base, 5)
    if spec["symbol"] == 336:
        require(transform == effect["IDENTITY"] and next_offset == len(base), "unexpected portal origin")
    else:
        color, final = effect["color_transform"](base, next_offset)
        require(transform == effect["IDENTITY"][:4] + (19, 3) and
                color == ((256,256,256,256),(-255,36,255,0)) and final == len(base),
                "unexpected non-super flash offset/tint")
    cache = source[:-1]  # Flash EffectVO only caches 1..totalFrames-1.
    unique = tuple(dict.fromkeys(p for p in cache if p is not None))
    return cache, unique


def projection(original, body, items, rows):
    tag = fx["raw_tag"]
    projection_ids = []
    projected = []
    for mode, (_, cels) in rows.items():
        for cell, placement in enumerate(cels):
            symbol = SPECS[mode]["classProjection"] + cell
            require(not any(kind == 39 and len(p) >= 2 and fx["u16"](p) == symbol for kind,p,*_ in items),
                    "static projection collides with original Sprite ID")
            src = struct.pack("<HH", symbol, 1) + tag(26, placement) + tag(1) + tag(0)
            projected.append(tag(39, src))
            projection_ids.append(symbol)
    require(items[-1][0] == 0, "expected original root End tag")
    start = items[-1][2]
    data = body[:start] + b"".join(projected) + body[start:]
    return b"FWS" + original[3:4] + struct.pack("<I", len(data)+8) + data, projection_ids


def render(ffdec, archive, out, ids, ext, java):
    proc = subprocess.run([java, "-Djava.awt.headless=true", "-Xmx520m", "-jar", str(ffdec),
                           "-selectid", ",".join(map(str,ids)), "-format", f"sprite:{ext}",
                           "-export", "sprite", str(out), str(archive)],
                          capture_output=True, text=True, check=True, timeout=90)
    require("v.26.6.0\n" in proc.stdout and "Export finished." in proc.stdout, "original FFDec sprite export incomplete")


def atlas(root, mode, spec, items, cache, cels):
    pixels, dimensions, descriptors = [], [], []
    all_raster = sha256()
    for token, placement in enumerate(cels):
        exact = fx["affine_bounds"](items, [placement])
        x,y,width,height = exact
        # Flash BitmapData's int constructor truncates non-integral dimensions.
        w,h=int(width),int(height)
        assert w>0 and h>0
        folder = f"DefineSprite_{spec['classProjection']+token}"
        svg = ET.parse(root/"svg"/folder/"1.svg").getroot()
        require(math.isclose(float(svg.get("width")[:-2]),width) and
                math.isclose(float(svg.get("height")[:-2]),height) and
                list(svg)[0].get("transform") == f"matrix(1.0, 0.0, 0.0, 1.0, {-x}, {-y})",
                "independent FFDec registration changed")
        with Image.open(root/"png"/folder/"1.png") as original:
            rgba=original.convert("RGBA")
        require(rgba.size == (math.ceil(width),math.ceil(height)), "unexpected independent FFDec raster extent")
        crop=rgba.crop((0,0,w,h))
        require(crop.getbbox(), "expected original visible effect cell")
        payload=crop.tobytes()
        all_raster.update(payload)
        dimensions.append((w,h))
        pixels.append(crop)
        descriptors.append({"sourceFrame":cache.index(placement)+1,"shapeId":fx["u16"](placement,3),
                            "sw":w,"sh":h,"x":x,"y":y,"rgbaSha256":fx["sha"](payload)})
    require(all_raster.hexdigest() == spec["pixels"], "projected native capture pixels differ")
    cols=spec["cols"]
    pitch_x=max(w for w,_ in dimensions)+2
    pitch_y=max(h for _,h in dimensions)+2
    result=Image.new("RGBA",(pitch_x*cols,pitch_y*((len(cels)+cols-1)//cols)))
    for j,(image,desc) in enumerate(zip(pixels,descriptors)):
        x,y = (j%cols)*pitch_x+1,(j//cols)*pitch_y+1
        result.paste(image,(x,y))
        require(result.crop((x,y,x+image.width,y+image.height)).tobytes() == image.tobytes(),
                "packed source effect altered a pixel")
        desc.update(sx=x,sy=y)
    return result, descriptors


def export(effect, ffdec, output, java="java"):
    output = output.resolve()
    require(not output.is_relative_to(HERE.parents[3]) and not output.exists(),
            "use a new private output directory outside the source checkout")
    require(fx["sha"](ffdec.read_bytes()) == FFDEC, "use verified FFDec 26.6.0")
    raw,body,items=fx["unpack_source"](effect)
    symbols=selection["symbol_class"]([(kind,p) for kind,p,*_ in items])
    require(all(symbols[spec["class"]] == spec["symbol"] and symbols[spec["sound"][1]] == spec["sound"][0]
                for spec in SPECS.values()), "unexpected effect/audio SymbolClass binding")
    projected={mode:source_clip(items,spec) for mode,spec in SPECS.items()}
    file,ids=projection(raw,body,items,projected)
    generated={}
    with tempfile.TemporaryDirectory(prefix="bvn-kon-effects-native-") as temp:
        root=Path(temp)
        source=root/"offline-projections.swf"
        source.write_bytes(file)
        for ext in ("png","svg"):
            render(ffdec,source,root/ext,ids,ext,java)
        for mode, (cache,cels) in projected.items():
            generated[mode]=atlas(root,mode,SPECS[mode],items,cache,cels)
    output.mkdir(mode=0o700)
    effects={}
    for mode,(image,descriptors) in generated.items():
        spec=SPECS[mode]
        cache,cels=projected[mode]
        frame_cells=[cels.index(p) if p is not None else None for p in cache]
        file=output/(mode+".png")
        image.save(file,optimize=False,compress_level=9)
        effects[mode]={
            "symbolId":spec["symbol"],"className":spec["class"],"sourceFrameCount":len(spec["source"]),
            "frameCells":frame_cells,"removeAtAnimateCallback":len(cache),
            "firstAnimateRepeatsFirstVisible":True,
            "lastRenderedSourceFrame":len(cache)-1,
            "lastVisibleSourceFrame":max(i for i, row in enumerate(frame_cells[:-1],1) if row is not None),
            "blendMode":spec["blend"],"direction":1,
            "anchor":{"x":spec["offset"][0],"y":spec["offset"][1]},
            "sound":{"id":spec["sound"][0],"className":spec["sound"][1]},
            "triggers":spec["trigger"],"playerLayer":True,"defaultSmoothing":False,
            "art":{"path":file.name,"sha256":fx["sha"](file.read_bytes()),"width":image.width,"height":image.height,
                   "cells":descriptors},
        }
    manifest={"schema":SCHEMA,"source":{"effectSha256":fx["EFFECT_SHA"],"ffdecJarSha256":FFDEC},
              "effectFpsDefault":30,"effects":effects}
    payload=(json.dumps(manifest,indent=2)+"\n").encode()
    (output/"manifest.json").write_bytes(payload)
    return fx["sha"](payload)


if __name__ == "__main__":
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument("source",type=Path)
    cli.add_argument("ffdec",type=Path)
    cli.add_argument("output",type=Path)
    cli.add_argument("--java",default="java")
    args=cli.parse_args()
    print(export(args.source,args.ffdec,args.output,args.java))
