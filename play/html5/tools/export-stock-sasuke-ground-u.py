#!/usr/bin/env python3
"""Original ordinary Sasuke F2/#548 neutral U: source layers, hidden body and authored sounds."""
import argparse
import json
import math
from pathlib import Path
import runpy
import struct
import subprocess
from tempfile import TemporaryDirectory
import wave
from PIL import Image

S=runpy.run_path(str(Path(__file__).with_name("export-stock-sasuke-movement.py")))
W,T,J=S["W"],S["T"],S["J"]
BODY=(21529,0,0,89026,-216,-638)
H1=(24749,0,0,88854,187,-619);H2=(28666,0,0,106227,142,-1160)
FX={360:188,361:188,362:190,363:190,364:192,365:192,369:188,370:188,371:190,372:190,373:192,374:192}
ACTOR={370:194,371:196,372:196,373:198,374:198,375:200,376:200,377:200,378:202,379:202,380:204,381:204,382:206,383:206,384:206,385:208,386:208,387:210,388:210}
CUES={366:155,372:53,376:50,377:53}
SOUNDS={50:(47,11520,2,"stock-sasuke-first-j","bcee2d735059303cfdf1c4a08c8e22d5f68f41701a33d82adc3d8ad0f9a5d24c"),53:(46,8064,1,"stock-sasuke-first-j","369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826"),155:(47,19584,2,"stock-sasuke-up-j","497f2d243b8ae11a2581d61a6beab3d545673e4462e259093dc5f35a339e8c74")}

def export(source,jar,dest):
    raw=source.read_bytes()
    assert W["sha"](raw)==S["SHA"] and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
    root=W["load_timeline"](raw)
    outer=W["frame_states"](root,3)
    assert outer[1][1]=={1:(548,S["OUT"],"mc")} and outer[2][1][1][0]==966
    get=lambda k,s:W["definition"](root,k,s)
    assert W["frame_states"](W["tags"](get(39,6),4),1)[0][1]=={1:(5,W["IDENTITY"],None)}
    assert W["rect"](get(32,5),2)[0]==(0,1319,0,810)
    tags=list(W["tags"](get(39,548),4))
    states=J["tracked_frames"](tags,set(range(360,389)))
    cues={};label={};f=1
    for kind,data in tags:
        if kind==1:f+=1
        if kind==43:label[f]=data.rstrip(b"\0").decode()
        if 360<=f<=388 and kind in (15,89):
            assert kind==15 and len(data)==3 and not data[2]
            cues[f]=int.from_bytes(data[:2],"little")
    assert label[360]=="招1" and label[416]=="招2" and cues==CUES
    layers={};bodies=[];hits={};identity=J["COLOR_IDENTITY"]
    for f,(l,slots) in states.items():
        expect={1:(7,(65536,0,0,65536,10,9),"AImain",identity)}
        assert l==("招1" if f==360 else None)
        if f in ACTOR:expect[23]=(ACTOR[f],(65536,0,0,65536,-385,-1288),None,identity)
        if f in FX:expect[23 if f<366 else 24]=(FX[f],(65536,0,0,65536,-562,-948),None,identity)
        if f<=362 or f>=370:
            bodies.append(f);expect[26 if f<=362 else 27]=(6,BODY,"bdmn",identity)
        if 373<=f<=375:
            hits[f]=[H1,"zh1atm"];expect[25]=(6,H1,"zh1atm",identity)
        if 380<=f<=382:
            hits[f]=[H2,"zh12atm"];expect[24]=(6,H2,"zh12atm",identity)
        assert slots==expect,(f,slots,expect)
        layers[f]=[dict(id=sid,x=m[4],y=m[5]) for depth,(sid,m,name,c) in sorted(slots.items()) if depth!=1 and name is None]
    dest.mkdir(parents=True,exist_ok=True)
    clips={}
    with TemporaryDirectory() as td:
        td=Path(td);ids=sorted(set(FX.values())|set(ACTOR.values()))
        for fmt in ("png","svg"):
            T["ffdec"](jar,source,td/fmt,None,",".join(map(str,ids)),"shape",fmt)
        for sid in ids:
            (l,r,t,b),_=W["rect"](get(2,sid),2)
            assert T["translated_origin"](next((td/"svg").rglob(f"{sid}.svg")))==(-l/20,-t/20)
            image=Image.open(next((td/"png").rglob(f"{sid}.png"))).convert("RGBA")
            assert image.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
            clips[sid]=(*image.size,image.tobytes(),None,(l,t))
    png,width,height,rects=W["build_atlas"](clips)
    cells={}
    for sid,(w,h,px,_,(l,t)) in clips.items():
        cells[sid]=dict(crop=rects[sid],left=l,top=t,width=w,height=h*65582/65536,rgba=W["sha"](px),alpha=W["sha"](px[3::4]))
    (dest/"ground-u.png").write_bytes(png)
    audio={}
    for sid,(flag,count,ch,folder,sha) in SOUNDS.items():
        raw=get(14,sid);payload=raw[9:]
        assert (raw[2],*struct.unpack_from("<Ih",raw,3))==(flag,count,0) and W["sha"](payload)==sha
        pcm=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=payload,capture_output=True,check=True).stdout
        assert len(pcm)==count*ch*2
        name=f"sound-{sid}.wav";path=dest.parent/folder/name
        with wave.open(str(path),"rb") as r:
            assert (r.getnchannels(),r.getsampwidth(),r.getframerate(),r.getnframes())==(ch,2,44100,count)
            assert r.readframes(count)==pcm
        audio[sid]=dict(id=sid,path="../"+folder+"/"+name,channels=ch,rate=44100,count=count,sourceMp3=sha,sha256=W["sha"](path.read_bytes()))
    manifest=dict(schema="bvn33-sasuke-ground-u/v1",source=S["SHA"],actor=548,start=360,layers=layers,cells=cells,
                  outer=S["OUT"],body=BODY,bodies=bodies,hit=hits,cues=CUES,audio=audio,
                  atlas=dict(path="ground-u.png",width=width,height=height,sha256=W["sha"](png)))
    doc=(json.dumps(manifest,separators=(",",":"))+"\n").encode()
    (dest/"manifest.json").write_bytes(doc)
    print(W["sha"](doc))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("source","jar","dest"):p.add_argument(n,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.dest)
