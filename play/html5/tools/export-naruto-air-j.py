#!/usr/bin/env python3
"""Extract #737 跳砍 from the exact user-supplied BVN3.3 SWF."""
import argparse
import io
import json
from pathlib import Path
import re
import runpy
import wave

BASE=Path(__file__).resolve().parents[1]
S=runpy.run_path(str(BASE/"tools/export-stock-first-j.py"))
sha,require=S["sha"],S["require"]
OUTER=(65536,0,0,65582,-13,-478)
BODY=(26443,0,0,72356,-245,-416)
HITS={89:(43114,0,0,72816,64,-631),90:(43114,0,0,72816,64,-631),
      91:(47556,0,0,67960,-95,-71),92:(47556,0,0,67960,-95,-71)}
POSES={55:(0,0),57:(0,0),60:(-60,-125),62:(-10,-155),64:(-140,-275),66:(-265,-370)}
FRAMES=[55,55,57,57,60,60,62,62,64,64,66,66]


def bitmap(root,ident):
    x,y=POSES[ident]
    shape=S["definition"](root,2,ident)
    bounds,pos=S["rect"](shape,2)
    require(shape[pos]==1+bool(x or y),"wrong indexed fill count")
    pos+=1;flat=(1310720,0,0,1310720)
    if x or y:
        require(shape[pos]==65 and S["u16"](shape,pos+1)==65535,"missing placeholder")
        m,pos=S["matrix"](shape,pos+3);require(m==flat+(0,0),"wrong placeholder")
    require(shape[pos]==65 and S["u16"](shape,pos+1)==ident-1,"wrong live bitmap")
    m,pos=S["matrix"](shape,pos+3);require(m==flat+(x,y) and shape[pos]==0,"wrong indexed registration")
    tag=S["definition"](root,36,ident-1)
    w,h,rgba=S["decode_bitmap"](tag)
    require(tag[2]==3 and (w,h)==(70,95) and bounds==(x,x+w*20,y,y+h*20),"wrong original indexed actor image")
    return w,h,rgba,ident-1,(x,y)


def export(source,out):
    raw=source.read_bytes();require(sha(raw)==S["SOURCE"]["naruto"][0],"wrong first-form Naruto source")
    root=S["load_timeline"](raw)
    require(S["frame_states"](root,2)[1][1]=={1:(737,OUTER,"mc")},"wrong F2")
    require(S["rect"](S["definition"](root,32,8),2)[0]==(0,1319,0,810),"wrong marker shape")
    marker=S["frame_states"](S["tags"](S["definition"](root,39,9),4),1)[0][1]
    require(marker=={1:(8,S["IDENTITY"],None)},"wrong marker child")
    timeline=list(S["tags"](S["definition"](root,39,737),4))
    states=S["tracked_frames"](timeline,set(range(85,97)))
    clips={ident:bitmap(root,ident) for ident in POSES}
    png,w,h,atlas=S["build_atlas"](clips)
    rows=[];sy=OUTER[3]/65536
    for n,(label,slots) in states.items():
        hit=HITS.get(n);ident=FRAMES[n-85]
        require(label==("跳砍" if n==85 else None) and set(slots)==({1,23,24,32} if hit else {1,23,32}),"wrong air-J frame/placements")
        require(slots[1][2]=="AImain" and slots[32][:3]==(9,BODY,"bdmn"),"wrong body placement")
        require(slots[23]==(ident,(65536,0,0,65536,-493,-844),None,S["COLOR_IDENTITY"]),"wrong painted cel")
        if hit:require(slots[24][:3]==(9,hit,"tkatm"),"wrong active marker")
        dx,dy=clips[ident][4];ax,ay,cw,ch=atlas[ident]
        rows.append(dict(frame=n,shape=ident,sx=ax,sy=ay,sw=cw,sh=ch,x=(-493+dx+OUTER[4])/20,y=((-844+dy)*sy+OUTER[5])/20,width=cw,height=ch*sy,hit=hit))
    events=[];n=1
    for code,data in timeline:
        if 85<=n<=96 and code in (15,89):events.append((n,code,data))
        if code==1:n+=1
    require(events==[(87,15,bytes.fromhex("3a0002a6140000"))],"wrong sound cue/OutPoint")
    scripts=BASE.parents[1]/"decompiled/fighters/naruto/scripts/naruto_fla"
    text=(scripts/"鸣人全动作_1.as").read_text()
    actual={int(n):re.sub(r"\s+","",c).replace("parent.$mc_ctrler.","") for n,c in re.findall(r"internal function frame(\d+)\(\) : \*\s*\{([^}]*)\}",text) if 85<=int(n)<=96}
    require(actual=={85:"setAirMove(true);",92:'setSkillAIR("跳招");',96:"idle();"},"wrong original Air J callbacks")
    outer=(scripts/"MainTimeline.as").read_text().split("internal function frame3()")[0]
    vo=json.loads(re.search(r'this.defineAction\("tk",(\{[^}]+\})\);',outer).group(1))
    require(vo==dict(power=30,hitType=2,hitx=3,hity=8,hurtTime=400,hurtType=0,isBreakDef=False),"wrong source tk")
    original=(BASE/"assets/effects/naruto-j-swing.wav").read_bytes()
    require(sha(original)=="aea0cc09bcad43244dcbcaa9de1776fa149b653f30a98132b05781d72ac92b29","wrong fixture #58")
    with wave.open(io.BytesIO(original),"rb") as inp:
        require((inp.getframerate(),inp.getnchannels(),inp.getsampwidth(),inp.getnframes())==(44100,1,2,8064),"wrong original #58 PCM")
        pcm=inp.readframes(5286)
    buf=io.BytesIO()
    with wave.open(buf,"wb") as wav:wav.setparams((1,2,44100,0,"NONE","not compressed"));wav.writeframes(pcm)
    audio=buf.getvalue()
    out.mkdir(parents=True,exist_ok=True)
    m=dict(schema="bvn33-naruto-air-j/v1",source=dict(fighterSha256=sha(raw),outerFrame=2,actor=737,outer=OUTER),atlas=dict(width=w,height=h,sha256=sha(png)),frames=rows,
           marker=dict(bounds=[0,1319,0,810],body=BODY),hitVO=vo,actions={85:{"airMove":True},92:{"skillAIR":"跳招"},96:{"idle":True}},
           sound=dict(id=58,frame=87,outPoint44100=5286,file="sound-58.wav",rate=44100,samples=5286,channels=1,sha256=sha(audio)))
    for name,data in {"move.png":png,"sound-58.wav":audio,"manifest.json":(json.dumps(m,ensure_ascii=False,indent=2)+"\n").encode()}.items():(out/name).write_bytes(data)


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("naruto",type=Path);p.add_argument("output",type=Path);a=p.parse_args();export(a.naruto,a.output)
