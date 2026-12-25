#!/usr/bin/env python3
"""Export actual original Renji F2 #696 directional ground S+J and W+J source cels."""
import argparse,json,math,runpy,subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
R=runpy.run_path(str(Path(__file__).with_name("export-stock-renji.py")))
W,T,J=R["W"],R["T"],R["J"]
wanted=set(range(203,235))|set(range(248,283))
body=(20561,0,0,72356,-175,-416)
spots={**{f:(90576,0,0,137298,-419,-1073) for f in range(217,221)},
       **{f:(124910,0,0,271158,-1232,-2848) for f in range(259,267)}}
cues={208:"700000",216:"8900080100000000453e6c3f",252:"b80000",254:"bb0000"}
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
  assert label=={203:"砍技1",248:"砍技2"}.get(f)
  assert slots[1][0]==7 and slots[1][2]=="AImain"
  assert slots[36]==(6,body,"bdmn",J["COLOR_IDENTITY"])
  visual=[];marker=None
  for dep,(sym,mat,name,color) in sorted(slots.items()):
   if dep in (1,36):continue
   assert color==J["COLOR_IDENTITY"]
   if name:
    assert dep==22 and sym==6 and name==("kj1atm" if f<248 else "kj2atm")
    marker=mat;continue
   assert dep in (21,22,24)
   visual.append([sym,mat,256]);leaves.add(sym)
  assert marker==spots.get(f) and len(visual)==(2 if 216<=f<=231 or 259<=f<=266 else 1)
  rows[f]=[visual,body,marker]
 assert leaves=={128,130,132,134,136,139,141,143,145,147,149,151,153,155,157,159,161,163,165,167,169,171,173,175,177,179,181,183,186,189,191,193,195,197,199,201,203,205,207,209,211,213,215,217,219,221}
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
 audio={f:R["decode_sound"](g,i,out/f"sound-{i}.wav") for f,i in ((216,137),(252,184),(254,187))}
 assert (audio[216]["channels"],audio[216]["hz"],audio[216]["count"],audio[216]["seek"])==(1,11025,9216,0)
 audio[216]["levels"]=[0x3e45,0x3f6c]
 assert (audio[252]["channels"],audio[252]["hz"],audio[252]["count"],audio[252]["seek"])==(2,44100,34560,0)
 assert (audio[254]["channels"],audio[254]["hz"],audio[254]["count"],audio[254]["seek"])==(1,22050,23040,1633)
 # F208 repeats the byte-identical already pinned J3 cue at F175.
 assert W["sha"](g(14,112)[9:])=="f7b8082963326e80d8e763d57e35bcbbd26d21c3e0e0674831d7efe98e602712"
 manifest=dict(schema="renji-direction-j/v1",actor=696,source=R["SHA"],outer=R["OUTER"],rows=rows,
  children={i:[[i,W["IDENTITY"]]] for i in sorted(leaves)},cells=cells,faces={},voices={},audio=audio,reuse={"208":{"j23":175,"soundId":112}},atlas=dict(path="actor.png",width=width,height=height,sha256=W["sha"](png)))
 data=(json.dumps(manifest,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(data)
 print(W["sha"](data),len(data),width,height,len(png),flush=True)
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__);p.add_argument("source",type=Path);p.add_argument("jar",type=Path);p.add_argument("out",type=Path);a=p.parse_args();export(a.source,a.jar,a.out)
