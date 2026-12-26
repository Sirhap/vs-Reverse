#!/usr/bin/env python3
"""Authenticate ordinary #548 throw-1 and reuse the six exact existing J3 shapes/sound."""
import argparse,json,runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image

S=runpy.run_path(str(Path(__file__).with_name("export-stock-sasuke-movement.py")))
W,T,J=S["W"],S["T"],S["J"]
def export(source,jar,dest):
    raw=source.read_bytes()
    assert W["sha"](raw)==S["SHA"] and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
    r=W["load_timeline"](raw)
    assert W["frame_states"](r,3)[1][1]=={1:(548,S["OUT"],"mc")}
    get=lambda k,i:W["definition"](r,k,i)
    assert W["frame_states"](W["tags"](get(39,6),4),1)[0][1]=={1:(5,W["IDENTITY"],None)}
    assert W["rect"](get(32,5),2)[0]==(0,1319,0,810)
    tags=list(W["tags"](get(39,548),4));frames=J["tracked_frames"](tags,set(range(224,247))|set(range(487,508)))
    shared=dest.parent/"stock-sasuke-third-j";doc=(shared/"manifest.json").read_bytes()
    assert W["sha"](doc)=="5e985051e1a418727996c6aac50ef91cfef9424415e8a0bb299ee16a7081d4e3"
    j3=json.loads(doc);sound=j3["audio"]["229"];cue=sound["startSoundHex"]
    assert W["sha"]((shared/sound["path"]).read_bytes())==sound["sha256"]
    assert W["sha"](get(14,118)[9:])==sound["sourceMp3"]
    assert W["sha"]((shared/j3["atlas"]["path"]).read_bytes())==j3["atlas"]["sha256"]
    mapped=[None]*5+[227,229,229,231,231,233,233,235,244,244]
    h1=(43951,0,0,70498,150,-542);h2=(69086,0,0,70498,-116,-482)
    f=1;found=[]
    for k,d in tags:
        if 487<=f<=501 and k in (15,89):found.append([f,k,d.hex()])
        if k==1:f+=1
    assert found==[[492,15,cue]] and frames[507][0]=="摔2"
    for f,jf in enumerate(mapped,487):
        label,slots=frames[f];marker=("sh1atm",h1) if f in (488,489) else ("sh12atm",h2) if f in (493,494) else None
        assert label==("摔1" if f==487 else None) and set(slots)==({1,23,24,27} if marker else {1,23,27})
        assert slots[27]==(6,S["BODY"],"bdmn",J["COLOR_IDENTITY"])
        if marker:assert slots[24]==(6,marker[1],marker[0],J["COLOR_IDENTITY"])
        if jf:
            old=frames[jf][1][23];assert old[0]==j3["shapes"][jf-224]
            assert old[1][-2:]==(-463,-600)
            assert slots[23]==(old[0],(*old[1][:4],-468,-600),old[2],old[3])
        else:assert slots[23]==(256,(65536,0,0,65536,-2745,-851),None,J["COLOR_IDENTITY"])
    dest.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as tmp:
        td=Path(tmp)
        for fmt in ("png","svg"):T["ffdec"](jar,source,td/fmt,None,"256","shape",fmt)
        l,r,t,b=W["rect"](get(2,256),2)[0];assert (l,r,t,b)==(2211,3611,0,1640)
        assert T["translated_origin"](next((td/"svg").rglob("256.svg")))==(-l/20,-t/20)
        png=next((td/"png").rglob("256.png")).read_bytes()
        image=Image.open(next((td/"png").rglob("256.png"))).convert("RGBA");assert image.size==(70,82)
        (dest/"capture.png").write_bytes(png)
    origin=[(-11-2745+l)/20,(-454+65582/65536*(-851+t))/20]
    m=dict(schema="bvn33-sasuke-throw1/v1",source=S["SHA"],actor=548,start=487,sharedJ3=mapped,sharedX=-.25,
        body=S["BODY"],outer=S["OUT"],marker={488:h1,489:h1,493:h2,494:h2},
        catchArt=dict(shape=256,path="capture.png",sha256=W["sha"](png),alpha=W["sha"](image.tobytes()[3::4]),origin=origin,size=[70,82*65582/65536]),
        sound=dict(frame=492,id=118,sourceFrame=229,cue=cue,samples=8261))
    serialized=(json.dumps(m,separators=(",",":"))+"\n").encode();(dest/"manifest.json").write_bytes(serialized)
    print(W["sha"](serialized))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("source","jar","dest"):p.add_argument(n,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.dest)
