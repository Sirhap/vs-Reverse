#!/usr/bin/env python3
"""Original base Sasuke F2 #548 ground J2 (not curse or Susano'o)."""
import argparse
import json
import math
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory
from PIL import Image

S=runpy.run_path(str(Path(__file__).with_name("export-stock-sasuke-movement.py")))
W,T,J=S["W"],S["T"],S["J"]
SHAPES=(92,92,94,94,96,96,98,98,100,100,102,102,104,104,106,106)+(108,)*10
H1=(39935,0,0,62339,103,-271)
H2=(38954,0,0,55108,98,-221)
CUES={188:50,189:53,194:50,195:53}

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
    states=J["tracked_frames"](tags,set(range(187,213)))
    cues={};label={};f=1
    for kind,data in tags:
        if kind==1:f+=1
        if kind==43:label[f]=data.rstrip(b"\0").decode()
        if 187<=f<=212 and kind in (15,89):
            assert kind==15 and len(data)==3 and data[2]==0
            cues[f]=int.from_bytes(data[:2],"little")
    assert label[187]=="砍2" and label[224]=="砍3" and cues==CUES
    for f,shape in enumerate(SHAPES,187):
        l,slots=states[f]
        active=H1 if 192<=f<=193 else H2 if 198<=f<=199 else None
        assert l==("砍2" if f==187 else None) and set(slots)==({1,23,24,26} if active else {1,23,26})
        assert slots[1][:3]==(7,(65536,0,0,65536,10,9),"AImain")
        assert slots[23]==(shape,(65536,0,0,65536,-354,-625),None,J["COLOR_IDENTITY"])
        assert slots[26]==(6,S["BODY"],"bdmn",J["COLOR_IDENTITY"])
        if active:assert slots[24]==(6,active,"k2atm",J["COLOR_IDENTITY"])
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
        cells[sid]=dict(crop=rects[sid],x=(-11-354+l)/20,y=(-454+65582/65536*(-625+t))/20,
                        width=w,height=h*65582/65536,rgba=W["sha"](px),alpha=W["sha"](px[3::4]))
    (dest/"second-j.png").write_bytes(png)
    manifest=dict(schema="bvn33-sasuke-2j/v1",source=S["SHA"],actor=548,start=187,shapes=SHAPES,cells=cells,
          outer=S["OUT"],body=S["BODY"],attack={192:H1,193:H1,198:H2,199:H2},audio=CUES,
          atlas=dict(path="second-j.png",width=width,height=height,sha256=W["sha"](png)))
    doc=(json.dumps(manifest,separators=(",",":"))+"\n").encode()
    (dest/"manifest.json").write_bytes(doc)
    print(W["sha"](doc))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("source","jar","dest"):p.add_argument(n,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.dest)
