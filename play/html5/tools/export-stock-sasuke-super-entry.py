#!/usr/bin/env python3
"""Base #548 S+I pre-branch F653–683, not the filtered successful branch."""
import argparse,json,runpy,math,struct,subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
S=runpy.run_path(str(Path(__file__).with_name("export-stock-sasuke-movement.py")));W,T,J=S["W"],S["T"],S["J"]
def export(source,jar,out):
    raw=source.read_bytes();assert W["sha"](raw)==S["SHA"] and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
    r=W["load_timeline"](raw);get=lambda k,i:W["definition"](r,k,i)
    assert W["frame_states"](r,3)[1][1]=={1:(548,S["OUT"],"mc")}
    tags=list(W["tags"](get(39,548),4));fr=J["tracked_frames"](tags,set(range(653,684)))
    cues=[];n=1
    for k,d in tags:
        if k==1:n+=1
        if 653<=n<=683 and k in(15,89):assert k==15;cues.append([n,d.hex()])
    assert cues==[[667,"3e0000"],[667,"7600080100000000914fb950"]]
    frames=[];markers={};clips={}
    for f,(label,z) in fr.items():
        assert label==("超必杀" if f==653 else None)
        body=f>=667;active=669<=f<=671
        assert set(z)=={1,23}|({26} if body else set())|({24} if active else set())
        if body:assert z[26]==(6,S["BODY"],"bdmn",J["COLOR_IDENTITY"])
        if active:assert z[24]==(6,(0,-99116,111927,0,-194,617),"cbs1atm",J["COLOR_IDENTITY"]);markers[f]=[0,-99116,111927,0,-194,617]
        sid,mt,name,color=z[23];assert mt==(65536,0,0,65536,-625,-1355) and name is None and color==J["COLOR_IDENTITY"];frames.append(sid)
    assert frames==[214]*2+[216]*2+[218]*2+[214]*2+[216]*2+[218]*2+[220]*2+[222]*2+[224]*2+[226]*2+[228]*8+[230]*3
    out.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as tmp:
        p=Path(tmp);sel=",".join(map(str,sorted(set(frames))))
        for fmt in ("png","svg"):T["ffdec"](jar,source,p/fmt,None,sel,"shape",fmt)
        for sid in sorted(set(frames)):
            l,right,t,b=W["rect"](get(2,sid),2)[0];assert T["translated_origin"](next((p/"svg").rglob(f"{sid}.svg")))==(-l/20,-t/20)
            im=Image.open(next((p/"png").rglob(f"{sid}.png"))).convert("RGBA");assert im.size==(math.ceil((right-l)/20),math.ceil((b-t)/20));clips[sid]=(*im.size,im.tobytes(),None,(l,t))
    png,w,h,rects=W["build_atlas"](clips);(out/"actor.png").write_bytes(png)
    cells={sid:dict(crop=rects[sid],x=(-11-625+l)/20,y=(-454+65582/65536*(-1355+t))/20,width=sw,height=sh*65582/65536,alpha=W["sha"](px[3::4])) for sid,(sw,sh,px,_,(l,t)) in clips.items()}
    snd={}
    for sid,flag,count,rate,ch,seek,sha,name in [(62,47,31104,44100,2,0,"f9b01debaa33908b462adca59f1ee12714c01f2791f66fd8166d1c4d904f97f3","../stock-sasuke-up-u/sound-62.wav"),(118,42,8261,22050,1,1633,"aa640383ff8f8cbe1cf42541a72e6825ffbd731531d7a307f536c7807b7a3302","../stock-sasuke-third-j/sound-118.wav")]:
        d=get(14,sid);assert (d[2],*struct.unpack_from("<Ih",d,3))==(flag,count,seek) and W["sha"](d[9:])==sha
        pcm=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=d[9:],capture_output=True,check=True).stdout;assert len(pcm)>=(seek+count)*ch*2;pcm=pcm[seek*ch*2:(seek+count)*ch*2]
        if sid==118:pcm=b"".join(struct.pack("<hh",*(abs(v)*level//32768*(1 if v>=0 else -1) for level in (20369,20665))) for (v,) in struct.iter_unpack("<h",pcm));ch=2
        blob=(out/name).read_bytes();assert blob[44:]==pcm;snd[sid]=dict(path=name,rate=rate,count=count,channels=ch,sha256=W["sha"](blob))
    doc=(json.dumps(dict(schema="bvn33-sasuke-super-entry/v1",source=S["SHA"],actor=548,start=653,frames=frames,cells=cells,outer=S["OUT"],body=S["BODY"],markers=markers,cues=cues,atlas=dict(path="actor.png",width=w,height=h,sha256=W["sha"](png)),sounds=snd),separators=(",",":"))+"\n").encode()
    (out/"manifest.json").write_bytes(doc);print(W["sha"](doc),w,h)
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("source","jar","out"):p.add_argument(n,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.out)
