#!/usr/bin/env python3
"""Authenticate the source second throw; every visible fighter shape and cue already exists."""
import argparse, json, runpy
from pathlib import Path
S=runpy.run_path(str(Path(__file__).with_name("export-stock-sasuke-movement.py")))
W,J=S["W"],S["J"]
def export(source,dest):
    r=W["load_timeline"](source.read_bytes());assert W["sha"](source.read_bytes())==S["SHA"]
    assert W["frame_states"](r,3)[1][1]=={1:(548,S["OUT"],"mc")}
    tags=list(W["tags"](W["definition"](r,39,548),4));fr=J["tracked_frames"](tags,set(range(269,300))|{487}|set(range(507,535)))
    cues={};f=1
    for k,d in tags:
        if k==1:f+=1
        if 507<=f<534 and k in (15,89):assert k==15 and f not in cues;cues[f]=d.hex()
    assert cues=={512:"730000",514:"7600080100000000914fb950"}
    h1=(43951,0,0,70498,150,-542);h2=(98551,0,0,70498,-550,-542)
    h={508:h1,509:h1,515:h2,516:h2,517:h2}
    refs=[487]*5+[277]*2+[279]*2+[281]*2+[283]*2+[285]*13+[298]
    for f,ref in enumerate(refs,507):
        l,z=fr[f];old=fr[ref][1];assert l==("摔2" if f==507 else None)
        assert set(z)==({1,23,24,27} if f in h else {1,23,27}) and z[27]==(6,S["BODY"],"bdmn",J["COLOR_IDENTITY"])
        if f in h:assert z[24]==(6,h[f],"sh2atm" if f<510 else "sh22atm",J["COLOR_IDENTITY"])
        a,b=z[23],old[23];assert a[0]==b[0] and a[2:]==b[2:] and a[1][:4]==b[1][:4]
        assert (a[1][4]-b[1][4],a[1][5]-b[1][5])==((0,0) if ref==487 else (20,5))
    for file,digest in {"stock-sasuke-up-j":"6671b442e7e605e834d8fa32cfc6484c8bc4451161f1dee85ac1bd02ae3a2c03","stock-sasuke-down-j":"eceebbfec95d34b35f58e202eb725965bc6c207c01b5bdb57419b53e0a7743af","stock-sasuke-throw1":"bc5ee6c88abcf54db56e36311a6fba26179f1f68c59f49d76122d6316a899d71"}.items():
        p=dest.parent/file/"manifest.json";assert W["sha"](p.read_bytes())==digest
        pack=json.loads(p.read_text())
        if file.endswith("up-j"):
            cue=pack["audio"]["115"];assert cue["count"]==23040 and W["sha"](W["definition"](r,14,115)[9:])==cue["sourceMp3"] and W["sha"]((p.parent/cue["path"]).read_bytes())==cue["sha256"]
        if file.endswith("down-j"):
            for row in [pack["atlas"],*pack["audio"].values()]:assert W["sha"]((p.parent/row["path"]).read_bytes())==row["sha256"]
    d=dict(schema="bvn33-sasuke-throw2/v1",source=S["SHA"],actor=548,start=507,refs=refs,delta=[1,5*65582/65536/20],body=S["BODY"],outer=S["OUT"],marker=h,cues=cues)
    dest.mkdir(parents=True,exist_ok=True);raw=(json.dumps(d,separators=(",",":"))+"\n").encode();(dest/"manifest.json").write_bytes(raw);print(W["sha"](raw))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("source",type=Path);p.add_argument("dest",type=Path);v=p.parse_args();export(v.source,v.dest)
