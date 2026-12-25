#!/usr/bin/env python3
"""Export actual original Renji F2 #696 down U source and independent tracking attacker #283."""
import argparse,json,math,runpy,subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
R=runpy.run_path(str(Path(__file__).with_name("export-stock-renji.py")))
W,T,J=R["W"],R["T"],R["J"]
wanted=set(range(331,364))
body=(20561,0,0,72356,-175,-416)
spawn=(65536,0,0,65536,2375,446)
spots={5:(35171,0,0,123500,-347,-1385),6:(35171,0,0,147754,-347,-1682),7:(35171,0,0,200763,-347,-2333)}
cues={333:"f80000",336:"4900080100000000914fb950"}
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
  assert label=={331:"招2"}.get(f)
  assert set(slots)==({1,21,22,36} if 336<=f<=339 else {1,21,36})
  assert slots[1][0]==7 and slots[1][2]=="AImain"
  assert slots[36]==(6,body,"bdmn",J["COLOR_IDENTITY"])
  sym,mat,name,color=slots[21]
  assert name is None and color==J["COLOR_IDENTITY"]
  if 336<=f<=339:assert slots[22]==(283,spawn,"zz1",J["COLOR_IDENTITY"])
  # F336 dispatch reparents zz1 into the game sprite list; never draw twice.
  rows[f]=[[[sym,mat,256]],body,None];leaves.add(sym)
 assert leaves=={245,247,250,285,287,289,291,293}
 att=g(39,283);assert W["u16"](att,2)==37
 atags=list(W["tags"](att,4));assert [b.hex() for k,b in atags if k==45]==["2b000000"]
 assert not any(k in (15,19,89) for k,_ in atags)
 attacker={}
 for f,(label,slots) in J["tracked_frames"](atags,set(range(1,38))).items():
  assert label is None
  if f>=23:
   assert not slots
   if f<36:attacker[f]=[[],None,None]
   continue
  assert set(slots)==({1,2} if f in spots else {1})
  sym,mat,name,color=slots[1]
  assert name is None and color==J["COLOR_IDENTITY"] and mat==(65536,0,0,65536,-3560,-2860)
  if f in spots:assert slots[2]==(6,spots[f],"zh2atm",J["COLOR_IDENTITY"])
  attacker[f]=[[[sym,mat,256]],None,spots.get(f)];leaves.add(sym)
 assert leaves=={245,247,250,285,287,289,291,293,252,254,256,258,260,262,264,266,268,270,272,274,276,278,280,282}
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
 audio={333:R["decode_sound"](g,248,out/"sound-248.wav")}
 assert (audio[333]["channels"],audio[333]["hz"],audio[333]["count"],audio[333]["seek"])==(2,44100,71424,0)
 manifest=dict(schema="renji-down-u/v1",actor=696,source=R["SHA"],outer=R["OUTER"],rows=rows,
  attacker=dict(symbol=283,instance="zz1",spawnFrame=336,attachment=spawn,rows=attacker,removeBeforeFrame=36),
  children={i:[[i,W["IDENTITY"]]] for i in sorted(leaves)},cells=cells,faces={},voices={},audio=audio,reuse={"336":{"j23":176,"soundId":73}},atlas=dict(path="actor.png",width=width,height=height,sha256=W["sha"](png)))
 data=(json.dumps(manifest,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(data)
 print(W["sha"](data),len(data),width,height,len(png),flush=True)
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__);p.add_argument("source",type=Path);p.add_argument("jar",type=Path);p.add_argument("out",type=Path);a=p.parse_args();export(a.source,a.jar,a.out)
