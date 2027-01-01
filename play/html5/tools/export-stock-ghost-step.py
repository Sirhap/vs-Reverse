#!/usr/bin/env python3
"""Extract only authorized BVN 3.3 ghost_step #313 and embedded sound #21.

Independent original snd_ghost_jump is NOT supplied and is not synthesized.
Use the project's pinned FFDec static-sprite projection, signed SWF and
exact DefineSound MP3 sample/seek fields, not external media.
"""
import argparse
from hashlib import sha256
import json
import math
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import wave
import xml.etree.ElementTree as ET
from PIL import Image

HERE=Path(__file__).resolve()
K=runpy.run_path(str(HERE.with_name("export-stock-kon-effects.py")))
fx,J=K["fx"],K["selection"]["_swf"]
need,sha=K["require"],fx["sha"]
SPRITE_SHA="42d35ab5884a6ff74d762558d36d0bd2339ba6728453b9867cb69af5e351580d"
MP3_SHA="c906409e4d6b4f3957bcab254adf5271fdf1bd781d8c7083eddd0f8b4ca162ef"
PIXEL_SHA="0981aef609e0e069e103103a6ca3384728a651a6f71c2510a3b1ce2eddd8462b"
PNG_SHA="0e9dbc7c07fe0859e95baa34364a6080d10bdf1967e7a013e88d32a90ee4c95e"
WAV_SHA="f3d2101ecb5001ff8ae8da886a2502b88d546291c0063c045f8b8c46142d0df7"
MANIFEST_SHA="95c6860e08016c99ac7b1d6fd545c3e8ca83ceb42b38188e2c01039c2fbffc46"
PROJECTION=5700
WIDTH,HEIGHT=49,43
SHAPES=tuple(range(282,313,2))

def export(source,jar,out):
    need(not out.exists() and not out.resolve().is_relative_to(HERE.parents[3]),"new private output required")
    raw,body,items=fx["unpack_source"](source)
    need(sha(raw)==fx["EFFECT_SHA"] and sha(jar.read_bytes())==K["FFDEC"],"wrong signed input")
    symbols=K["selection"]["symbol_class"]([(t,b) for t,b,*_ in items])
    need(symbols["XG_ghost_step"]==313 and symbols["snd_ghost_step"]==21,"wrong original classes")
    sprite,*_=fx["definition"](items,39,313)
    need(sha(sprite)==SPRITE_SHA and fx["u16"](sprite,2)==16,"wrong source clip")
    frames=[];placement=None
    for kind,tag,*_ in fx["tags"](sprite,4):
        if kind==26:
            if placement is None:
                need(tag==bytes.fromhex("0601001a01bdb4cb6992e484d6"),"wrong first placement")
                placement=tag
            else:
                need(tag[:3]==b"\x03\x01\x00" and len(tag)==5,"wrong replacement")
                placement=placement[:3]+tag[3:5]+placement[5:]
        elif kind==1:frames.append(placement)
        else:need(kind in (0,45),"unexpected source clip tag")
    need(tuple(fx["u16"](p,3) for p in frames)==SHAPES,"wrong source shape sequence")
    need(J["matrix"](frames[0],5)[0]==(13977,0,0,13977,-880,-810),"wrong original matrix")
    cache=frames[:-1] # EffectVO caches currentFrame < totalFrames
    K["projection"].__globals__["SPECS"]={"ghost":{"classProjection":PROJECTION}}
    data,ids=K["projection"](raw,body,items,{"ghost":(cache,cache)})
    sheet=Image.new("RGBA",((WIDTH+2)*5,(HEIGHT+2)*3));cells=[];pixels=sha256()
    with tempfile.TemporaryDirectory() as tmp:
        d=Path(tmp);project=d/"projection.swf";project.write_bytes(data)
        for kind in ("svg","png"): K["render"](jar,project,d/kind,ids,kind,"java")
        for index,placement in enumerate(cache):
            x,y,w,h=fx["affine_bounds"](items,[placement])
            need((x,y,int(w),int(h))==(-44,-40.5,WIDTH,HEIGHT),"wrong registration")
            f=Path("DefineSprite_"+str(PROJECTION+index))/"1"
            svg=ET.parse(d/"svg"/f.with_suffix(".svg")).getroot()
            sw,sh=float(svg.get("width")[:-2]),float(svg.get("height")[:-2])
            need(abs(sw-w)<.06 and abs(sh-h)<.06 and list(svg)[0].get("transform")=="matrix(1.0, 0.0, 0.0, 1.0, 44.0, 40.5)","wrong FFDec registration")
            with Image.open(d/"png"/f.with_suffix(".png")) as image:
                need(image.size==(math.ceil(sw),math.ceil(sh)),"wrong raster extent")
                cel=image.convert("RGBA").crop((0,0,WIDTH,HEIGHT))
            payload=cel.tobytes();pixels.update(payload)
            sx,sy=index%5*(WIDTH+2)+1,index//5*(HEIGHT+2)+1
            sheet.paste(cel,(sx,sy))
            need(sheet.crop((sx,sy,sx+WIDTH,sy+HEIGHT)).tobytes()==payload,"atlas changed a source pixel")
            cells.append(dict(frame=index+1,shapeId=SHAPES[index],sx=sx,sy=sy,sw=WIDTH,sh=HEIGHT,x=x,y=y,rgbaSha256=sha(payload)))
    need(pixels.hexdigest()==PIXEL_SHA,"projected source pixel mismatch")
    sound,*_=fx["definition"](items,14,21);mp3=sound[9:]
    need(sound[:9]==bytes.fromhex("15002a603e00008706") and sha(mp3)==MP3_SHA,"wrong original DefineSound")
    pcm=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-map","0:a:0","-f","s16le","-c:a","pcm_s16le","pipe:1"],input=mp3,capture_output=True,check=True,timeout=30).stdout
    seek,samples=1671,15968;need(len(pcm)>=(seek+samples)*2,"truncated original PCM")
    out.mkdir(parents=True)
    image=out/"ghost-step.png";sheet.save(image,compress_level=9)
    audio=out/"ghost-step.wav"
    with wave.open(str(audio),"wb") as stream:
        stream.setparams((1,2,22050,0,"NONE","not compressed"))
        stream.writeframes(pcm[2*seek:2*(seek+samples)])
    manifest=dict(schema="bvn33-stock-ghost-step/v1",source=dict(effectSha256=fx["EFFECT_SHA"],ffdecJarSha256=K["FFDEC"],sprite=313,spriteSha256=SPRITE_SHA),
        effectFps=30,clipFrames=16,cacheFrames=15,pixelSha256=pixels.hexdigest(),blend="add",cells=cells,
        art=dict(file=image.name,width=sheet.width,height=sheet.height,sha256=sha(image.read_bytes())),
        audio=dict(file=audio.name,symbol=21,name="snd_ghost_step",channels=1,sampleRate=22050,samples=samples,seek=seek,mp3Sha256=MP3_SHA,sha256=sha(audio.read_bytes())))
    data=(json.dumps(manifest,separators=(",",":"))+"\n").encode()
    need(manifest["art"]["sha256"]==PNG_SHA and manifest["audio"]["sha256"]==WAV_SHA and sha(data)==MANIFEST_SHA,"projected media hash mismatch")
    (out/"manifest.json").write_bytes(data)
    print("manifest",sha(data),"pixels",pixels.hexdigest(),"png",manifest["art"]["sha256"],"wav",manifest["audio"]["sha256"])

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for name in ("source","jar","out"):p.add_argument(name,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.out)
