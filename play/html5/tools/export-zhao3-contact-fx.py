#!/usr/bin/env python3
"""Extract only missing Naruto Z3 hit/guard art and audio. Never execute the SWF."""
import argparse
import io
import json
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import wave

TOOLS=Path(__file__).parent
GROUND=runpy.run_path(str(TOOLS/"export-stock-ground-dash-fx.py"))
HEAVY=runpy.run_path(str(TOOLS/"export-stock-heavy-hit-effects.py"))
S=GROUND["SWF"]
check=GROUND["check"]


def guard_rows(sprite,symbol,frames):
    frame,rows=1,[]
    first=None
    for kind,data,*_ in S.tags(sprite,4):
        if kind==1:
            frame+=1
        elif kind==26:
            shape=S.u16(data,3)
            if first is None:
                first=data
            else:
                check(data[:3]==b"\x03\x01\x00" and len(data)==5,"unexpected guard replacement")
            rows.append((frame,shape,first[:3]+data[3:5]+first[5:]))
        elif kind==28:
            check(frame==(15 if symbol==603 else 11) and data==b"\x01\x00","unexpected guard removal")
        else:
            check(kind in (0,45),"unexpected guard action")
    check(struct.unpack_from("<HH",sprite)==(symbol,frames) and frame==frames+1,"unexpected guard timeline")
    check([(f,s) for f,s,_ in rows]==([(1+2*i,577+4*i) for i in range(7)] if symbol==603 else
          [(1+2*i,545+2*i) for i in range(5)]),"unexpected guard shape order")
    return rows


def export(effect,jar,destination):
    out=GROUND["KO"]["private_output"](destination)
    check(S.sha(jar.read_bytes())==GROUND["TITLE"]["FFDEC_SHA"],"unexpected FFDec")
    raw,body,tags=HEAVY["NORMAL"]["read_source"](effect,HEAVY["NORMAL"]["EFFECT_SHA"])
    GROUND["KO"]["verify_classes"](tuple((k,d) for k,d,*_ in tags),
       {603:"XG_fykan",554:"XG_fyqx",651:"XG_qdjx",519:"XG_kan2",2:"snd_fykan",26:"snd_defx",9:"snd_hit_heavy",27:"snd_kan1",31:"snd_hit11"})
    with tempfile.TemporaryDirectory(dir=out.parent) as temp:
        tmp=Path(temp); built=tmp/"pack"; built.mkdir(mode=0o700)
        HEAVY["export"](effect,jar,tmp/"heavy")
        (tmp/"heavy/heavy-hit.png").rename(built/"heavy-hit.png")
        heavy=json.loads((tmp/"heavy/manifest.json").read_text())["heavyContact"]["art"]
        art={"651":heavy}
        for symbol,length in [(603,15),(554,20)]:
            sprite,start,end=S.definition(tags,39,symbol)
            scratch=tmp/str(symbol);scratch.mkdir()
            art[str(symbol)]=GROUND["art"](scratch,built,raw,body,tags,jar,guard_rows(sprite,symbol,length),start,end,
                                            symbol=symbol,filename=f"guard-{symbol}.png")
        sound={}
        for id,rate,n,seek in [(2,22050,13750,1671),(9,11025,8064,0),(31,22050,30848,1672)]:
            tag,*_=S.definition(tags,14,id);check(struct.unpack("<HBIh",tag[:9])==(id,0x2a if rate==22050 else 0x26,n,seek),"unexpected sound header")
            payload=tag[9:]
            if id==9:
                check(payload[1456:]==bytes.fromhex("ff030c00000013"),"wrong #9 trailer")
                payload=payload[:1456]
            if id==31:
                check(S.sha(payload)=="648fa3f7bda2e50011de4fb9d06991330b2e10f06eb18c23a718ea7d1592afd2","wrong steel voice")
            pcm=subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","pipe:","-f","s16le","pipe:"],input=payload,capture_output=True,check=True).stdout
            check(len(pcm)>=(n+seek)*2,"short PCM")
            buf=io.BytesIO()
            with wave.open(buf,"wb") as wav:
                wav.setparams((1,2,rate,0,"NONE","not compressed"));wav.writeframes(pcm[2*seek:2*(seek+n)])
            path=built/f"sound-{id}.wav";path.write_bytes(buf.getvalue())
            sound[str(id)]={"file":path.name,"sha256":S.sha(buf.getvalue()),"samples":n,"rate":rate}
        (built/"manifest.json").write_text(json.dumps({"source":HEAVY["NORMAL"]["EFFECT_SHA"],"art":art,"sound":sound},indent=2)+"\n")
        built.rename(out)


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for key in ("effect","jar","out"):p.add_argument(key,type=Path)
    a=p.parse_args();export(a.effect,a.jar,a.out)
