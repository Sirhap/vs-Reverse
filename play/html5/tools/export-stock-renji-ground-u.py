#!/usr/bin/env python3
"""Export actual original Renji F2 #696 neutral and up U source, including the continuous original up-U hit window."""
import argparse,json,math,runpy,subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
R=runpy.run_path(str(Path(__file__).with_name("export-stock-renji.py")))
W,T,J=R["W"],R["T"],R["J"]
wanted=set(range(294,317))|set(range(380,419))
body=(20561,0,0,72356,-175,-416)
spots={301:(63151,0,0,134844,440,-1182),302:(127358,0,0,75304,437,-12),
       **{f:(163082,0,0,120358,-53,-750) for f in range(383,411)}}
cues={297:"700000",299:"4900080100000000914fb950",381:"280100",
      **{f:"390002a6140000" for f in (383,391,397,405)}}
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
  assert label=={294:"招1",380:"招3"}.get(f)
  assert set(slots)==({1,21,22,36} if f in spots else {1,21,36})
  assert slots[1][0]==7 and slots[1][2]=="AImain"
  assert slots[36]==(6,body,"bdmn",J["COLOR_IDENTITY"])
  sym,mat,name,color=slots[21]
  assert name is None and color==J["COLOR_IDENTITY"]
  if f in spots:assert slots[22]==(6,spots[f],"zh1atm" if f<380 else "zh3atm",J["COLOR_IDENTITY"])
  rows[f]=[[[sym,mat,256]],body,spots.get(f)];leaves.add(sym)
 assert leaves=={223,225,227,229,231,233,235,237,239,241,243,295,298,300,302,304,306,308,310,312,314,316,318,320,322,324,326}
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
 audio={381:R["decode_sound"](g,296,out/"sound-296.wav")}
 assert (audio[381]["channels"],audio[381]["hz"],audio[381]["count"],audio[381]["seek"])==(2,44100,59904,0)
 # Neutral U repeats exact existing #112 and #73. All four W+U
 # StartSound #57 placements request the same 44100 Hz in-point 5286.
 for i,expected in {112:"f7b8082963326e80d8e763d57e35bcbbd26d21c3e0e0674831d7efe98e602712",57:"369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826"}.items():
  assert W["sha"](g(14,i)[9:])==expected
 reuse={"297":{"j23":175,"soundId":112},"299":{"j23":176,"soundId":73},
    **{str(f):{"j23":154,"soundId":57,"inPoint":5286} for f in (383,391,397,405)}}
 manifest=dict(schema="renji-ground-u/v1",actor=696,source=R["SHA"],outer=R["OUTER"],rows=rows,
  children={i:[[i,W["IDENTITY"]]] for i in sorted(leaves)},cells=cells,faces={},voices={},audio=audio,reuse=reuse,atlas=dict(path="actor.png",width=width,height=height,sha256=W["sha"](png)))
 data=(json.dumps(manifest,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(data)
 print(W["sha"](data),len(data),width,height,len(png),flush=True)
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__);p.add_argument("source",type=Path);p.add_argument("jar",type=Path);p.add_argument("out",type=Path);a=p.parse_args();export(a.source,a.jar,a.out)
