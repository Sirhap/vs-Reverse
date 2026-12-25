#!/usr/bin/env python3
"""Restore original first-form #737 摔1 marker, source cels and F525 audio."""
import argparse,io,json,math,re,runpy,tempfile
from pathlib import Path
from PIL import Image
HERE=Path(__file__).resolve().parent
S=runpy.run_path(str(HERE/"export-stock-first-j.py"));T=runpy.run_path(str(HERE/"export-stock-title-menu.py"))
OUT=(65536,0,0,65582,-13,-478)
BODY=(30392,0,0,72356,-295,-416)
HIT=(24236,0,0,67478,146,-367)
POSES={384:(-356,-421),117:(-413,-524),119:(-413,-524),121:(-413,-524)}
FRAMES={**dict.fromkeys(range(520,525),384),525:117,526:119,527:119,**dict.fromkeys(range(528,540),121)}
def export(src,jar,out):
 raw=src.read_bytes();pin=S["SOURCE"]["naruto"][0];assert S["sha"](raw)==pin and S["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 root=S["load_timeline"](raw);get=lambda k,i:S["definition"](root,k,i)
 tags=list(S["tags"](get(39,737),4));assert S["frame_states"](root,2)[1][1]=={1:(737,OUT,"mc")}
 for marker,shape in [(9,8),(386,385)]:
  assert S["rect"](get(32,shape),2)[0]==(0,1319,0,810)
  assert S["frame_states"](S["tags"](get(39,marker),4),1)==[(None,{1:(shape,S["IDENTITY"],None)})]
 rows={};f=1;starts=[]
 for k,b in tags:
  if f in FRAMES and k in (15,89):starts.append((f,k,b.hex()))
  f+=k==1
 assert starts==[(525,15,"540000"),(525,15,"730000")]
 for f,(label,layers) in S["tracked_frames"](tags,set(FRAMES)).items():
  sid=FRAMES[f];name="sh1" if f in (521,522) else "sh12" if f in (526,527) else None
  assert label==("摔1" if f==520 else None) and set(layers)==({1,23,24,32} if name else {1,23,32})
  assert layers[1][:3]==(10,(65536,0,0,65536,10,9),"AImain") and layers[32][:3]==(9,BODY,"bdmn")
  assert layers[23]==(sid,(65536,0,0,65536,*POSES[sid]),None,S["COLOR_IDENTITY"])
  if name:assert layers[24][:3]==(386,HIT,name+"atm")
  rows[f]=dict(shape=sid,place=POSES[sid],hit=name)
 scripts=HERE.parents[2]/"decompiled/fighters/naruto/scripts/naruto_fla"
 txt=(scripts/"鸣人全动作_1.as").read_text()
 callbacks={int(f):re.sub(r"\s+","",c).replace("parent.$mc_ctrler.","") for f,c in re.findall(r"internal function frame(\d+)\(\) : \*\s*\{(.*?)\n      \}",txt,re.S) if 520<=int(f)<=540}
 assert callbacks=={521:"addQi(10);",540:"idle();"}
 outer=(scripts/"MainTimeline.as").read_text().split("internal function frame3()")[0]
 hits={i:json.loads(re.search(r'this.defineAction\("'+i+r'",(\{[^}]+\})\);',outer)[1]) for i in ("sh1","sh12")}
 assert [(v["power"],v["hitType"],v["hitx"],v["hity"],v["hurtTime"],v["hurtType"],v["isBreakDef"]) for v in hits.values()]==[(0,11,0,0,1000,0,True),(50,3,5,0,1000,0,False)]
 audio={}
 for i,count,ch,pin in [(84,8064,2,"0fb6103693d1be1de0a7b806204c97c83ff27bdd7766a91be6ceba0f66bc07a3"),(115,8261,1,"b0ae8e315606e0503414e9f6d7e9932617b1c1b1040112d04b9e4edd2c743469")]:
  file=f"../naruto-zhao3/sound-{i}.wav";assert S["sha"]((out.parent/"naruto-zhao3"/f"sound-{i}.wav").read_bytes())==pin
  audio[i]=dict(file=file,sha256=pin,rate=22050,samples=count,channels=ch)
 with tempfile.TemporaryDirectory() as temp:
  tmp=Path(temp);ids=",".join(map(str,sorted(POSES)))
  for fmt in ("png","svg"):T["ffdec"](jar,src,tmp/fmt,None,ids,"shape",fmt)
  cells={};x=y=h=0;sheet=Image.new("RGBA",(256,256))
  for sid in sorted(POSES):
   (l,r,t,b),_=S["rect"](get(2,sid),2);assert T["translated_origin"](next((tmp/"svg").rglob(f"{sid}.svg")))==(-l/20,-t/20)
   im=Image.open(next((tmp/"png").rglob(f"{sid}.png"))).convert("RGBA");assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
   box=im.getbbox();im=im.crop(box)
   if x+im.width+2>sheet.width:x=0;y+=h;h=0
   cells[sid]=[x+1,y+1,*im.size,l/20+box[0],t/20+box[1],S["sha"](im.tobytes())];sheet.paste(im,(x+1,y+1));x+=im.width+2;h=max(h,im.height+2)
  assert y+h<=sheet.height;sheet=sheet.crop((0,0,256,y+h));b=io.BytesIO();sheet.save(b,"PNG",compress_level=9);png=b.getvalue()
 manifest=dict(source=S["SOURCE"]["naruto"][0],actor=737,outer=OUT,rows=rows,cells=cells,body=BODY,marker=HIT,markerSymbol=386,callbacks=callbacks,hits=hits,audio=audio,atlas=dict(width=sheet.width,height=sheet.height,sha256=S["sha"](png)))
 out.mkdir(parents=True,exist_ok=True)
 for name,data in [("manifest.json",(json.dumps(manifest,ensure_ascii=False,separators=(",",":"))+"\n").encode()),("move.png",png)]:
  (out/name).write_bytes(data);print(name,S["sha"](data),len(data))
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for key in ("src","jar","out"):p.add_argument(key,type=Path)
 a=p.parse_args();export(a.src,a.jar,a.out)
