#!/usr/bin/env python3
"""Extract #737 跳招/跳招2/跳招3, not the unused 跳招OLD, from the uploaded BVN3.3 SWF."""
import argparse
import json
from pathlib import Path
import re
import runpy

BASE=Path(__file__).resolve().parents[1]
S=runpy.run_path(str(BASE/"tools/export-stock-first-j.py"))
sha,require=S["sha"],S["require"]
OUTER=(65536,0,0,65582,-13,-478)
BODY=(26443,0,0,72356,-245,-416)
HIT=(42176,0,0,56883,-76,-7)
POSES={83:(10,17,63,67),86:(27,-40,62,72),88:(200,260,54,54),90:(337,360,44,45),92:(197,117,62,68)}
FRAMES=[83,83,86,86,83,83,83,86,86,83,83,86,86,88,88,90,90,92,92]


def bitmap(root,ident):
    x,y,w,h=POSES[ident]
    shape=S["definition"](root,2,ident);bounds,pos=S["rect"](shape,2)
    require(shape[pos]==2,"wrong indexed fill count");pos+=1
    flat=(1310720,0,0,1310720)
    require(shape[pos]==65 and S["u16"](shape,pos+1)==65535,"missing placeholder")
    m,pos=S["matrix"](shape,pos+3);require(m==flat+(0,0),"wrong placeholder")
    require(shape[pos]==65 and S["u16"](shape,pos+1)==ident-1,"wrong live bitmap")
    m,pos=S["matrix"](shape,pos+3);require(m==flat+(x,y) and shape[pos]==0,"wrong original indexed registration")
    tag=S["definition"](root,36,ident-1);cw,ch,rgba=S["decode_bitmap"](tag)
    require(tag[2]==3 and (cw,ch)==(w,h) and bounds==(x,x+w*20,y,y+h*20),"wrong source image")
    return w,h,rgba,ident-1,(x,y)


def export(source,out):
    raw=source.read_bytes();require(sha(raw)==S["SOURCE"]["naruto"][0],"wrong first-form Naruto source")
    root=S["load_timeline"](raw)
    require(S["frame_states"](root,2)[1][1]=={1:(737,OUTER,"mc")},"wrong F2")
    require(S["rect"](S["definition"](root,32,8),2)[0]==(0,1319,0,810),"wrong marker shape")
    marker=S["frame_states"](S["tags"](S["definition"](root,39,9),4),1)[0][1]
    require(marker=={1:(8,S["IDENTITY"],None)},"wrong marker child")
    timeline=list(S["tags"](S["definition"](root,39,737),4));states=S["tracked_frames"](timeline,set(range(108,127)))
    clips={ident:bitmap(root,ident) for ident in POSES};png,w,h,atlas=S["build_atlas"](clips)
    rows=[];sy=OUTER[3]/65536;labels={108:"跳招",113:"跳招2",121:"跳招3"}
    for n,(label,slots) in states.items():
        hit=111<=n<=121;ident=FRAMES[n-108];tx,ty=(-673,-760) if n<121 else (-707,-720)
        require(label==labels.get(n) and set(slots)==({1,23,24,32} if hit else {1,23,32}),"wrong modern Air U frame/placements")
        require(slots[1][2]=="AImain" and slots[32][:3]==(9,BODY,"bdmn"),"wrong body placement")
        require(slots[23]==(ident,(65536,0,0,65536,tx,ty),None,S["COLOR_IDENTITY"]),"wrong painted cel")
        if hit:require(slots[24][:3]==(9,HIT,"tzatm"),"wrong live dive marker")
        dx,dy=clips[ident][4];ax,ay,cw,ch=atlas[ident]
        rows.append(dict(frame=n,shape=ident,sx=ax,sy=ay,sw=cw,sh=ch,x=(tx+dx+OUTER[4])/20,y=((ty+dy)*sy+OUTER[5])/20,width=cw,height=ch*sy,hit=hit))
    events=[];n=1
    for code,data in timeline:
        if 108<=n<=126 and code in (15,89):events.append((n,code,data))
        if code==1:n+=1
    require(events==[(109,15,bytes.fromhex("540000"))],"wrong modern Air U sound")
    scripts=BASE.parents[1]/"decompiled/fighters/naruto/scripts/naruto_fla"
    text=(scripts/"鸣人全动作_1.as").read_text()
    actual={int(n):re.sub(r"\s+","",c).replace("parent.$mc_ctrler.","").replace("parent.$effect_ctrler.","") for n,c in re.findall(r"internal function frame(\d+)\(\) : \*\s*\{([^}]*)\}",text) if 108<=int(n)<=126}
    require(actual=={109:'addQi(5);setTouchFloor("跳招3",true);isApplyG(true);movePercent(-0.5,-0.5);shadow(255,0,0);',111:"movePercent(2,1.5);",119:'loop("跳招2");',121:"endShadow();",126:"idle();"},"wrong original Air U callbacks")
    outer=(scripts/"MainTimeline.as").read_text().split("internal function frame3()")[0]
    vo=json.loads(re.search(r'this.defineAction\("tz",(\{[^}]+\})\);',outer).group(1))
    require(vo==dict(power=80,hitType=3,hitx=10,hity=10,hurtTime=400,hurtType=1,isBreakDef=False),"wrong source tz")
    sourceSound=(BASE/"assets/naruto-zhao3/sound-84.wav").read_bytes()
    sourceMeta=json.loads((BASE/"assets/naruto-zhao3/manifest.json").read_text())["audio"]["84"]
    require(sha(sourceSound)==sourceMeta["sha256"] and sourceMeta["rate"]==22050 and sourceMeta["samples"]==8064 and sourceMeta["channels"]==2,"wrong pre-existing original #84")
    out.mkdir(parents=True,exist_ok=True)
    m=dict(schema="bvn33-naruto-air-u/v1",source=dict(fighterSha256=sha(raw),outerFrame=2,actor=737,outer=OUTER,obsoleteAirU=101),atlas=dict(width=w,height=h,sha256=sha(png)),frames=rows,
      marker=dict(bounds=[0,1319,0,810],body=BODY,tz=HIT),hitVO=vo,
      actions={109:{"addQi":5,"touchFloor":"跳招3","isApplyG":True,"movePercent":[-.5,-.5],"shadow":[255,0,0]},111:{"movePercent":[2,1.5]},119:{"loop":"跳招2"},121:{"endShadow":True},126:{"idle":True}},
      sound=dict(id=84,frame=109,file="../naruto-zhao3/sound-84.wav",rate=22050,samples=8064,channels=2,sha256=sha(sourceSound)))
    for name,data in {"move.png":png,"manifest.json":(json.dumps(m,ensure_ascii=False,indent=2)+"\n").encode()}.items():(out/name).write_bytes(data)


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("naruto",type=Path);p.add_argument("output",type=Path);a=p.parse_args();export(a.naruto,a.output)
