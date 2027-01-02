#!/usr/bin/env python3
"""Export original #629 招1 actor, detached #249/#259 and #250 cue from authorized ZIP."""
import argparse, io, json, math, re, runpy, struct, subprocess, tempfile, wave, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from PIL import Image
S=runpy.run_path(str(Path(__file__).with_name("export-stock-sakura-base.py")))
W,J=S["W"],S["J"]
SHA="ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14"
FFDEC_SHA="3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3"
SOUND_SHA="6aed1b29b1c792eb38e7ddb237dd83ed52d304587b0ab119019e298e41815384"
SHAPES=(223,225,227,229,231,234,236,238,240,242,244,246,248,252,254,256,258,261)
CUE={367:"fa0000",377:"fa0000"}
MARKER=(21526,0,0,32426,-208,-186)
def timeline(records,frames):
    # The original later F423 includes an unrelated blend-only PO3.
    clean=[]; frame=1
    for kind,blob in records:
        if kind==70:
            assert frame==423 and blob[1]==2 and blob[2:4]==b"\x19\0"
            kind,blob=26,blob[:1]+blob[2:-1]
        clean.append((kind,blob))
        if kind==1:frame+=1
    return J["tracked_frames"](clean,frames)
def svg_origin(path):
    g=next(iter(ET.parse(path).getroot()))
    vals=[float(v) for v in re.findall(r"-?\d+(?:\.\d+)?",g.get("transform",""))]
    assert len(vals)==6 and vals[:4]==[1,0,0,1]
    return tuple(vals[4:])
def export(archive,jar,out):
    assert W["sha"](archive.read_bytes())==SHA
    assert W["sha"](jar.read_bytes())==FFDEC_SHA
    with zipfile.ZipFile(archive) as z:
        raw=z.read("assets/fighter/sakura.swf");cfg=z.read("assets/config/fighter.xml")
    assert W["sha"](raw)==S["SOURCE"] and W["sha"](cfg)=="b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624"
    assert ET.fromstring(cfg).find("./fighter[@id='sakura']/file").attrib==dict(url="assets/fighter/sakura.swf",startFrame="1")
    root=W["load_timeline"](raw);get=lambda k,i:W["definition"](root,k,i)
    assert W["frame_states"](root,2)[1][1]=={1:(629,S["STAGE"],"mc")}
    records=lambda i:list(W["tags"](get(39,i),4))
    assert W["frame_states"](records(232),1)[0][1]=={1:(3,W["IDENTITY"],None)}
    assert W["rect"](get(32,3),2)[0]==(0,1319,0,810)
    rows=timeline(records(629),set(range(358,396)));assert rows[358][0]=="招1"
    cues={};frame=1
    for k,d in records(629):
        if 358<=frame<396 and k in (15,89):cues[frame]=d.hex()
        if k==1:frame+=1
    assert cues==CUE
    actor={};spawns={}
    for f,(_,slots) in rows.items():
        assert slots[33][:3]==(14,S["MARKER"],"bdmn")
        assert set(slots)==({1,23,24,33} if f in (367,368,369,377,378,379) else {1,23,33})
        sid,mat,name,color=slots[23];assert sid in SHAPES and not name and color==J["COLOR_IDENTITY"]
        actor[f]=[[sid,mat]]
        if 24 in slots:
            sym,mat,name,color=slots[24];assert name=="zh1atm" and sym==(249 if f<377 else 259) and color==J["COLOR_IDENTITY"]
            if f in (367,377):spawns[f]=[sym,mat]
    assert spawns=={367:[249,(65536,0,0,65536,613,-186)],377:[259,(65536,0,0,65536,703,-6)]}
    bullets={}
    for sym,total,loop,hit,main in [(249,13,6,7,2),(259,22,15,16,4)]:
        assert W["u16"](get(39,sym),2)==total
        b=timeline(records(sym),set(range(1,total+1)))
        labels={};f=1
        for k,d in records(sym):
            if k==43:labels[f]=d.rstrip(b"\0").decode()
            if k==1:f+=1
        assert labels==({6:"loop",7:"hit"} if sym==249 else {8:"loop_start",15:"loop",16:"hit"})
        frames={}
        for f,(_,slots) in b.items():
            assert slots[main][:3]==(232,MARKER,"main") and set(slots)==({main} if f==total else set(range(1,main+1)))
            row=[]
            for dep in sorted(set(slots)-{main}):
                sid,mat,name,color=slots[dep];assert sid in SHAPES and not name and color==J["COLOR_IDENTITY"]
                row.append([sid,mat])
            frames[f]=row
        bullets[sym]=dict(total=total,loopStart=labels and (1 if sym==249 else 8),loop=loop,hit=hit,frames=frames,marker=MARKER)
    with tempfile.TemporaryDirectory() as temp:
        path=Path(temp);source=path/"sakura.swf";source.write_bytes(raw)
        ids=",".join(map(str,SHAPES));clips={};boxes={}
        for fmt in ("png","svg"):
            result=subprocess.run(["java","-Djava.awt.headless=true","-Xmx520m","-jar",str(jar),"-selectid",ids,"-zoom","1","-format","shape:"+fmt,"-export","shape",str(path/fmt),str(source)],capture_output=True,check=True,timeout=180)
            assert b"Export finished." in result.stdout
        for sid in SHAPES:
            l,r,t,b=W["rect"](get(2,sid),2)[0]
            assert svg_origin(next((path/"svg").rglob(f"{sid}.svg")))==(-l/20,-t/20)
            im=Image.open(next((path/"png").rglob(f"{sid}.png"))).convert("RGBA")
            assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
            clips[sid]=(*im.size,im.tobytes(),None,(l,t));boxes[sid]=[l,t,r-l,b-t]
    image,w,h,crops=W["build_atlas"](clips)
    tag=get(14,250);assert W["sha"](tag[9:])==SOUND_SHA and tag[2]>>4==2 and not tag[2]&1
    count,seek=struct.unpack_from("<Ih",tag,3);rate=[5512,11025,22050,44100][(tag[2]>>2)&3]
    assert (count,seek,rate)==(11291,1633,22050)
    pcm=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=tag[9:],capture_output=True,check=True).stdout
    assert (count+seek)*2<=len(pcm),len(pcm)
    audio=io.BytesIO()
    with wave.open(audio,"wb") as stream:
        stream.setparams((1,2,rate,0,"NONE","not compressed"));stream.writeframes(pcm[seek*2:(seek+count)*2])
    files={"actor.png":image,"sound-250.wav":audio.getvalue()}
    manifest=dict(schema="sakura-zhao1/v1",source=S["SOURCE"],actor=629,outer=S["STAGE"],body=S["MARKER"],actorFrames=actor,
                  spawns=spawns,cues={367:250,377:250},bullets=bullets,cells={sid:[*crops[sid],*boxes[sid]] for sid in SHAPES},
                  audio=dict(id=250,rate=rate,channels=1,count=count,seek=seek,rawSHA256=SOUND_SHA),
                  width=w,height=h,files={k:[len(v),W["sha"](v)] for k,v in files.items()})
    files["manifest.json"]=(json.dumps(manifest,separators=(",",":"))+"\n").encode()
    out.mkdir(parents=True,exist_ok=True)
    for name,data in files.items():
        (out/name).write_bytes(data);print(name,len(data),W["sha"](data))
if __name__=="__main__":
    ap=argparse.ArgumentParser(description=__doc__)
    for key in ("archive","jar","out"):ap.add_argument(key,type=Path)
    a=ap.parse_args();export(a.archive,a.jar,a.out)
