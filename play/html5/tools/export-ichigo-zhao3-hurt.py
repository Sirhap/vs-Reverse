#!/usr/bin/env python3
"""Bake only missing first-form Ichigo fly / get-up cels and the fly voice."""
import argparse
import io
import json
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import wave

TOOLS = Path(__file__).parent
KO = runpy.run_path(str(TOOLS / "export-stock-ko-actors.py"))
AUDIO = runpy.run_path(str(TOOLS / "export-normal-ko-audio.py"))
J = KO["_j"]
check, sha = KO["require"], KO["sha"]
IDENTITY, COLOR = J["IDENTITY"], J["COLOR_IDENTITY"]
FLY, LAND, UP = 790, 795, 823
KEYS = (FLY, LAND, UP, 826, 829)


def export(source, output):
    output = AUDIO["private_output"](output)
    raw = source.read_bytes()
    digest, actor, *_ = KO["SOURCE"]["ichigo"]
    check(sha(raw) == digest, "not the pinned first-form archive")
    root = J["load_timeline"](raw)
    def frames(symbol, seq):
        return J["tracked_frames"](J["tags"](J["definition"](root, 39, symbol),4),set(seq))
    actor_slots = frames(actor, range(777,833))
    outer = J["tracked_frames"](root,{2})[2][1][1]
    check(outer[:3] == (642,(65536,0,0,65536,20,-479),"mc"), "unexpected F2 registration")
    child = frames(469,range(1,11))
    rows, clips = [], {}
    for n, (_, slots) in actor_slots.items():
        if n < FLY:
            check(slots[52][:3] == (16,(23976,0,0,67456,-166,-385),"bdmn"), "hurt body differs")
        else:
            check(set(slots)=={1,23}, "unexpected body in fly, bounce, down or get-up")
        if n not in KEYS:
            continue
        sid, place, name, color = slots[23]
        check(place[:4] == IDENTITY[:4] and not name and color == COLOR and
              sid == {790:469,795:472,823:478,826:480,829:482}[n], "unexpected root cel")
        for index in (range(1,11) if n == FLY else [0]):
            shape = sid
            if index:
                shape = 460 + 2*((index-1)//2)
                check(child[index][1] == {1:(shape,IDENTITY,None,COLOR)}, "unexpected rotating child")
            b,_ = J["rect"](J["definition"](root,2,shape),2)
            off = (b[0],b[2])
            if shape not in clips:
                clips[shape] = KO["shape_pixels"](root,shape,off)
            rows.append(dict(frame=n,childFrame=index,shapeId=shape,
                       x=(outer[1][4]+place[4]+off[0])/20,
                       y=(outer[1][5]+place[5]+off[1])/20))
    png,w,h,rects = J["build_atlas"](clips)
    for row in rows:
        sx,sy,sw,sh = rects[row["shapeId"]]
        row.update(sx=sx,sy=sy,sw=sw,sh=sh,width=sw,height=sh)
    AUDIO["verify_classes"](root,{2:"snd_hurt1"})
    sound = J["definition"](root,14,2)
    check(struct.unpack("<HBIh",sound[:9])==(2,0x2a,11635,1633), "different fly voice header")
    check(sha(sound[9:])=="fadcb35612bb6b0df5c29029c4645d80c0cc2a5576666bccb124abee512b594c","different mp3")
    pcm = subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-map","0:a:0",
                          "-c:a","pcm_s16le","-f","s16le","pipe:1"],input=sound[9:],capture_output=True,check=True).stdout
    check(len(pcm)==14400*2, "incorrect PCM length")
    wav=io.BytesIO()
    with wave.open(wav,"wb") as out:
        out.setparams((1,2,22050,0,"NONE","not compressed"))
        out.writeframes(pcm[1633*2:(1633+11635)*2])
    voice=wav.getvalue()
    manifest={"source":digest,"actor":642,"outerFrame":2,"asset":{"sha256":sha(png),"bytes":len(png),"width":w,"height":h},
              "voice":{"symbol":2,"voiceType":1,"swfSeekSamples":1633,"class":"snd_hurt1","sampleRate":22050,"samples":11635,"sha256":sha(voice),"bytes":len(voice)},
              "cells":rows}
    output.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as tmp:
        built=Path(tmp)/"pack"
        built.mkdir(mode=0o700)
        (built/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")
        (built/"ichigo.png").write_bytes(png)
        (built/"fly.wav").write_bytes(voice)
        built.rename(output)

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("source",type=Path);p.add_argument("output",type=Path)
    args=p.parse_args();export(args.source,args.output)
