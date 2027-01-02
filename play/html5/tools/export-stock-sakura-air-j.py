#!/usr/bin/env python3
"""Original #629 air J (F80–91), original marker, shape composition and clipped sound."""
import argparse, json, math, runpy, subprocess, tempfile, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from PIL import Image

S=runpy.run_path(str(Path(__file__).with_name("export-stock-sakura-base.py")))
W,J=S["W"],S["J"]
Z=runpy.run_path(str(Path(__file__).with_name("export-stock-sakura-zhao1.py")))
SHA="ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14"
JAR_PIN="3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3"
M=(47102,0,0,72868,-425,-436)
SHAPES=(42,44,47,49,51,53)
SOUND={45:"369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826"}
START_SOUND={82:"2d0002a6140000"}

def export(archive,jar,out):
    assert W["sha"](archive.read_bytes())==SHA and W["sha"](jar.read_bytes())==JAR_PIN
    with zipfile.ZipFile(archive) as z: raw=z.read("assets/fighter/sakura.swf")
    assert W["sha"](raw)==S["SOURCE"]; root=W["load_timeline"](raw)
    assert W["frame_states"](root,2)[1][1]=={1:(629,S["STAGE"],"mc")}
    actor=W["definition"](root,39,629);assert W["u16"](actor,2)==1156
    tags=list(W["tags"](actor,4)); states=J["tracked_frames"](tags,set(range(80,92)))
    assert W["rect"](W["definition"](root,32,13),2)[0]==(0,1319,0,810)
    mark=lambda m:S["stage_rect"](S["bounds"](m,0,0,1319/20,810/20))
    rows=[];ci=J["COLOR_IDENTITY"]
    for f in range(80,92):
        label,layers=states[f]
        sid=42 if f==80 else 44 if f<83 else 47 if f<85 else 49 if f<88 else 51 if f<90 else 53
        active=f in (85,86)
        assert label==("跳砍" if f==80 else None)
        assert layers=={1:(5,(65536,0,0,65536,10,9),"AImain",ci),29:(14,S["MARKER"],"bdmn",ci),23:(sid,(65536,0,0,65536,-402,-779),None,ci),**({24:(14,M,"tkatm",ci)} if active else {})}
        rows.append(dict(frame=f,shape=sid,active=active))
    frame=1;events={}
    for k,d in tags:
        if k==1:frame+=1
        elif 80<=frame<92 and k in (15,89): events[frame]=d.hex()
    assert events==START_SOUND
    for sid,pin in SOUND.items(): assert W["sha"](W["definition"](root,14,sid)[9:])==pin
    # #45 source PCM already signed via stock-sakura-j1/swing.wav.
    # This original StartSound uses the exclusive stop sample 5286; the loader
    # verifies the existing PCM then slices that exact prefix.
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
        row["src"]=crops[sid];row["dest"]=S["stage_rect"](S["bounds"]((65536,0,0,65536,-402,-779),*off,iw,ih));row["rgba"]=W["sha"](p)
    manifest=dict(schema="bvn33-sakura-air-j/v1",source=S["SOURCE"],actor=629,outer=S["STAGE"],body=mark(S["MARKER"]),attack=mark(M),attackMatrix=M,markerShape=13,markerClip=14,image=dict(file="air-j.png",width=w,height=h,sha256=W["sha"](png)),cells=rows,cues={82:45},startSound=START_SOUND,stopSample=5286,soundRawSHA=SOUND)
    data=(json.dumps(manifest,separators=(",",":"),ensure_ascii=False)+"\n").encode()
    out.mkdir(parents=True,exist_ok=True)
    for name,b in [("manifest.json",data),("air-j.png",png)]:
        (out/name).write_bytes(b);print(name,len(b),W["sha"](b),w,h)
if __name__=="__main__":
    p=argparse.ArgumentParser()
    for name in ("archive","jar","output"):p.add_argument(name,type=Path)
    a=p.parse_args();export(a.archive,a.jar,a.output)
