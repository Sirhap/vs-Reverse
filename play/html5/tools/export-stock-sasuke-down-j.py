#!/usr/bin/env python3
"""Original base Sasuke F2 #548 ground S+J (not curse or Susano'o)."""
import argparse
import json
import math
import struct
import subprocess
import wave
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory
from PIL import Image

S=runpy.run_path(str(Path(__file__).with_name("export-stock-sasuke-movement.py")))
W,T,J=S["W"],S["T"],S["J"]
SHAPES=(128,128,130,130,132,132,134,134,136,136,138,138,140,140,142,142)+(144,)*13+(146,146)
H1=(90202,0,0,44321,-697,-215)
H2=(70767,0,0,52449,123,-436)
CUES={274:"730002dc500000",278:"7600080100000000914fb950"}
SOUND_DEFS={115:(47,23040,0,44100,2,"2cdae8f1f5924c22bde17e9721ceb47f3cbaceeb94e9e72aa33a3c02e1215a38"),118:(42,8261,1633,22050,1,"aa640383ff8f8cbe1cf42541a72e6825ffbd731531d7a307f536c7807b7a3302")}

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
    states=J["tracked_frames"](tags,set(range(269,300)))
    cues={};label={};f=1
    for kind,data in tags:
        if kind==1:f+=1
        if kind==43:label[f]=data.rstrip(b"\0").decode()
        if 269<=f<=299 and kind in (15,89):
            assert kind==15
            cues[f]=data.hex()
    assert label[269]=="砍技1" and label[306]=="砍技2" and cues==CUES
    for f,shape in enumerate(SHAPES,269):
        l,slots=states[f]
        active=H1 if 279<=f<=280 else H2 if 281<=f<=282 else None
        assert l==("砍技1" if f==269 else None) and set(slots)==({1,23,24,26} if active else {1,23,26})
        assert slots[1][:3]==(7,(65536,0,0,65536,10,9),"AImain")
        assert slots[23]==(shape,(65536,0,0,65536,-643,-558),None,J["COLOR_IDENTITY"])
        assert slots[26]==(6,S["BODY"],"bdmn",J["COLOR_IDENTITY"])
        if active:assert slots[24]==(6,active,"kj1atm",J["COLOR_IDENTITY"])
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
        cells[sid]=dict(crop=rects[sid],x=(-11-643+l)/20,y=(-454+65582/65536*(-558+t))/20,
                        width=w,height=h*65582/65536,rgba=W["sha"](px),alpha=W["sha"](px[3::4]))
    (dest/"down-j.png").write_bytes(png)
    audio={}
    for sid,(flag,count,seek,rate,ch,sha) in SOUND_DEFS.items():
        raw=get(14,sid);payload=raw[9:]
        assert (raw[2],*struct.unpack_from("<Ih",raw,3))==(flag,count,seek) and W["sha"](payload)==sha
        pcm=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=payload,capture_output=True,check=True).stdout
        need=(seek+count)*ch*2
        assert need<=len(pcm)<need+1152*ch*2
        pcm=pcm[seek*ch*2:need]
        if sid==115:
            playable=20700;pcm=pcm[:playable*4];startSound=274
        else:
            playable=count;startSound=278
            pcm=b"".join(struct.pack("<hh",*(abs(v)*level//32768*(1 if v>=0 else -1) for level in (20369,20665))) for (v,) in struct.iter_unpack("<h",pcm))
        path=dest/f"sound-{sid}.wav"
        with wave.open(str(path),"wb") as w:w.setparams((2,2,rate,0,"NONE","not compressed"));w.writeframes(pcm)
        name=path.name;digest=W["sha"](path.read_bytes())
        if sid==118:
            # Same DefineSound and exact StartSound envelope as source J3; reuse its signed PCM bytes.
            shared=dest.parent/"stock-sasuke-third-j"/path.name
            assert shared.read_bytes()==path.read_bytes()
            path.unlink();name="../stock-sasuke-third-j/"+name
        audio[startSound]=dict(id=sid,path=name,channels=2,rate=rate,count=playable,sourceCount=count,seek=seek,
            startSoundHex=CUES[startSound],sourceMp3=sha,sha256=digest)
    manifest=dict(schema="bvn33-sasuke-down-j/v1",source=S["SHA"],actor=548,start=269,shapes=SHAPES,cells=cells,
          outer=S["OUT"],body=S["BODY"],attack={279:H1,280:H1,281:H2,282:H2},audio=audio,
          atlas=dict(path="down-j.png",width=width,height=height,sha256=W["sha"](png)))
    doc=(json.dumps(manifest,separators=(",",":"))+"\n").encode()
    (dest/"manifest.json").write_bytes(doc)
    print(W["sha"](doc))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("source","jar","dest"):p.add_argument(n,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.dest)
