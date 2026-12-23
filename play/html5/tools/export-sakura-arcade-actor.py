#!/usr/bin/env python3
"""Reproduce F2 Sakura encounter media from canonical ZIP222; never substitute a fighter."""
import argparse
from io import BytesIO
import json
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import wave
from xml.etree import ElementTree as ET
import zipfile
from PIL import Image

T=Path(__file__).parent
S=runpy.run_path(str(T/'export-stock-sakura-base.py')); W=S["J"]
V=runpy.run_path(str(T/'export-stock-winner-actors.py'))
check,sha=S["require"],S["sha"]
def source_frames(records,requested):
    clean=[];frame=1
    for kind,data in records:
        if kind==70:
            # The sole earlier PO3 adds a blend field on unrelated F423/depth25.
            check(frame==423 and data[1]==2 and data[2:4]==b'\x19\0',"unknown PO3")
            kind,data=26,data[:1]+data[2:-1]
        clean.append((kind,data))
        if kind==1:frame+=1
    return W["tracked_frames"](clean,requested)

def artifact(out,name,raw):
    (out/name).write_bytes(raw);return dict(file=name,bytes=len(raw),sha256=sha(raw))

def sound_wave(tag,out,name):
    flags=tag[2];rate=(5512,11025,22050,44100)[(flags>>2)&3];ch=1+(flags&1)
    samples,seek=struct.unpack_from('<Ih',tag,3)
    check(flags>>4==2 and seek==0,"unexpected authored MP3")
    payload=tag[9:]
    suffix={59:bytes.fromhex("ff030c00000026"),577:bytes.fromhex("3f0e0e00000001")}.get(W["u16"](tag))
    if suffix:
        check(payload.endswith(suffix),"unknown non-MPEG trailer")
        payload=payload[:-len(suffix)]
    pcm=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],
        input=payload,capture_output=True,check=True).stdout
    check(len(pcm)==samples*ch*2,"sound decode length")
    b=BytesIO()
    with wave.open(b,"wb") as w:w.setparams((ch,2,rate,0,"NONE","NONE"));w.writeframes(pcm)
    return dict(**artifact(out,name,b.getvalue()),rate=rate,channels=ch,frames=samples)

