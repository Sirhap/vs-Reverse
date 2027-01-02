#!/usr/bin/env python3
"""Extract signed #629 original ground I (F556-631), checker/HitVO placements and exact SFX references."""
import argparse,io,json,math,runpy,struct,subprocess,tempfile,wave,zipfile
from pathlib import Path
from PIL import Image
Z=runpy.run_path(str(Path(__file__).with_name("export-stock-sakura-zhao1.py")))
W,J,S=Z["W"],Z["J"],Z["S"]
RED=(387,389,391,393,395,397,401,403)
SHAPES=tuple(range(351,410,2))
CHECK=(50442,0,0,70830,-84,-540)
HIT1=(58453,0,0,105128,-86,-795)
HIT2=(95172,0,0,151472,-381,-1045)
HIT3=(100100,0,0,151472,-345,-1044)
CUES={588:"3a0000",615:"fa0000"}
SOUNDS={58:[47,18432,0,44100,2,"9c198743f34081730cac316f21efaab6aa9e6c6dfc9e574327f58f63c898f3a9","../stock-sakura-skill2/sound-58.wav","daa3c26f501f67b1a6d390106b8a82c2b8ecf0a2b99ba04c5d9712a6bcb65404"],250:[42,11291,1633,22050,1,"6aed1b29b1c792eb38e7ddb237dd83ed52d304587b0ab119019e298e41815384","../stock-sakura-zhao1/sound-250.wav","776d3708723d0516d4f70d3140574012f528549012fdc5c0818fa3cf61e5ec2f"]}
def run(archive,jar,out,existing):
    assert W["sha"](archive.read_bytes())==Z["SHA"] and W["sha"](jar.read_bytes())==Z["FFDEC_SHA"]
    with zipfile.ZipFile(archive) as z: raw=z.read("assets/fighter/sakura.swf")
    assert W["sha"](raw)==S["SOURCE"]
    root=W["load_timeline"](raw);get=lambda k,i:W["definition"](root,k,i)
    records=lambda i:list(W["tags"](get(39,i),4))
    assert W["frame_states"](root,2)[1][1]=={1:(629,S["STAGE"],"mc")}
    assert W["rect"](get(32,13),2)[0]==(0,1319,0,810)
    assert W["frame_states"](records(14),1)[0][1]=={1:(13,W["IDENTITY"],None)}
    actor=Z["timeline"](records(629),set(range(556,632)))
    assert actor[556][0]=='必杀' and actor[603][0]=='必杀2'
    cues={};f=1
    for k,d in records(629):
        if 556<=f<632 and k in (15,89):assert k==15;cues[f]=d.hex()
        if k==1:f+=1
    assert cues==CUES
    rows={};markers={}
    for f,(label,slots) in actor.items():
        assert slots[1][:3]==(5,(65536,0,0,65536,10,9),"AImain") and slots[33][:3]==(14,S["MARKER"],"bdmn")
        expected=set((1,23,33))|({24} if 588<=f<=624 else set())|({25} if 616<=f<=619 else set())
        assert set(slots)==expected,(f,slots)
        sid,mat,name,color=slots[23];assert sid in SHAPES and sid not in RED and name is None and color==J["COLOR_IDENTITY"]
        assert mat==(65536,0,0,65536,-550 if f in [598,599,612,613] else -510 if f in [600,601,614,615] else -530,-511)
        rows[f]=[[sid,mat]]
        if 588<=f<=602:assert slots[24]==(14,CHECK,"bs10atm",J["COLOR_IDENTITY"]);markers[f]=["checker",CHECK]
        if 603<=f<=615:assert slots[24]==(14,HIT1,"bs1atm",J["COLOR_IDENTITY"]);markers[f]=["bs1",HIT1]
        if 616<=f<=619:
            m=HIT2 if f<=617 else HIT3;assert slots[25]==(14,m,"bsatm",J["COLOR_IDENTITY"]);markers[f]=["bs",m]
        if 616<=f<=624:
            sid,mat,name,color=slots[24];assert sid in RED and mat==(-65536,0,0,65536,2231,-1476) and name is None and color==((256,256,256,256),(255,0,0,0))
            rows[f].append([sid,mat])
    assert {sid for layers in rows.values() for sid,_ in layers}==set(SHAPES)
    with tempfile.TemporaryDirectory() as t:
        td=Path(t);source=td/"sakura.swf";source.write_bytes(raw)
        ids=",".join(map(str,SHAPES));clips={};boxes={}
        for fmt in ("png","svg"):
            result=subprocess.run(["java","-Djava.awt.headless=true","-Xmx520m","-jar",str(jar),"-selectid",ids,"-zoom","1","-format","shape:"+fmt,"-export","shape",str(td/fmt),str(source)],capture_output=True,check=True,timeout=180)
            assert b"Export finished." in result.stdout
        for sid in SHAPES:
            l,r,t,b=W["rect"](get(2,sid),2)[0]
            assert Z["svg_origin"](next((td/"svg").rglob(f"{sid}.svg")))==(-l/20,-t/20)
            im=Image.open(next((td/"png").rglob(f"{sid}.png"))).convert("RGBA")
            assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
            pixels=bytearray(im.tobytes())
            if sid in RED:
                for i in range(0,len(pixels),4):
                    if pixels[i+3]: pixels[i]=255
            clips[sid]=(*im.size,bytes(pixels),None,(l,t));boxes[sid]=[l,t,r-l,b-t]
    image,w,h,crops=W["build_atlas"](clips); out.mkdir(parents=True,exist_ok=True);(out/"actor.png").write_bytes(image)
    audio={}
    for sid,(flag,count,seek,rate,channels,mp3Sha,path,pin) in SOUNDS.items():
        d=get(14,sid);assert (d[2],*struct.unpack_from("<Ih",d,3))==(flag,count,seek) and W["sha"](d[9:])==mp3Sha
        pcm=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=d[9:],capture_output=True,check=True).stdout
        step=channels*2;assert (count+seek)*step<=len(pcm)
        buf=io.BytesIO()
        with wave.open(buf,"wb") as stream:
            stream.setparams((channels,2,rate,0,"NONE","not compressed"));stream.writeframes(pcm[seek*step:(seek+count)*step])
        name=existing/path; assert name.read_bytes()==buf.getvalue() and W["sha"](buf.getvalue())==pin
        audio[sid]=dict(path=path,channels=channels,rate=rate,samples=count,seek=seek,mp3Sha256=mp3Sha,bytes=len(buf.getvalue()),sha256=pin)
    m=dict(schema="bvn33-sakura-ground-bisha/v1",source=S["SOURCE"],actor=629,outer=S["STAGE"],body=S["MARKER"],rows=rows,markers=markers,cells={sid:[*crops[sid],*boxes[sid]] for sid in SHAPES},red=RED,cues={588:58,615:250},atlas=dict(path="actor.png",bytes=len(image),width=w,height=h,sha256=W["sha"](image)),audio=audio)
    doc=(json.dumps(m,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(doc);print("verified original #629",len(doc),W["sha"](doc),"atlas",len(image),w,h,W["sha"](image),"audio",audio)
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ["archive","jar","out","existing"]:p.add_argument(arg,type=Path)
    a=p.parse_args();run(a.archive,a.jar,a.out,a.existing)
