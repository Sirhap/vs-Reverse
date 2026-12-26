#!/usr/bin/env python3
"""Base #548 neutral I: exact missed and contact-branch cels, attack areas, portrait and cues."""
import argparse,json,math,runpy,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
S=runpy.run_path(str(Path(__file__).with_name("export-stock-sasuke-movement.py")));W,T,J=S["W"],S["T"],S["J"]
CUES={575:"1d0100",578:"200101f00a0000"}
SOUNDS={285:(38,6696,11025,0,"da19d59a663296ca162db855040ee694f6f160baa19672bf8fac1b31c50deb8d"),288:(42,12691,22050,2800,"f1a6eb58546d7139ad2233080554e483ac91eb99a6d21c617a75bc4a633aa3a6")}
def export(source,jar,out):
    raw=source.read_bytes();assert W["sha"](raw)==S["SHA"] and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
    r=W["load_timeline"](raw);get=lambda k,i:W["definition"](r,k,i)
    assert W["frame_states"](r,3)[1][1]=={1:(548,S["OUT"],"mc")}
    assert W["frame_states"](W["tags"](get(39,6),4),1)[0][1]=={1:(5,W["IDENTITY"],None)} and W["rect"](get(32,5),2)[0]==(0,1319,0,810)
    assert any(k==76 and b'\x03\x00bsface2\0' in data for k,data in r)
    assert struct.unpack_from("<BHH",get(36,3),2)==(5,169,120)
    tags=list(W["tags"](get(39,548),4));fr=J["tracked_frames"](tags,set(range(538,601)));shapes=[];cues={};n=1
    for k,d in tags:
        if k==1:n+=1
        if 538<=n<600 and k in (15,89):assert k==15 and n not in cues;cues[n]=d.hex()
    assert cues==CUES
    hit={}
    for f in range(538,600):
        l,z=fr[f];assert l==({538:"必杀",575:"必杀2"}.get(f))
        b=27 if f<=540 else 26 if f>=559 else None
        target=("bs10atm",(47516,0,0,126667,7,-780)) if 558<=f<=574 else ("bsatm",(77608,0,0,126667,262,-777)) if 577<=f<=585 else None
        assert set(z)=={1,23}|({b} if b else set())|({24} if target else set())
        if b:assert z[b]==(6,S["BODY"],"bdmn",J["COLOR_IDENTITY"])
        if target:assert z[24]==(6,target[1],target[0],J["COLOR_IDENTITY"]);hit[f]=target
        sid,mt,name,color=z[23];assert mt==(65536,0,0,65536,-800,-846) and name is None and color==J["COLOR_IDENTITY"];shapes.append(sid)
    ids=sorted(set(shapes));assert ids==list(range(258,286,2))+[287,290,292,294,296,298,300,301]
    out.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as tmp:
        td=Path(tmp);sel=",".join(map(str,ids))
        for fmt in ("png","svg"):T["ffdec"](jar,source,td/fmt,None,sel,"shape",fmt)
        T["ffdec"](jar,source,td/"face",None,"3","image","png")
        face=next((td/"face").rglob("*.png"));im=Image.open(face).convert("RGBA");assert im.size==(169,120);buf=face.read_bytes();(out/"face.png").write_bytes(buf)
        portrait=dict(path="face.png",symbol=3,width=169,height=120,alpha=W["sha"](im.tobytes()[3::4]),sha256=W["sha"](buf))
        clips={}
        for sid in ids:
            box=W["rect"](get(2,sid),2)[0];l,right,t,b=box
            assert T["translated_origin"](next((td/"svg").rglob(f"{sid}.svg")))==(-l/20,-t/20)
            img=Image.open(next((td/"png").rglob(f"{sid}.png"))).convert("RGBA");assert img.size==(math.ceil((right-l)/20),math.ceil((b-t)/20));clips[sid]=(*img.size,img.tobytes(),None,(l,t))
    png,w,h,rects=W["build_atlas"](clips);(out/"bisha.png").write_bytes(png);cells={}
    for sid,(sw,sh,px,_,(l,t)) in clips.items():cells[sid]=dict(crop=rects[sid],x=(-11-800+l)/20,y=(-454+65582/65536*(-846+t))/20,width=sw,height=sh*65582/65536,alpha=W["sha"](px[3::4]))
    sounds={}
    for sid,(flag,count,rate,start,digest) in SOUNDS.items():
        d=get(14,sid);assert (d[2],*struct.unpack_from("<Ih",d,3))==(flag,count,1633) and W["sha"](d[9:])==digest
        pcm=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=d[9:],capture_output=True,check=True).stdout
        i=start*rate//44100;assert len(pcm)>=(1633+count)*2
        samples=pcm[(1633+i)*2:(1633+count)*2];name=f"sound-{sid}.wav"
        with wave.open(str(out/name),"wb") as wr:wr.setparams((1,2,rate,0,"NONE","not compressed"));wr.writeframes(samples)
        blob=(out/name).read_bytes()
        if sid==288:
            shared="../stock-ichigo-ground-u/87.wav";assert (out/shared).read_bytes()==blob
            (out/name).unlink();name=shared
        sounds[sid]=dict(path=name,rate=rate,count=count-i,inPoint44=start,sha256=W["sha"](blob))
    m=dict(schema="bvn33-sasuke-ground-bisha/v1",source=S["SHA"],actor=548,start=538,frames=shapes,cells=cells,outer=S["OUT"],body=S["BODY"],markers=hit,cues=cues,portrait=portrait,atlas=dict(path="bisha.png",width=w,height=h,sha256=W["sha"](png)),sounds=sounds)
    doc=(json.dumps(m,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(doc);print(W["sha"](doc),w,h,sounds)
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for key in ("source","jar","out"):p.add_argument(key,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.out)
