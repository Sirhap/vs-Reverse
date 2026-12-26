#!/usr/bin/env python3
"""Original ordinary Sasuke F2/#548 airborne U, original diving loop, floor callback, rotated markers and envelope sounds."""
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
SHAPES=(61,61)+(64,64,67,67)*3+(69,69,72,72,74,74)+(76,)*12+(78,)*3
HIT={**{f:(-23,44129,-51375,-27,284,-500) for f in range(114,126)},126:(-17,33798,-89778,-45,542,-192),127:(-17,33798,-89778,-45,542,-192)}
CUES={113:["3e0000"],115:["4100080100000000e433bd32"],127:["4600080100000000453e6c3f"]}
SOUNDS={62:(47,31104,0,44100,2,"stock-sasuke-up-u","f9b01debaa33908b462adca59f1ee12714c01f2791f66fd8166d1c4d904f97f3"),65:(38,8064,0,11025,1,None,"55a1a086b0289c2dae66749411e14c1e44fe39d1ac577bbf963aa9660db5e00d"),70:(38,9216,0,11025,1,None,"4a552c907c80aa453f5a1ceee3e446eed0d1bb6708fbe96fa1a7de649a368478")}
ENVELOPES={65:(13284,12989),70:(15941,16236)}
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
    states=J["tracked_frames"](tags,set(range(112,147)))
    cues={};labels={};f=1
    for kind,data in tags:
        if kind==1:f+=1
        if kind==43:labels[f]=data.rstrip(b"\0").decode()
        if 112<=f<=146 and kind in (15,89):
            assert kind==15 and f in CUES
            cues.setdefault(f,[]).append(data.hex())
    assert labels[112]=="跳招" and labels[114]=="跳招2" and labels[126]=="跳招3" and cues==CUES
    for f,shape in enumerate(SHAPES,112):
        l,slots=states[f];active=f in HIT
        assert l==({112:"跳招",114:"跳招2",126:"跳招3"}.get(f)) and set(slots)==({1,23,24,26} if active else {1,23,26})
        assert slots[1][:3]==(7,(65536,0,0,65536,10,9),"AImain")
        assert slots[23]==(shape,(65536,0,0,65536,-711,-625),None,J["COLOR_IDENTITY"])
        assert slots[26]==(6,S["BODY"],"bdmn",J["COLOR_IDENTITY"])
        if active:assert slots[24]==(6,HIT[f],"tzatm",J["COLOR_IDENTITY"])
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
        cells[sid]=dict(crop=rects[sid],x=(-11-711+l)/20,y=(-454+65582/65536*(-625+t))/20,
                        width=w,height=h*65582/65536,rgba=W["sha"](px),alpha=W["sha"](px[3::4]))
    (dest/"air-u.png").write_bytes(png)
    audio={}
    for sid,(flag,count,seek,rate,ch,folder,sha) in SOUNDS.items():
        raw=get(14,sid);payload=raw[9:]
        assert (raw[2],*struct.unpack_from("<Ih",raw,3))==(flag,count,seek) and W["sha"](payload)==sha
        # #65/#70 are exact MPEG2.5 mono frame sequences followed by a
        # non-frame seven-byte SWF trailer. Verify the whole payload above,
        # then decode only complete 104-byte/576-sample source frames.
        if sid in ENVELOPES:
            end=count//576*104
            assert count%576==0 and len(payload)==end+7 and payload[end:]==bytes.fromhex({65:"ff030c00000026",70:"ff030c000000ca"}[sid])
            assert all(payload[o:o+4]==b"\xff\xe3\x20\xc0" for o in range(0,end,104))
            payload=payload[:end]
        pcm=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=payload,capture_output=True,check=True).stdout
        need=(seek+count)*ch*2
        assert need<=len(pcm)<need+1152*ch*2
        pcm=pcm[seek*ch*2:need]
        originalCount=count
        if sid in ENVELOPES:
            pcm=b"".join(struct.pack("<hh",*(abs(v)*level//32768*(1 if v>=0 else -1) for level in ENVELOPES[sid])) for (v,) in struct.iter_unpack("<h",pcm))
            ch=2
        name=f"sound-{sid}.wav";path=dest.parent/folder/name if folder else dest/name
        if not folder:
            with wave.open(str(path),"wb") as r:
                r.setnchannels(ch);r.setsampwidth(2);r.setframerate(rate);r.writeframes(pcm)
        with wave.open(str(path),"rb") as r:
            assert (r.getnchannels(),r.getsampwidth(),r.getframerate(),r.getnframes())==(ch,2,rate,count)
            assert r.readframes(count)==pcm
        audio[sid]=dict(id=sid,path="../"+folder+"/"+name if folder else name,channels=ch,rate=rate,count=count,sourceCount=originalCount,sourceMp3=sha,sha256=W["sha"](path.read_bytes()))
    manifest=dict(schema="bvn33-sasuke-air-u/v1",source=S["SHA"],actor=548,start=112,shapes=SHAPES,cells=cells,
          outer=S["OUT"],body=S["BODY"],attack=HIT,cues=CUES,audio=audio,
          atlas=dict(path="air-u.png",width=width,height=height,sha256=W["sha"](png)))
    doc=(json.dumps(manifest,separators=(",",":"))+"\n").encode()
    (dest/"manifest.json").write_bytes(doc)
    print(W["sha"](doc))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("source","jar","dest"):p.add_argument(n,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.dest)
