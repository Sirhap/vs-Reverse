#!/usr/bin/env python3
"""Original base #548 W+I: reflected art at depth 23/24 and rotated sbs2/sbs markers."""
import argparse,json,runpy,math,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
S=runpy.run_path(str(Path(__file__).with_name("export-stock-sasuke-movement.py")));W,T,J=S["W"],S["T"],S["J"]
CUES={625:"7600080100000000914fb950",626:"380100"}
SHAPES=[303]*2+[305]*2+[307]*8+[309]*2+[311]*2+[315]*2+[317]*2+[319]*2+[321]*2+[323]*2+[325]*2+[323]*2+[325]*2+[326]*2+[328]*2+[330]*4
def export(source,jar,out):
    raw=source.read_bytes();assert W["sha"](raw)==S["SHA"] and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
    r=W["load_timeline"](raw);get=lambda k,i:W["definition"](r,k,i)
    assert W["frame_states"](r,3)[1][1]=={1:(548,S["OUT"],"mc")}
    tags=list(W["tags"](get(39,548),4));fr=J["tracked_frames"](tags,set(range(611,652)))
    markers={};cues={};shape=[];n=1
    for k,d in tags:
        if k==1:n+=1
        if 611<=n<651 and k in (15,89):assert k==15 and n not in cues;cues[n]=d.hex()
    assert cues==CUES
    for f in range(611,651):
        label,z=fr[f];assert label==("上必杀" if f==611 else None)
        body=f<=612 or f>=636;hit=627<=f<=642
        sd=24 if f in (627,628) else 23;hd=25 if sd==24 else 24
        assert set(z)=={1,sd}|({26} if body else set())|({hd} if hit else set())
        if body:assert z[26]==(6,S["BODY"],"bdmn",J["COLOR_IDENTITY"])
        if hit:
            target=("sbs2atm" if f<=628 else "sbsatm",[690,132538,-217179,1135,1330,-1505])
            assert z[hd]==(6,tuple(target[1]),target[0],J["COLOR_IDENTITY"]);markers[f]=target
        sid,mt,name,color=z[sd];assert mt==(-65536,0,0,65536,1917,-1558) and name is None and color==J["COLOR_IDENTITY"];shape.append(sid)
    assert shape==SHAPES
    out.mkdir(parents=True,exist_ok=True);clips={}
    with TemporaryDirectory() as tmp:
        td=Path(tmp);sel=",".join(map(str,sorted(set(shape))))
        for fmt in ("png","svg"):T["ffdec"](jar,source,td/fmt,None,sel,"shape",fmt)
        for sid in set(shape):
            l,right,t,b=W["rect"](get(22 if sid==315 else 2,sid),2)[0]
            assert T["translated_origin"](next((td/"svg").rglob(f"{sid}.svg")))==(-l/20,-t/20)
            im=Image.open(next((td/"png").rglob(f"{sid}.png"))).convert("RGBA");assert im.size==(math.ceil((right-l)/20),math.ceil((b-t)/20))
            clips[sid]=(*im.size,im.tobytes(),None,(l,t))
    png,w,h,rects=W["build_atlas"](clips);(out/"actor.png").write_bytes(png)
    cells={sid:dict(crop=rects[sid],x=(-11+1917-l)/20,y=(-454+65582/65536*(-1558+t))/20,width=sw,height=sh*65582/65536,alpha=W["sha"](px[3::4])) for sid,(sw,sh,px,_,(l,t)) in clips.items()}
    snd={}
    for sid,flag,count,rate,sha in [(118,42,8261,22050,"aa640383ff8f8cbe1cf42541a72e6825ffbd731531d7a307f536c7807b7a3302"),(312,38,13759,11025,"1cc55757f3adb17849d1f6a01846b2d60a814a359b8c4a75dc4d1a8e42339003")]:
        data=get(14,sid);assert (data[2],*struct.unpack_from("<Ih",data,3))==(flag,count,1633) and W["sha"](data[9:])==sha
        pcm=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=data[9:],capture_output=True,check=True).stdout
        assert len(pcm)>=(count+1633)*2
        pcm=pcm[3266:(count+1633)*2];ch=1
        if sid==118:
            pcm=b"".join(struct.pack("<hh",*(abs(v)*level//32768*(1 if v>=0 else -1) for level in (20369,20665))) for (v,) in struct.iter_unpack("<h",pcm));ch=2
        path=out/f"sound-{sid}.wav"
        with wave.open(str(path),"wb") as f:f.setparams((ch,2,rate,0,"NONE","not compressed"));f.writeframes(pcm)
        name=path.name;digest=W["sha"](path.read_bytes())
        if sid==118:
            name="../stock-sasuke-third-j/"+name;assert (out/name).read_bytes()==path.read_bytes();path.unlink()
        snd[sid]=dict(path=name,rate=rate,count=count,channels=ch,sha256=digest)
    doc=(json.dumps(dict(schema="bvn33-sasuke-up-bisha/v1",source=S["SHA"],actor=548,start=611,frames=shape,cells=cells,outer=S["OUT"],body=S["BODY"],markers=markers,cues=CUES,atlas=dict(path="actor.png",width=w,height=h,sha256=W["sha"](png)),sounds=snd),separators=(",",":"))+"\n").encode()
    (out/"manifest.json").write_bytes(doc);print(W["sha"](doc),w,h,snd)
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("source","jar","out"):p.add_argument(n,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.out)