def build_actor(main,jar,out,region,callback_checks):
    raw=main.read_bytes();check(sha(raw)==S["ROOT"]["MAIN_SHA"] and sha(jar.read_bytes())==V["FFDEC_SHA"],"source/tool changed")
    with zipfile.ZipFile(BytesIO(raw[526923:526923+65699574])) as z:
        actor=z.read('assets/fighter/sakura.swf');check(sha(actor)==S["SOURCE"],"wrong Sakura")
    root=W["load_timeline"](actor);get=lambda k,i:W["definition"](root,k,i)
    check(W["frame_states"](root,2)[1][1]=={1:(629,S["STAGE"],"mc")},"wrong actor form")
    rec=list(W["tags"](get(39,629),4));states=source_frames(rec,region)
    f=1;events=[]
    for k,d in rec:
        if k==1:f+=1
        if f in region and k in (15,18,19,45,89):events.append((f,k,d))
    shapes={};cells=[];nested={}
    with tempfile.TemporaryDirectory() as tmp:
        p=Path(tmp);swf=p/"sakura.swf";swf.write_bytes(actor)
        subprocess.run(["java","-Djava.awt.headless=true","-Xmx520m","-jar",str(jar),"-selectclass","sakura_fla.*",
            "-format","script:as","-export","script",str(p/"as"),str(swf)],capture_output=True,check=True,timeout=120)
        scripts=p/"as/scripts/sakura_fla";script=(scripts/"樱_1.as").read_text()
        for frame,callback in callback_checks.items():
            body=script.split("function frame"+str(frame)+"()",1)[1].split("}",1)[0]
            check("parent.$mc_ctrler."+callback+"();" in body,"source callback mismatch")
        main_script=(scripts/"MainTimeline.as").read_text()
        check(not any(s in main_script for s in ("defineDieSound","defineHurtSound","defineHurtFlySound")),"voice registration changed")
        for f,(label,slots) in states.items():
            check(set(slots)==({1,23,27} if 932<=f<=944 else {1,23}),"unrecognized pose layer")
            check(slots[1]==(5,(65536,0,0,65536,10,9),"AImain",W["COLOR_IDENTITY"]),"wrong AI layer")
            if 27 in slots:check(slots[27]==(14,S["MARKER"],"bdmn",W["COLOR_IDENTITY"]),"incorrect body")
            sid,m,name,color=slots[23]
            check(m[0] in (65536,-65536) and m[1:4]==(0,0,65536) and name is None and color==W["COLOR_IDENTITY"],"pose transform")
            phases=[(0,sid)]
            if sid in (553,612):
                t=get(39,sid);n=W["u16"](t,2);nested[f]=n;phases=[]
                for child,(_,layers) in W["tracked_frames"](W["tags"](t,4),set(range(1,n+1))).items():
                    check(set(layers)=={1} and layers[1][1:]==(W["IDENTITY"],None,W["COLOR_IDENTITY"]),"unsupported nested pose")
                    phases.append((child,layers[1][0]))
            for child,leaf in phases:
                shapes[leaf]=W["rect"](get(2,leaf),2)[0];cells.append((f,child,leaf,m))
        cuts=V["render_shapes"](jar,swf,shapes,p/"png","png");clips={}
        for leaf,b in shapes.items():
            im=Image.open(cuts[leaf]).convert("RGBA")
            check(im.size==((b[1]-b[0]+19)//20,(b[3]-b[2]+19)//20) and im.getchannel('A').getbbox(),"shape extent")
            clips[leaf]=(*im.size,im.tobytes(),None,(b[0],b[2]))
    png,w,h,rects=W["build_atlas"](clips);out.mkdir(parents=True,exist_ok=True)
    layout=[];outer=S["STAGE"];sy=outer[3]/65536
    for f,child,sid,m in cells:
        x0,y0=clips[sid][-1];flip=m[0]//65536
        layout.append([f,child,sid,(outer[4]+m[4]+flip*x0)/20,(outer[5]+(m[5]+y0)*sy)/20,flip])
    return raw,get,events,dict(source=S["SOURCE"],actor=629,outer=outer,rows=layout,
        cells={i:dict(src=rects[i],rgba=sha(clips[i][2])) for i in clips},nested=nested,
        atlas=dict(**artifact(out,"actor.png",png),width=w,height=h))

def export(main,jar,out):
    raw,get,events,data=build_actor(main,jar,out,set(range(1017,1078)),{1078:"idle"})
    check(events==[(1022,15,bytes.fromhex("480200"))],"wrong intro cue")
    with zipfile.ZipFile(BytesIO(raw[526923:526923+65699574])) as z:
        fighter=ET.fromstring(z.read("assets/config/fighter.xml")).find("fighter[@id='sakura']")
        face=fighter.find("face");faces={}
        for key,attr,size in (("small","url",(50,48)),("big","big_url",(245,62)),("bar","bar_url",(102,64)),("win","win_url",(300,250))):
            member=face.get(attr);raw=z.read(member);im=Image.open(BytesIO(raw))
            check(im.size==size,"invalid portrait")
            faces[key]=dict(**artifact(out,key+".png",raw),width=im.width,height=im.height,member=member,rgba=sha(im.convert('RGBA').tobytes()))
    data.update(schema="bvn33-sakura-arcade-encounter/v1",faces=faces,intro=[1017,1077,1078],
                audio={1022:sound_wave(get(14,584),out,"intro.wav")},deathVoice=None)
    b=(json.dumps(data,ensure_ascii=False,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(b);print(sha(b))

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for k in ("main","jar","output"):p.add_argument(k,type=Path)
    a=p.parse_args();export(a.main,a.jar,a.output)
