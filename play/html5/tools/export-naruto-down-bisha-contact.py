#!/usr/bin/env python3
"""Extract the original #737/#581 S+I hitbox intervals and labels, not visual approximations."""
import argparse,json,re,runpy
from pathlib import Path
HERE=Path(__file__).resolve().parent
S=runpy.run_path(str(HERE/"export-stock-first-j.py"))
NAMES=("cbs1","cbs2","cbs3","cbs4","cbs")
def export(src,out):
 raw=src.read_bytes();source=S["SOURCE"]["naruto"][0];assert S["sha"](raw)==source
 root=S["load_timeline"](raw)
 get=lambda k,n:S["definition"](root,k,n)
 outer=S["frame_states"](root,2)[1][1][1];assert outer==(737,(65536,0,0,65582,-13,-478),"mc")
 bounds=S["rect"](get(32,8),2)[0];assert bounds==(0,1319,0,810)
 assert S["frame_states"](S["tags"](get(39,9),4),1)==[(None,{1:(8,S["IDENTITY"],None)})]
 intervals=[];mount=None;body=[]
 for sym,lo,hi in [(737,841,1008),(581,1,40)]:
  tags=list(S["tags"](get(39,sym),4));rows=S["tracked_frames"](tags,set(range(lo,hi+1)))
  if sym==581:assert sum(t==1 for t,_ in tags)==40
  for n,(label,layers) in rows.items():
   assert label==({841:"超必杀",963:"超必杀2",989:"超必杀1"} if sym==737 else {}).get(n)
   for dep,(sid,m,name,color) in layers.items():
    if name=="bdmn":
     assert sym==737 and sid==9 and dep==57;body.append([n,m]);continue
    if name=="lxw":
     assert sym==737 and n in [991,992] and sid==581 and m==(65536,0,0,65536,-2513,-3017);mount=m
    if name not in [i+"atm" for i in NAMES]:continue
    assert sid==9 and color==S["COLOR_IDENTITY"] and m[0]==m[3]==0 and m[1]<0<m[2];hit=name[:-3]
    if intervals and intervals[-1][:2]==[sym,hit] and intervals[-1][4]==m and intervals[-1][3]+1==n:intervals[-1][3]=n
    else:intervals.append([sym,hit,n,n,m])
 expected=[(737,"cbs1",922,925),(737,"cbs2",938,942),(737,"cbs3",963,988),(581,"cbs4",1,31),(581,"cbs",32,35)]
 assert [tuple(x[:4]) for x in intervals]==expected and body==[[841,(30392,0,0,67456,-285,-385)],[842,(30392,0,0,67456,-285,-385)]]
 scripts=HERE.parents[2]/"decompiled/fighters/naruto/scripts/naruto_fla"
 text=(scripts/"MainTimeline.as").read_text().split("internal function frame3()")[0]
 hits={n:json.loads(re.search(r'this.defineAction\("'+n+r'",(\{[^}]+\})\);',text)[1]) for n in NAMES}
 cb=runpy.run_path(str(HERE/"export-naruto-up-bisha.py"))["callbacks"]
 params={737:cb(scripts/"鸣人全动作_1.as",841,1008),581:cb(scripts/"元件13_15.as",1,40)}
 assert list(params[737])==[843,911,912,918,963,975,991,1008] and params[581]=={1:"",40:"removeSelf();"}
 engine=HERE.parents[2]/"decompiled/main/scripts/net/play5d/game/bvn/fighter"
 assert 'param2:int = 300' in (engine/"ctrler/FighterMcCtrler.as").read_text().split('function setBishaSUPER(')[1].split(')')[0]
 assert "if(mc.currentFrame == mc.totalFrames - 1)" in (engine/"FighterAttacker.as").read_text()
 m=dict(source=source,actor=737,child=581,qi=300,outer=outer[1],shape=bounds,mount=mount,body=body,intervals=intervals,hits=hits,callbacks=params,autoRemove=39)
 raw=(json.dumps(m,ensure_ascii=False,separators=(",",":"))+"\n").encode();out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(raw);print(S["sha"](raw),len(raw))
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__);p.add_argument("src",type=Path);p.add_argument("out",type=Path);args=p.parse_args();export(args.src,args.out)
