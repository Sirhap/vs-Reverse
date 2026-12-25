#!/usr/bin/env python3
"""Original ordinary Sasuke F2/#548 up+U, exact attack geometry, afterimage and shared audio."""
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
SHAPES=tuple(i for i in range(232,250,2) for _ in range(2))+(250,)*3+(252,)*2
HIT={460:(56521,0,0,100314,-361,-697),461:(56521,0,0,100314,-361,-697),468:(65182,0,0,95026,-275,-845),469:(65182,0,0,95026,-275,-845)}
CUES={460:["9b0000","350000"],468:["3e0000","350000"]}
SOUNDS={155:(47,19584,0,44100,2,"stock-sasuke-up-j","497f2d243b8ae11a2581d61a6beab3d545673e4462e259093dc5f35a339e8c74"),53:(46,8064,0,44100,1,"stock-sasuke-first-j","369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826"),62:(47,31104,0,44100,2,None,"f9b01debaa33908b462adca59f1ee12714c01f2791f66fd8166d1c4d904f97f3")}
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
    states=J["tracked_frames"](tags,set(range(454,477)))
    cues={};labels={};f=1
    for kind,data in tags:
        if kind==1:f+=1
        if kind==43:labels[f]=data.rstrip(b"\0").decode()
        if 454<=f<=476 and kind in (15,89):
            assert kind==15 and f in CUES
            cues.setdefault(f,[]).append(data.hex())
    assert labels[454]=="招3" and cues==CUES
    for f,shape in enumerate(SHAPES,454):
        l,slots=states[f];active=f in HIT
        assert l==("招3" if f==454 else None) and set(slots)==({1,23,24,27} if active else {1,23,27})
        assert slots[1][:3]==(7,(65536,0,0,65536,10,9),"AImain")
        assert slots[23]==(shape,(65536,0,0,65536,-423,-2087),None,J["COLOR_IDENTITY"])
        assert slots[27]==(6,S["BODY"],"bdmn",J["COLOR_IDENTITY"])
        if active:assert slots[24]==(6,HIT[f],"zh3atm" if f<468 else "zh31atm",J["COLOR_IDENTITY"])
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
        cells[sid]=dict(crop=rects[sid],x=(-11-423+l)/20,y=(-454+65582/65536*(-2087+t))/20,
                        width=w,height=h*65582/65536,rgba=W["sha"](px),alpha=W["sha"](px[3::4]))
    (dest/"up-u.png").write_bytes(png)
    audio={}
    for sid,(flag,count,seek,rate,ch,folder,sha) in SOUNDS.items():
        raw=get(14,sid);payload=raw[9:]
        assert (raw[2],*struct.unpack_from("<Ih",raw,3))==(flag,count,seek) and W["sha"](payload)==sha
        pcm=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=payload,capture_output=True,check=True).stdout
        need=(seek+count)*ch*2
        assert need<=len(pcm)<need+1152*ch*2
        pcm=pcm[seek*ch*2:need]
        name=f"sound-{sid}.wav";path=dest.parent/folder/name if folder else dest/name
        if not folder:
            with wave.open(str(path),"wb") as r:
                r.setnchannels(ch);r.setsampwidth(2);r.setframerate(rate);r.writeframes(pcm)
        with wave.open(str(path),"rb") as r:
            assert (r.getnchannels(),r.getsampwidth(),r.getframerate(),r.getnframes())==(ch,2,rate,count)
            assert r.readframes(count)==pcm
        audio[sid]=dict(id=sid,path="../"+folder+"/"+name if folder else name,channels=ch,rate=rate,count=count,sourceMp3=sha,sha256=W["sha"](path.read_bytes()))
    manifest=dict(schema="bvn33-sasuke-up-u/v1",source=S["SHA"],actor=548,start=454,shapes=SHAPES,cells=cells,
          outer=S["OUT"],body=S["BODY"],attack=HIT,cues=CUES,audio=audio,
          atlas=dict(path="up-u.png",width=width,height=height,sha256=W["sha"](png)))
    doc=(json.dumps(manifest,separators=(",",":"))+"\n").encode()
    (dest/"manifest.json").write_bytes(doc)
    print(W["sha"](doc))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("source","jar","dest"):p.add_argument(n,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.dest)
