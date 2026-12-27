#!/usr/bin/env python3
"""Original #548 ordinary defence F780–785 / recovery F786. No other form."""
import argparse,json,math,runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
S=runpy.run_path(str(Path(__file__).with_name("export-stock-sasuke-movement.py")));W,J,T=S["W"],S["J"],S["T"]
B=runpy.run_path(str(Path(__file__).with_name("verify-stock-sasuke-super-branch.py")))
def export(source,jar,out):
 raw=source.read_bytes();assert W["sha"](raw)==S["SHA"] and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 B["audit"](source)
 root=W["load_timeline"](raw);get=lambda k,i:W["definition"](root,k,i);tags=[];f=1
 for k,d in W["tags"](get(39,548),4):
  if f>797:break
  if k==70:
   assert f in(684,688) and d.hex()==B["EXPECTED_FILTERS"][f]
   _,off=W["matrix"](d,6);_,off=J["color_transform"](d,off);tags.append((26,bytes([d[0]])+d[2:off+2]))
  else:tags.append((k,d))
  if k==1:f+=1
 states=J["tracked_frames"](tags,set(range(780,798)));m=(65536,0,0,65536,-283,-473);ids=[407,409];frames=[]
 for f,(label,slots) in states.items():
  sid=409 if 782<=f<=785 else 407;frames.append(sid)
  assert label=={780:"防御",786:"防御恢复"}.get(f)
  assert set(slots)=={1,23,27} and slots[1][0:3:2]==(7,"AImain")
  assert slots[23]==(sid,m,None,J["COLOR_IDENTITY"]) and slots[27]==(6,S["BODY"],"bdmn",J["COLOR_IDENTITY"])
 assert len(frames)==18
 clips={}
 with TemporaryDirectory() as tmp:
  t=Path(tmp)
  for fmt in("png","svg"):T["ffdec"](jar,source,t/fmt,None,"407,409","shape",fmt)
  for sid in ids:
   (l,r,y,b),_=W["rect"](get(2,sid),2)
   im=Image.open(next((t/"png").rglob(str(sid)+".png"))).convert("RGBA")
   assert im.size==(math.ceil((r-l)/20),math.ceil((b-y)/20))
   assert T["translated_origin"](next((t/"svg").rglob(str(sid)+".svg")))==(-l/20,-y/20)
   clips[sid]=(*im.size,im.tobytes(),None,(l,y))
 png,w,h,crops=W["build_atlas"](clips);out.mkdir(parents=True,exist_ok=True);(out/"guard.png").write_bytes(png)
 cells={}
 for sid,(sw,sh,px,_,(x,y)) in clips.items():
  cells[sid]=dict(crop=crops[sid],x=(-11-283+x)/20,y=(-454+65582/65536*(-473+y))/20,width=sw,height=sh*65582/65536,rgba=W["sha"](px))
 a=dict(schema="bvn33-stock-sasuke-guard/v1",source=S["SHA"],actor=548,start=780,hold=783,recovery=786,end=797,frames=frames,outer=S["OUT"],body=S["BODY"],cells=cells,atlas=dict(path="guard.png",width=w,height=h,sha256=W["sha"](png)))
 raw=(json.dumps(a,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(raw);print(W["sha"](raw),w,h,len(png))
if __name__=="__main__":
 p=argparse.ArgumentParser();[p.add_argument(k,type=Path) for k in("source","jar","out")];a=p.parse_args();export(a.source,a.jar,a.out)
