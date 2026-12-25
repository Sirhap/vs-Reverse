#!/usr/bin/env python3
"""Original base Sasuke F2 #548 ground W+J (not curse or Susano'o)."""
import argparse
import json
import math
import struct
import subprocess
import wave
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory
from PIL import Image

S=runpy.run_path(str(Path(__file__).with_name("export-stock-sasuke-movement.py")))
W,T,J=S["W"],S["T"],S["J"]
SHAPES=(148,150,150,152,152,154,154,157,157,157,157,159,159,161,161,163,163,163,163,165,165,167,167,169,169,171,171,173,173,173,173,175,175,177,177,179,179,181,181,183,183,183,183,183,183,183,183,186,186,186)
MARKERS={312:((60166,0,0,114420,-383,-932),"kj21atm"),320:((78116,0,0,109592,-419,-877),"kj21atm"),
329:((79988,0,0,68316,-478,-687),"kj21atm"),331:((51923,0,0,67499,-867,-618),"kj21atm"),341:((62577,0,0,51851,-141,-638),"kj2atm")}
HITS={f+i:v for f,v in MARKERS.items() for i in range(3 if f==341 else 2)}
CUES={312:["9b0000","350000"],320:["320000","350000"],329:["9b0000","350000"],339:["730000"],340:["7600080100000000914fb950"]}
SOUND_DEFS={
50:(47,11520,0,44100,2,"bcee2d735059303cfdf1c4a08c8e22d5f68f41701a33d82adc3d8ad0f9a5d24c"),
53:(46,8064,0,44100,1,"369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826"),
115:(47,23040,0,44100,2,"2cdae8f1f5924c22bde17e9721ceb47f3cbaceeb94e9e72aa33a3c02e1215a38"),
118:(42,8261,1633,22050,1,"aa640383ff8f8cbe1cf42541a72e6825ffbd731531d7a307f536c7807b7a3302"),
155:(47,19584,0,44100,2,"497f2d243b8ae11a2581d61a6beab3d545673e4462e259093dc5f35a339e8c74")}

def export(source,jar,dest):
    raw=source.read_bytes()
    assert W["sha"](raw)==S["SHA"] and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
    root=W["load_timeline"](raw)
    outer=W["frame_states"](root,3)
    assert outer[1][1]=={1:(548,S["OUT"],"mc")} and outer[2][1][1][0]==966
    get=lambda k,s:W["definition"](root,k,s)
    assert W["frame_states"](W["tags"](get(39,6),4),1)[0][1]=={1:(5,W["IDENTITY"],None)}
    assert W["rect"](get(32,5),2)[0]==(0,1319,0,810)
    assert J["tracked_frames"](list(W["tags"](get(39,186),4)),{1})[1][1]=={1:(185,W["IDENTITY"],None,J["COLOR_IDENTITY"])}
    tags=list(W["tags"](get(39,548),4))
    states=J["tracked_frames"](tags,set(range(306,356)))
    cues={};label={};f=1
    for kind,data in tags:
        if kind==1:f+=1
        if kind==43:label[f]=data.rstrip(b"\0").decode()
        if 306<=f<=355 and kind in (15,89):
            assert kind==15
            cues.setdefault(f,[]).append(data.hex())
    assert label[306]=="砍技2" and label[360]=="招1" and cues==CUES
    for f,shape in enumerate(SHAPES,306):
        l,slots=states[f]
        active=HITS.get(f)
        assert l==("砍技2" if f==306 else None) and set(slots)==({1,23,24,26} if active else {1,23,26})
        assert slots[1][:3]==(7,(65536,0,0,65536,10,9),"AImain")
        xy=(-281,-582) if shape==186 else (-1421,-942)
        assert slots[23]==(shape,(65536,0,0,65536,*xy),None,J["COLOR_IDENTITY"])
        assert slots[26]==(6,S["BODY"],"bdmn",J["COLOR_IDENTITY"])
        if active:assert slots[24]==(6,*active,J["COLOR_IDENTITY"])
    dest.mkdir(parents=True,exist_ok=True)
    clips={}
    with TemporaryDirectory() as td:
        td=Path(td);ids=sorted(set(SHAPES))
        for fmt in ("png","svg"):
            T["ffdec"](jar,source,td/fmt,None,",".join(str(185 if sid==186 else sid) for sid in ids),"shape",fmt)
        for sid in ids:
            shape=185 if sid==186 else sid
            (l,r,t,b),_=W["rect"](get(2,shape),2)
            assert T["translated_origin"](next((td/"svg").rglob(f"{shape}.svg")))==(-l/20,-t/20)
            image=Image.open(next((td/"png").rglob(f"{shape}.png"))).convert("RGBA")
            assert image.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
            clips[sid]=(*image.size,image.tobytes(),None,(l,t))
    png,width,height,rects=W["build_atlas"](clips)
    cells={}
    for sid,(w,h,px,_,(l,t)) in clips.items():
        x,y=(-281,-582) if sid==186 else (-1421,-942)
        cells[sid]=dict(crop=rects[sid],x=(-11+x+l)/20,y=(-454+65582/65536*(y+t))/20,
                        width=w,height=h*65582/65536,rgba=W["sha"](px),alpha=W["sha"](px[3::4]))
    (dest/"up-j.png").write_bytes(png)
    audio={}
    for sid,(flag,count,seek,rate,ch,sha) in SOUND_DEFS.items():
        raw=get(14,sid);payload=raw[9:]
        assert (raw[2],*struct.unpack_from("<Ih",raw,3))==(flag,count,seek) and W["sha"](payload)==sha
        pcm=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=payload,capture_output=True,check=True).stdout
        need=(seek+count)*ch*2
        assert need<=len(pcm)<need+1152*ch*2
        pcm=pcm[seek*ch*2:need]
        playable=count
        if sid==118:
            pcm=b"".join(struct.pack("<hh",*(abs(v)*level//32768*(1 if v>=0 else -1) for level in (20369,20665))) for (v,) in struct.iter_unpack("<h",pcm))
            ch=2
        path=dest/f"sound-{sid}.wav"
        with wave.open(str(path),"wb") as w:w.setparams((ch,2,rate,0,"NONE","not compressed"));w.writeframes(pcm)
        name=path.name;digest=W["sha"](path.read_bytes())
        shared_dir={50:"stock-sasuke-first-j",53:"stock-sasuke-first-j",118:"stock-sasuke-third-j"}.get(sid)
        if shared_dir:
            # Exact existing source DefineSound and StartSound bytes, no duplicate runtime PCM.
            assert (dest.parent/shared_dir/name).read_bytes()==path.read_bytes()
            path.unlink();name="../"+shared_dir+"/"+name
        audio[sid]=dict(id=sid,path=name,channels=ch,rate=rate,count=playable,sourceCount=count,seek=seek,sourceMp3=sha,sha256=digest)
    manifest=dict(schema="bvn33-sasuke-up-j/v1",source=S["SHA"],actor=548,start=306,shapes=SHAPES,cells=cells,
          outer=S["OUT"],body=S["BODY"],attack=HITS,cues=CUES,audio=audio,
          atlas=dict(path="up-j.png",width=width,height=height,sha256=W["sha"](png)))
    doc=(json.dumps(manifest,separators=(",",":"))+"\n").encode()
    (dest/"manifest.json").write_bytes(doc)
    print(W["sha"](doc))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("source","jar","dest"):p.add_argument(n,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.dest)
