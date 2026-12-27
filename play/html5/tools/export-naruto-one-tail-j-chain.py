#!/usr/bin/env python3
"""Extract F3/#1302 J2–J4, including the actual k1/k2/k3 marker identities."""
import argparse,json,re,runpy
from pathlib import Path
HERE=Path(__file__).resolve().parent
C=runpy.run_path(str(HERE/"export-naruto-j-chain.py"));S=C["S"];T=C["T"]
def export(src,jar,out):
 raw=src.read_bytes();assert S["sha"](raw)==S["SOURCE"]["naruto"][0] and S["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 root=S["load_timeline"](raw);get=lambda k,i:S["definition"](root,k,i)
 outer=(65536,0,0,65536,-15,-486);assert S["frame_states"](root,3)[2][1]=={1:(1302,outer,"mc")}
 tags=list(S["tags"](get(39,1302),4));assert S["rect"](get(32,8),2)[0]==(0,1319,0,810)
 frames=set(range(151,169))|set(range(171,198))|set(range(200,220));rows={};leaves=set()
 hitframes={157:"k1",158:"k1",177:"k2",178:"k2",208:"k3",209:"k3"}
 for f,(label,slots) in S["tracked_frames"](tags,frames).items():
  assert label=={151:"砍2",171:"砍3",200:"砍4"}.get(f)
  assert slots[1][:3]==(738,(65536,0,0,65536,10,9),"AImain")
  sid,m,name,col=slots[23];assert m[:4]==S["IDENTITY"][:4] and name is None and col==S["COLOR_IDENTITY"]
  b=slots[27];h=slots.get(24);assert b[0]==9 and b[2]=="bdmn" and set(slots)==({1,23,24,27} if h else {1,23,27})
  assert bool(h)==(f in hitframes) and (not h or h[0]==9 and h[2]==hitframes[f]+"atm")
  assert b[1][1:3]==(0,0) and (not h or h[1][1:3]==(0,0))
  leaves.add(sid);rows[f]=dict(shape=sid,place=m[4:],body=b[1],hit=h[1] if h else None,id=hitframes.get(f))
 assert len(leaves)==16
 f=1;starts=[]
 for k,b in tags:
  if f in frames and k in (15,89):starts.append((f,k,b.hex()))
  f+=k==1
 assert starts==[(155,15,"3a0000"),(173,15,"540001c4090000"),(173,15,"7300080100000000914fb950"),(206,15,"540001c4090000"),(206,15,"7300080100000000914fb950")]
 scripts=HERE.parents[2]/"decompiled/fighters/naruto/scripts/naruto_fla"
 callbacks={int(f):re.sub(r"\s+","",c).replace("parent.$mc_ctrler.","") for f,c in re.findall(r"internal function frame(\d+)\(\) : \*\s*\{(.*?)\n      \}",(scripts/"鸣人九尾全动作_19.as").read_text(),re.S) if 151<=int(f)<=220}
 assert callbacks=={154:"movePercent(0.5,0);dampingPercent(0.05,0);",159:'setAttack("砍3");setBisha();setSkill2();',167:"endAct();",169:"idle();",175:"movePercent(1.3,0);dampingPercent(0.1,0);",181:'setAttack("砍4");setBishaSUPER();setBisha();setSkill1();setZhao2();',191:"endAct();",198:"idle();",202:"movePercent(1,0);dampingPercent(0.05,0);",210:"setBishaUP();setZhao3();setDash();",220:"idle();"}
 form=(scripts/"MainTimeline.as").read_text().split("internal function frame3()")[1].split("internal function frame4()")[0]
 hits={i:json.loads(re.search(r'this.defineAction\("'+i+r'",(\{[^}]+\})\);',form)[1]) for i in ("k1","k2","k3")}
 assert [(v["power"],v["hitType"],v["hitx"],v["hity"],v["hurtTime"]) for v in hits.values()]==[(20,1,2,0,300),(60,3,3,0,400),(60,6,2,-7,500)]
 C["write_chain_bundle"](src,jar,out,get,1302,outer,rows,leaves,callbacks,hits,False)
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for k in ("src","jar","out"):p.add_argument("--"+k,type=Path,required=True)
 a=p.parse_args();export(a.src,a.jar,a.out)
