#!/usr/bin/env python3
"""Base Sasuke's detached S+I fire #401. Distinguish attack expiry F14 and visual end F31."""
import argparse,json,runpy,math,struct
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
S=runpy.run_path(str(Path(__file__).with_name("export-stock-sasuke-movement.py")));W,T,J=S["W"],S["T"],S["J"]
def export(source,jar,out):
    raw=source.read_bytes();assert W["sha"](raw)==S["SHA"] and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
    r=W["load_timeline"](raw);get=lambda k,i:W["definition"](r,k,i)
    d=get(39,401);assert struct.unpack_from("<HH",d)==(401,35)
    tags=list(W["tags"](d,4));assert not any(k in (15,89) for k,_ in tags)
    fr=J["tracked_frames"](tags,set(range(1,36)));frames=[];marker=(173160,0,0,256787,251,173);mt=(71852,54861,-55021,72066,4578,-7181)
    for f,(label,z) in fr.items():
        assert label is None
        if f>=31:assert not z;frames.append(None);continue
        assert set(z)==({1,2} if 3<=f<=8 else {1})
        if 3<=f<=8:assert z[2]==(6,marker,"cbsatm",J["COLOR_IDENTITY"])
        sid,tr,name,col=z[1];assert tr==mt and name is None and col==J["COLOR_IDENTITY"];frames.append(sid)
    assert frames==[i for i in range(372,401,2) for _ in range(2)]+[None]*5
    out.mkdir(parents=True,exist_ok=True);clips={}
    with TemporaryDirectory() as tmp:
        p=Path(tmp);sel=",".join(map(str,range(372,401,2)))
        for fmt in ("png","svg"):T["ffdec"](jar,source,p/fmt,None,sel,"shape",fmt)
        for sid in range(372,401,2):
            l,right,t,b=W["rect"](get(2,sid),2)[0]
            assert T["translated_origin"](next((p/"svg").rglob(f"{sid}.svg")))==(-l/20,-t/20)
            im=Image.open(next((p/"png").rglob(f"{sid}.png"))).convert("RGBA");assert im.size==(math.ceil((right-l)/20),math.ceil((b-t)/20));clips[sid]=(*im.size,im.tobytes(),None,(l,t))
    png,w,h,rects=W["build_atlas"](clips);(out/"huo.png").write_bytes(png)
    cells={sid:dict(crop=rects[sid],x=l/20,y=t/20,width=sw,height=sh,alpha=W["sha"](px[3::4])) for sid,(sw,sh,px,_,(l,t)) in clips.items()}
    m=dict(schema="bvn33-sasuke-super-huo/v1",source=S["SHA"],actor=548,child=401,placement=[65536,0,0,65536,-33,-238],frames=frames,matrix=mt,marker=marker,cells=cells,atlas=dict(path="huo.png",width=w,height=h,sha256=W["sha"](png)))
    doc=(json.dumps(m,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(doc);print(W["sha"](doc),w,h)
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("source","jar","out"):p.add_argument(n,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.out)
