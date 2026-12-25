#!/usr/bin/env python3
"""Original ordinary Sasuke F2/#548 down+U, exact guard-break source and shared audio."""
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
SHAPES=(214,214,216,216,218,218)*2+(220,220,222,222,224,224,226,226)+(228,)*6
HIT=(58278,0,0,135984,-141,-1217)
CUES=["730000","7600080100000000914fb950"]
SOUNDS={115:(47,23040,0,44100,2,"stock-sasuke-up-j","2cdae8f1f5924c22bde17e9721ceb47f3cbaceeb94e9e72aa33a3c02e1215a38"),118:(42,8261,1633,22050,1,"stock-sasuke-third-j","aa640383ff8f8cbe1cf42541a72e6825ffbd731531d7a307f536c7807b7a3302")}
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
    states=J["tracked_frames"](tags,set(range(416,442)))
    cues=[];labels={};f=1
    for kind,data in tags:
        if kind==1:f+=1
        if kind==43:labels[f]=data.rstrip(b"\0").decode()
        if 416<=f<=441 and kind in (15,89):
            assert kind==15 and f==428
            cues.append(data.hex())
    assert labels[416]=="招2" and labels[454]=="招3" and cues==CUES
    for f,shape in enumerate(SHAPES,416):
        l,slots=states[f];active=432<=f<=433
        assert l==("招2" if f==416 else None) and set(slots)==({1,23,24,27} if active else {1,23,27})
        assert slots[1][:3]==(7,(65536,0,0,65536,10,9),"AImain")
        assert slots[23]==(shape,(65536,0,0,65536,-625,-1355),None,J["COLOR_IDENTITY"])
        assert slots[27]==(6,S["BODY"],"bdmn",J["COLOR_IDENTITY"])
        if active:assert slots[24]==(6,HIT,"zh2atm",J["COLOR_IDENTITY"])
    dest.mkdir(parents=True,exist_ok=True)
    clips={}
    with TemporaryDirectory() as td:
        td=Path(td);ids=sorted(set(SHAPES))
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
        cells[sid]=dict(crop=rects[sid],x=(-11-625+l)/20,y=(-454+65582/65536*(-1355+t))/20,
                        width=w,height=h*65582/65536,rgba=W["sha"](px),alpha=W["sha"](px[3::4]))
    (dest/"down-u.png").write_bytes(png)
    audio={}
    for sid,(flag,count,seek,rate,ch,folder,sha) in SOUNDS.items():
        raw=get(14,sid);payload=raw[9:]
        assert (raw[2],*struct.unpack_from("<Ih",raw,3))==(flag,count,seek) and W["sha"](payload)==sha
        pcm=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=payload,capture_output=True,check=True).stdout
        need=(seek+count)*ch*2
        assert need<=len(pcm)<need+1152*ch*2
        pcm=pcm[seek*ch*2:need]
        if sid==118:
            pcm=b"".join(struct.pack("<hh",*(abs(v)*level//32768*(1 if v>=0 else -1) for level in (20369,20665))) for (v,) in struct.iter_unpack("<h",pcm))
            ch=2
        name=f"sound-{sid}.wav";path=dest.parent/folder/name
        with wave.open(str(path),"rb") as r:
            assert (r.getnchannels(),r.getsampwidth(),r.getframerate(),r.getnframes())==(ch,2,rate,count)
            assert r.readframes(count)==pcm
        audio[sid]=dict(id=sid,path="../"+folder+"/"+name,channels=ch,rate=rate,count=count,sourceMp3=sha,sha256=W["sha"](path.read_bytes()))
    manifest=dict(schema="bvn33-sasuke-down-u/v1",source=S["SHA"],actor=548,start=416,shapes=SHAPES,cells=cells,
          outer=S["OUT"],body=S["BODY"],attack={432:HIT,433:HIT},cues={428:CUES},audio=audio,
          atlas=dict(path="down-u.png",width=width,height=height,sha256=W["sha"](png)))
    doc=(json.dumps(manifest,separators=(",",":"))+"\n").encode()
    (dest/"manifest.json").write_bytes(doc)
    print(W["sha"](doc))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("source","jar","dest"):p.add_argument(n,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.dest)
