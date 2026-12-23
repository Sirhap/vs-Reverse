#!/usr/bin/env python3
"""Reproduce neutral 砍1 from base Sasuke F2/#548, never F3/#966."""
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

S = runpy.run_path(str(Path(__file__).with_name("export-stock-sasuke-movement.py")))
W, T, J = S["W"], S["T"], S["J"]
SHAPES = (80,80,82,82,84,84,86,86,88,88,88,88,88,88,88,90,90)
HIT = (47161,0,0,44850,-35,-243)
SOUNDS = {
    164: (50, 2, 11520, "bcee2d735059303cfdf1c4a08c8e22d5f68f41701a33d82adc3d8ad0f9a5d24c"),
    165: (53, 1, 8064, "369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826"),
}

def export(source, jar, dest):
    raw = source.read_bytes()
    assert W["sha"](raw)==S["SHA"] and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
    root = W["load_timeline"](raw)
    outer = W["frame_states"](root,3)
    assert outer[1][1]=={1:(548,S["OUT"],"mc")} and outer[2][1][1][0]==966
    get = lambda kind, sid: W["definition"](root,kind,sid)
    assert W["frame_states"](W["tags"](get(39,6),4),1)[0][1]=={1:(5,W["IDENTITY"],None)}
    assert W["rect"](get(32,5),2)[0]==(0,1319,0,810)
    tags = list(W["tags"](get(39,548),4))
    states = J["tracked_frames"](tags,set(range(161,178)))
    cues,labels,f = [],{},1
    for kind,data in tags:
        if kind==1: f+=1
        if kind==43: labels[f]=data.rstrip(b"\0").decode()
        if 161<=f<=177 and kind in (15,89): cues.append((f,kind,data))
    assert (labels[161],labels[187],labels[538])==("砍1","砍2","必杀")
    assert cues==[(164,15,b"\x32\0\0"),(165,15,b"\x35\0\0")]
    for f,shape in enumerate(SHAPES,161):
        label,slots = states[f]
        active = 167<=f<=169
        assert label==("砍1" if f==161 else None) and set(slots)==({1,23,24,26} if active else {1,23,26})
        assert slots[1][:3]==(7,(65536,0,0,65536,10,9),"AImain")
        assert slots[23]==(shape,(65536,0,0,65536,-465,-617),None,J["COLOR_IDENTITY"])
        assert slots[26]==(6,S["BODY"],"bdmn",J["COLOR_IDENTITY"])
        if active: assert slots[24]==(6,HIT,"k1atm",J["COLOR_IDENTITY"])
    dest.mkdir(parents=True,exist_ok=True)
    clips={}
    with TemporaryDirectory() as td:
        td=Path(td)
        ids=sorted(set(SHAPES))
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
        cells[sid]=dict(crop=rects[sid],x=(-11-465+l)/20,y=(-454+65582/65536*(-617+t))/20,
                        width=w,height=h*65582/65536,rgba=W["sha"](px),alpha=W["sha"](px[3::4]))
    (dest/"first-j.png").write_bytes(png)
    audio={}
    for frame,(sid,channels,count,mp3pin) in SOUNDS.items():
        sound=get(14,sid)
        assert sound[2]==(47 if channels==2 else 46) and struct.unpack_from("<Ih",sound,3)==(count,0)
        assert W["sha"](sound[9:])==mp3pin
        pcm=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],
                           input=sound[9:],capture_output=True,check=True).stdout
        assert len(pcm)==channels*2*count
        path=dest/f"sound-{sid}.wav"
        with wave.open(str(path),"wb") as wav:
            wav.setparams((channels,2,44100,0,"NONE","not compressed")); wav.writeframes(pcm)
        audio[frame]=dict(id=sid,path=path.name,channels=channels,rate=44100,count=count,mp3=mp3pin,sha256=W["sha"](path.read_bytes()))
    manifest=dict(schema="bvn33-sasuke-1j/v1",source=S["SHA"],actor=548,start=161,shapes=SHAPES,cells=cells,
                  outer=S["OUT"],body=S["BODY"],attack=HIT,active=[167,168,169],audio=audio,
                  atlas=dict(path="first-j.png",width=width,height=height,sha256=W["sha"](png)))
    doc=(json.dumps(manifest,separators=(",",":"))+"\n").encode()
    (dest/"manifest.json").write_bytes(doc)
    print(W["sha"](doc))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for name in ("source","jar","dest"):p.add_argument(name,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.dest)
