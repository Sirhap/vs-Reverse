#!/usr/bin/env python3
"""Original first-form Naruto 招2 #737 and detached five-hit #362."""
import argparse,io,json,math,re,runpy,tempfile
from pathlib import Path
from PIL import Image
HERE=Path(__file__).resolve().parent;S=runpy.run_path(str(HERE/"export-stock-first-j.py"));T=runpy.run_path(str(HERE/"export-stock-title-menu.py"))
OUT=(65536,0,0,65582,-13,-478);BODY=(30392,0,0,72356,-295,-416);MARK=(54546,0,0,56901,-338,-279);FIRE=(65536,0,0,65536,330,-236)
def export(src,jar,out):
 raw=src.read_bytes();pin=S["SOURCE"]["naruto"][0];assert S["sha"](raw)==pin and S["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 root=S["load_timeline"](raw);get=lambda k,i:S["definition"](root,k,i);tags=lambda i:list(S["tags"](get(39,i),4))
 states=lambda i,frames:S["tracked_frames"](tags(i),set(frames))
 assert S["frame_states"](root,2)[1][1]=={1:(737,OUT,"mc")} and S["rect"](get(32,8),2)[0]==(0,1319,0,810)
 actor=[];layers=[];leaves=set();labels={}
 for f,(label,slots) in states(737,range(430,461)).items():
  assert label==("招2" if f==430 else None)
  assert slots[32][:3]==(9,BODY,"bdmn") and slots[1][:3]==(10,(65536,0,0,65536,10,9),"AImain")
  spawn=445<=f<=447;assert set(slots)==({1,23,32,24} if spawn else {1,23,32})
  if spawn:assert slots[24][:3]==(362,FIRE,"zh2atm")
  sid,mat,name,col=slots[23];assert mat==(65536,0,0,65536,-900,-913) and name is None and col==S["COLOR_IDENTITY"]
  leaves.add(sid);actor.append(sid)
 for f,(label,slots) in states(362,range(1,21)).items():
  if label:labels[f]=label
  assert slots.pop(2)[:3]==(9,MARK,"main")
  row=[]
  for depth,(sid,mat,name,col) in sorted(slots.items()):
   assert depth==1 and name is None and mat[:4]==S["IDENTITY"][:4] and col[0][:3]==(256,256,256) and col[1]==(0,0,0,0)
   leaves.add(sid);row.append([sid,*mat,col[0][3]])
  layers.append(row)
 assert labels=={4:"loop",9:"timeout",10:"hit"} and len(leaves)==16
 assert [r[0][-1] for r in layers[:19]]==[256]*10+[228,199,171,142,114,85,57,28,0] and layers[-1]==[]
 scripts=HERE.parents[2]/"decompiled/fighters/naruto/scripts/naruto_fla"
 callbacks={int(f):re.sub(r"\s+","",c).replace("parent.$mc_ctrler.","") for f,c in re.findall(r"internal function frame(\d+)\(\) : \*\s*\{(.*?)\n      \}",(scripts/"鸣人全动作_1.as").read_text(),re.S) if 430<=int(f)<=461}
 assert callbacks=={431:"addQi(10);",445:'fire("zh2atm",{"x":{"start":10,"hit":5},"y":0,"hold":1.5,"hits":5,"hp":200});',455:"endAct();",461:"idle();"}
 outer=(scripts/"MainTimeline.as").read_text().split("internal function frame3()")[0]
 vo=json.loads(re.search(r'this.defineAction\("zh2",(\{[^}]+\})\);',outer)[1]);assert vo==dict(power=20,hitType=1,hitx=5,hity=0,hurtTime=300,hurtType=0,isBreakDef=False)
 starts=[];f=1
 for k,b in tags(737):
  if 430<=f<=460 and k in (15,89):starts.append((f,k,b.hex()))
  f+=k==1
 assert starts==[(438,15,"540000"),(438,15,"280101f00a0000")]
 out.mkdir(parents=True,exist_ok=True);audio=[]
 for sid,path,rate,samples,channels,pin in [(84,"../naruto-zhao3/sound-84.wav",22050,8064,2,"0fb6103693d1be1de0a7b806204c97c83ff27bdd7766a91be6ceba0f66bc07a3"),(296,"../naruto-ground-u/swing.wav",22050,11291,1,json.loads((out.parent/"naruto-ground-u/manifest.json").read_text())["audio"]["sha256"])]:
  assert S["sha"]((out/path).read_bytes())==pin;audio.append(dict(id=sid,path=path,rate=rate,samples=samples,channels=channels,sha256=pin))
 with tempfile.TemporaryDirectory() as temp:
  tmp=Path(temp);ids=",".join(map(str,sorted(leaves)))
  for fmt in ("png","svg"):T["ffdec"](jar,src,tmp/fmt,None,ids,"shape",fmt)
  cells={};x=y=h=0;sheet=Image.new("RGBA",(512,1024))
  for sid in sorted(leaves):
   (l,r,t,b),_=S["rect"](get(2,sid),2);assert T["translated_origin"](next((tmp/"svg").rglob(f"{sid}.svg")))==(-l/20,-t/20)
   im=Image.open(next((tmp/"png").rglob(f"{sid}.png"))).convert("RGBA");assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
   box=im.getbbox();im=im.crop(box)
   if x+im.width+2>sheet.width:x=0;y+=h;h=0
   cells[sid]=[x+1,y+1,*im.size,l/20+box[0],t/20+box[1],S["sha"](im.tobytes())];sheet.paste(im,(x+1,y+1));x+=im.width+2;h=max(h,im.height+2)
  assert y+h<=sheet.height;sheet=sheet.crop((0,0,512,y+h));buf=io.BytesIO();sheet.save(buf,"PNG",compress_level=9)
 png=buf.getvalue();m=dict(source=S["SOURCE"]["naruto"][0],actor=737,bullet=362,outer=OUT,body=BODY,marker=MARK,spawn=FIRE,actorShape=actor,actorPlace=[-900,-913],bulletLayers=layers,labels=labels,cells=cells,callbacks=callbacks,hitVO=vo,atlas=dict(width=sheet.width,height=sheet.height,sha256=S["sha"](png)),audio=audio)
 for name,data in [("manifest.json",(json.dumps(m,ensure_ascii=False,separators=(",",":"))+"\n").encode()),("move.png",png)]:(out/name).write_bytes(data);print(name,S["sha"](data),len(data))
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for key in ("src","jar","out"):p.add_argument(key,type=Path)
 a=p.parse_args();export(a.src,a.jar,a.out)
