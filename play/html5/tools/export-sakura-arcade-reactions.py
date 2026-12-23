#!/usr/bin/env python3
"""Extract Sakura's source-backed reactions, terminal poses, and three authored audio events."""
import argparse
import json
from pathlib import Path
import runpy
import struct
P=runpy.run_path(str(Path(__file__).with_name("export-sakura-arcade-actor.py")))
S,W,check,sha=(P[x]for x in ("S","W","check","sha"))
def export(main,jar,out):
    region={*range(932,940),945,*range(952,961),961,968,*range(976,982),*range(992,1003),*range(1097,1120),*range(1127,1148)}
    _,get,events,m=P["build_actor"](main,jar,out,region,{982:"idle",1003:"idle",1119:"stop",1147:"stop"})
    check(m["nested"]=={945:10,1119:4},"wrong source child")
    audio={}
    expected={992:"3b00080100000000e433bd32",1002:"41020ab8240000010000000007535555",1100:"4d0200"}
    check(len(events)==3 and all(k==15 and b.hex()==expected[f]for f,k,b in events),"wrong source events")
    for f,_,b in events:
        sid=W["u16"](b);a=P["sound_wave"](get(14,sid),out,str(sid)+".wav")
        if b[2]==0:out44=None;level=None
        else:
            out44=struct.unpack_from('<I',b,3)[0] if b[2]&2 else None
            off=7 if out44 else 3;check(b[off]==1 and b[off+1:off+5]==bytes(4),"unexpected envelope shape")
            level=struct.unpack_from("<HH",b,off+5)
        audio[f]=dict(**a,soundId=sid,startSoundHex=b.hex(),outPoint44=out44,level=level)
    m.update(schema="bvn33-sakura-reaction/v1",audio=audio,body=S["stage_rect"](S["bounds"](S["MARKER"],0,0,1319/20,810/20)),
             stops={"hit":939,"ko":968,"win":1119,"lose":1147},idleCallbacks=[982,1003],voice=None)
    b=(json.dumps(m,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(b);print(sha(b))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for k in ("main","jar","output"):p.add_argument(k,type=Path)
    a=p.parse_args();export(a.main,a.jar,a.output)
