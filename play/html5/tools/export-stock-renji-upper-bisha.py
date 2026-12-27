#!/usr/bin/env python3
"""Export actual Renji upper I with independent six-blade attacker #359."""
import argparse,json,math,runpy,subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
R=runpy.run_path(str(Path(__file__).with_name("export-stock-renji.py")))
W,T,J=R["W"],R["T"],R["J"]
wanted=set(range(603,692))
body=(20561,0,0,72356,-175,-416)
spawn=(65536,0,0,65536,2699,-416)
small={5,6,9,10,13,14,17,18,21,22,25,26}
spots={**{f:(134559,0,0,209068,-1082,-1226) for f in small},**{f:(90091,0,0,154758,-839,-887) for f in (38,39)}}
cues={613:"4b0100"}
def export(source,jar,out):
 raw=source.read_bytes();assert W["sha"](raw)==R["SHA"] and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 root=W["load_timeline"](raw);g=lambda k,i:W["definition"](root,k,i)
 assert W["frame_states"](root,2)[1][1]=={1:(696,R["OUTER"],"mc")}
 tags=[];f=1;filtered=set();sounds={}
 for k,b in W["tags"](g(39,696),4):
  if k in (26,70):
   flag=b[0];dep=W["u16"](b,1 if k==26 else 2);n=3 if k==26 else 4
   if flag&2:n+=2
   if flag&4:_,n=J["matrix"](b,n)
   if flag&8:_,n=J["color_transform"](b,n)
   if flag&16:n+=2
   if flag&32:n=b.index(0,n)+1
   if flag&2 and not flag&1:filtered.discard(dep)
   if k==70 or flag&64:
    filtered.add(dep)
    if flag&64:flag&=~64
    k,b=26,bytes([flag])+b[2:n] if k==70 else bytes([flag])+b[1:n]
  elif k==28:filtered.discard(W["u16"](b))
  if k in (15,89) and f in wanted:assert k==15 and f not in sounds;sounds[f]=b.hex()
  tags.append((k,b))
  if k==1:
   assert f not in wanted or not filtered
   f+=1
 assert sounds==cues
 states=J["tracked_frames"](tags,wanted);rows={};leaves=set()
 for f,(label,slots) in states.items():
  assert label=={603:"上必杀"}.get(f)
  assert set(slots)==({1,21,22,36} if 637<=f<=642 else {1,21,36})
  assert slots[1][0]==7 and slots[1][2]=="AImain"
  assert slots[36]==(6,body,"bdmn",J["COLOR_IDENTITY"])
  sym,mat,name,color=slots[21]
  assert name is None and color==J["COLOR_IDENTITY"] and mat==(65536,0,0,65536,-1580,-2010)
  if 637<=f<=642:assert slots[22]==(359,spawn,"dao",J["COLOR_IDENTITY"])
  rows[f]=[[[sym,mat,256]],body,None];leaves.add(sym)
 assert leaves=={353,355,357,361,363,365,367,369}
 att=g(39,359);assert W["u16"](att,2)==41
 atags=list(W["tags"](att,4));assert [b.hex() for k,b in atags if k==45]==["2b000000"]
 assert not any(k in (15,19,89) for k,_ in atags)
 attacker={}
 for f,(label,slots) in J["tracked_frames"](atags,set(range(1,42))).items():
  assert label is None
  if f==41:
   assert not slots
   continue
  layers=[]
  for dep,(sym,mat,name,color) in sorted(slots.items()):
   assert color==J["COLOR_IDENTITY"]
   if dep==13:
    assert sym==6 and f in spots and mat==spots[f] and name==("sbs1atm" if f in small else "sbsatm")
   else:
    assert sym==358 and name is None and mat[:4]==(65536,0,0,65536)
    layers.append([sym,mat,256,dep]);leaves.add(sym)
  assert (13 in slots)==(f in spots)
  assert len(layers)==0 if f==1 else 1<=len(layers)<=6
  if f<40:attacker[f]=[layers,None,spots.get(f)]
  else:assert len(layers)==6 and f==40
 assert leaves=={353,355,357,358,361,363,365,367,369}
 nested=g(39,358);assert W["u16"](nested,2)==30
 blade=[]
 for f,(label,slots) in J["tracked_frames"](W["tags"](nested,4),set(range(1,31))).items():
  assert label is None and set(slots)=={1}
  sym,m,name,c=slots[1];assert name is None and m==W["IDENTITY"] and c==J["COLOR_IDENTITY"]
  blade.append([sym,m])
 assert [r[0] for r in blade]==[v for i in [*range(334,348),349] for v in (i,i)]
 leaves.remove(358);leaves.update(v for v,_ in blade)
 rasters={}
 with TemporaryDirectory() as td:
  tmp=Path(td);ids=",".join(map(str,sorted(leaves)))
  for fmt in ("svg","png"):
   run=subprocess.run(["java","-Djava.awt.headless=true","-Xmx480m","-jar",str(jar),"-selectid",ids,"-zoom","1","-format","shape:"+fmt,"-export","shape",str(tmp/fmt),str(source)],capture_output=True,check=True,timeout=180)
   assert b"Export finished." in run.stdout
  for i in sorted(leaves):
   l,r,t,b=W["rect"](g(2,i),2)[0]
   assert T["translated_origin"](next((tmp/"svg").rglob(f"{i}.svg")))==(-l/20,-t/20)
   im=Image.open(next((tmp/"png").rglob(f"{i}.png"))).convert("RGBA");assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
   rasters[i]=(*im.size,im.tobytes(),None,(l,t))
 png,width,height,rects=W["build_atlas"](rasters);out.mkdir(parents=True,exist_ok=True);(out/"actor.png").write_bytes(png)
 cells={i:[*rects[i],xy[0]/20,xy[1]/20] for i,(_,_,_,_,xy) in rasters.items()}
 manifest=dict(schema="renji-upper-bisha/v1",actor=696,source=R["SHA"],outer=R["OUTER"],rows=rows,
  attacker=dict(symbol=359,instance="dao",spawnFrame=637,attachment=spawn,rows=attacker,removeBeforeFrame=40),
  children={**{i:[[i,W["IDENTITY"]]] for i in sorted(leaves)},358:blade},cells=cells,faces={},voices={},audio={},reuse={"613":{"groundBisha":481,"soundId":331}},atlas=dict(path="actor.png",width=width,height=height,sha256=W["sha"](png)))
 data=(json.dumps(manifest,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(data)
 print(W["sha"](data),len(data),width,height,len(png),flush=True)
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__);p.add_argument("source",type=Path);p.add_argument("jar",type=Path);p.add_argument("out",type=Path);a=p.parse_args();export(a.source,a.jar,a.out)
