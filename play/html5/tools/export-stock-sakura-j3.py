#!/usr/bin/env python3
"""Original #629 J3 (F210–242), exact rectangle, layered shape and sound references."""
import argparse, json, math, runpy, subprocess, tempfile, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from PIL import Image

S=runpy.run_path(str(Path(__file__).with_name("export-stock-sakura-base.py")))
W,J=S["W"],S["J"]
Z=runpy.run_path(str(Path(__file__).with_name("export-stock-sakura-zhao1.py")))
SHA="ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14"
JAR_PIN="3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3"
M=(34776,0,0,41489,3,-314)
SHAPES=(126,128,130,132,134,136,139,141,143)
SOUND={58:"9c198743f34081730cac316f21efaab6aa9e6c6dfc9e574327f58f63c898f3a9",137:"aa640383ff8f8cbe1cf42541a72e6825ffbd731531d7a307f536c7807b7a3302"}
START_SOUND={212:"3a0000",218:"8900080100000000914fb950"}

def export(archive,jar,out):
    assert W["sha"](archive.read_bytes())==SHA and W["sha"](jar.read_bytes())==JAR_PIN
    with zipfile.ZipFile(archive) as z: raw=z.read("assets/fighter/sakura.swf")
    assert W["sha"](raw)==S["SOURCE"]; root=W["load_timeline"](raw)
    assert W["frame_states"](root,2)[1][1]=={1:(629,S["STAGE"],"mc")}
    actor=W["definition"](root,39,629);assert W["u16"](actor,2)==1156
    tags=list(W["tags"](actor,4)); states=J["tracked_frames"](tags,set(range(210,244)))
    assert W["rect"](W["definition"](root,32,13),2)[0]==(0,1319,0,810)
    mark=lambda m:S["stage_rect"](S["bounds"](m,0,0,1319/20,810/20))
    rows=[];ci=J["COLOR_IDENTITY"]
    for f in range(210,243):
        label,layers=states[f]
        sid=126 if f==210 else 128 if f==211 else 130 if f<214 else 132 if f<216 else 134 if f<218 else 136 if f<222 else 139 if f<224 else 141 if f<226 else 143
        active=f in (220,221)
        assert label==("砍3" if f==210 else None)
        assert layers=={1:(5,(65536,0,0,65536,10,9),"AImain",ci),29:(14,S["MARKER"],"bdmn",ci),23:(sid,(65536,0,0,65536,-333,-640),None,ci),**({24:(14,M,"k3atm",ci)} if active else {})}
        rows.append(dict(frame=f,shape=sid,active=active))
    frame=1;events={}
    for k,d in tags:
        if k==1:frame+=1
        elif 210<=frame<243 and k in (15,89): events[frame]=d.hex()
    assert events==START_SOUND
    for sid,pin in SOUND.items(): assert W["sha"](W["definition"](root,14,sid)[9:])==pin
    # Both exact StartSound records are reused by the existing signed skill2
    # pack at F329. Avoid exporting duplicate PCM; keep the original envelope
    # reference identical to the preexisting sound.
    with tempfile.TemporaryDirectory() as temp:
        t=Path(temp);s=t/"sakura.swf";s.write_bytes(raw);ids=",".join(map(str,SHAPES));clips={};offsets={}
        for fmt in ("png","svg"):
            cmd=["java","-Djava.awt.headless=true","-Xmx520m","-jar",str(jar),"-selectid",ids,"-zoom","1","-format","shape:"+fmt,"-export","shape",str(t/fmt),str(s)]
            r=subprocess.run(cmd,capture_output=True,check=True,timeout=180);assert b"Export finished." in r.stdout
        for sid in SHAPES:
            l,r,top,bottom=W["rect"](W["definition"](root,2,sid),2)[0]
            assert Z["svg_origin"](next((t/"svg").rglob(f"{sid}.svg")))==(-l/20,-top/20)
            im=Image.open(next((t/"png").rglob(f"{sid}.png"))).convert("RGBA")
            assert im.size==(math.ceil((r-l)/20),math.ceil((bottom-top)/20))
            clips[sid]=(*im.size,im.tobytes(),None,(l,top));offsets[sid]=(l,top)
    png,w,h,crops=W["build_atlas"](clips)
    for row in rows:
        sid=row["shape"];iw,ih,p,unused,off=clips[sid]
        row["src"]=crops[sid];row["dest"]=S["stage_rect"](S["bounds"]((65536,0,0,65536,-333,-640),*off,iw,ih));row["rgba"]=W["sha"](p)
    manifest=dict(schema="bvn33-sakura-j3/v1",source=S["SOURCE"],actor=629,outer=S["STAGE"],body=mark(S["MARKER"]),attack=mark(M),attackMatrix=M,markerShape=13,markerClip=14,image=dict(file="j3.png",width=w,height=h,sha256=W["sha"](png)),cells=rows,cues={212:58,218:137},startSound=START_SOUND,soundRawSHA=SOUND)
    data=(json.dumps(manifest,separators=(",",":"),ensure_ascii=False)+"\n").encode()
    out.mkdir(parents=True,exist_ok=True)
    for name,b in [("manifest.json",data),("j3.png",png)]:
        (out/name).write_bytes(b);print(name,len(b),W["sha"](b),w,h)
if __name__=="__main__":
    p=argparse.ArgumentParser()
    for name in ("archive","jar","output"):p.add_argument(name,type=Path)
    a=p.parse_args();export(a.archive,a.jar,a.output)
