#!/usr/bin/env python3
"""Export only F2 Naruto's neutral 招1 and its detachable #318 from a user-provided member."""
import argparse,io,json,math,re,runpy,struct,subprocess,tempfile,wave
from pathlib import Path
from PIL import Image
HERE=Path(__file__).resolve().parent
S=runpy.run_path(str(HERE/"export-stock-first-j.py"))
T=runpy.run_path(str(HERE/"export-stock-title-menu.py"))
OUT=(65536,0,0,65582,-13,-478)
BODY=(30392,0,0,72356,-295,-416)
MARK=(30392,0,0,91795,23,28)
FIRE=(65536,0,0,65536,74,-600)
def export(src,jar,out):
 raw=src.read_bytes();pin=S["SOURCE"]["naruto"][0];assert S["sha"](raw)==pin and S["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 root=S["load_timeline"](raw);get=lambda k,i:S["definition"](root,k,i);tags=lambda i:list(S["tags"](get(39,i),4))
 states=lambda i,frames:S["tracked_frames"](tags(i),set(frames))
 assert S["frame_states"](root,2)[1][1]=={1:(737,OUT,"mc")}
 assert S["rect"](get(32,8),2)[0]==(0,1319,0,810) and S["frame_states"](tags(9),1)[0][1]=={1:(8,S["IDENTITY"],None)}
 actor=[];layers=[];leaves=set();labels={}
 for f,(label,slots) in states(737,range(401,426)).items():
  assert label==("招1" if f==401 else None)
  assert slots[32][:3]==(9,BODY,"bdmn") and slots[1][:3]==(10,(65536,0,0,65536,10,9),"AImain")
  spawn=408<=f<=410;assert set(slots)==({1,23,32,24} if spawn else {1,23,32})
  if spawn:assert slots[24][:3]==(318,FIRE,"zh1atm")
  sid,mat,name,col=slots[23];assert mat==(65536,0,0,65536,-513,-1094) and name is None and col==S["COLOR_IDENTITY"]
  leaves.add(sid);actor.append(sid)
 for f,(label,slots) in states(318,range(1,17)).items():
  if label:labels[f]=label
  assert slots.pop(7)[:3]==(9,MARK,"main")
  row=[]
  for depth,(sid,mat,name,col) in sorted(slots.items()):
   assert name is None and col==S["COLOR_IDENTITY"]
   if sid==305:
    lab,n=states(305,[f])[f];sid,m2,n2,col2=n[1];assert len(n)==1 and not lab and m2==S["IDENTITY"] and n2 is None and col2==S["COLOR_IDENTITY"]
   leaves.add(sid);row.append([sid,*mat])
  layers.append(row)
 assert labels=={3:"loop_start",9:"loop",10:"hit"}
 assert len(leaves)==20 and all(len(row)==3 for row in layers[:15]) and layers[15]==[]
 scripts=HERE.parents[2]/"decompiled/fighters/naruto/scripts/naruto_fla"
 callbacks={int(f):re.sub(r"\s+","",code).replace("parent.$mc_ctrler.","") for f,code in re.findall(r"internal function frame(\d+)\(\) : \*\s*\{(.*?)\n      \}",(scripts/"鸣人全动作_1.as").read_text(),re.S) if 401<=int(f)<=426}
 assert callbacks=={402:"addQi(5);",408:'fire("zh1atm",{"x":{"start":15,"hit":3},"y":0,"hold":1,"hits":3});',411:"setZhao2();setBisha();",420:"endAct();",426:"idle();"}
 outer=(scripts/"MainTimeline.as").read_text().split("internal function frame3()")[0]
 vo=json.loads(re.search(r'this.defineAction\("zh1",(\{[^}]+\})\);',outer)[1])
 assert vo==dict(power=20,hitType=1,hitx=3,hity=0,hurtTime=300,hurtType=0,isBreakDef=False)
 f=1;starts=[]
 for k,b in tags(737):
  if 401<=f<=425 and k in (15,89):starts.append((f,k,b.hex()))
  f+=k==1
 assert starts==[(406,15,"280101f00a0000")]
 sound=get(14,296);assert sound[:9].hex()=="28012a933100006106"
 pcm=subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=sound[9:],check=True,capture_output=True).stdout
 pcm=pcm[(1633+1400)*2:(1633+12691)*2];assert len(pcm)==11291*2
 audio=io.BytesIO()
 with wave.open(audio,"wb") as w:w.setparams((1,2,22050,0,"NONE",""));w.writeframes(pcm)
 with tempfile.TemporaryDirectory() as temp:
  tmp=Path(temp);ids=",".join(map(str,sorted(leaves)))
  for fmt in ("png","svg"):T["ffdec"](jar,src,tmp/fmt,None,ids,"shape",fmt)
  cells={};unique={};x=y=h=0;sheet=Image.new("RGBA",(512,512))
  for sid in sorted(leaves):
   (l,r,t,b),_=S["rect"](get(2,sid),2);assert T["translated_origin"](next((tmp/"svg").rglob(f"{sid}.svg")))==(-l/20,-t/20)
   im=Image.open(next((tmp/"png").rglob(f"{sid}.png"))).convert("RGBA")
   assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
   box=im.getbbox();im=im.crop(box);key=im.size,S["sha"](im.tobytes())
   if key not in unique:
    if x+im.width+2>sheet.width:x=0;y+=h;h=0
    unique[key]=(x+1,y+1);sheet.paste(im,unique[key]);x+=im.width+2;h=max(h,im.height+2)
   cells[sid]=[*unique[key],*im.size,l/20+box[0],t/20+box[1],key[1]]
  assert y+h<=512;sheet=sheet.crop((0,0,512,y+h));buf=io.BytesIO();sheet.save(buf,"PNG",compress_level=9)
 out.mkdir(parents=True,exist_ok=True);png=buf.getvalue();wav=audio.getvalue()
 manifest=dict(source=pin,actor=737,bullet=318,outer=OUT,body=BODY,marker=MARK,spawn=FIRE,actorShape=actor,actorPlace=[-513,-1094],bulletLayers=layers,labels=labels,cells=cells,callbacks=callbacks,hitVO=vo,atlas=dict(width=sheet.width,height=sheet.height,sha256=S["sha"](png)),audio=dict(id=296,frame=406,rate=22050,samples=11291,inPoint44=2800,sha256=S["sha"](wav)))
 m=(json.dumps(manifest,ensure_ascii=False,separators=(",",":"))+"\n").encode()
 for name,data in [("manifest.json",m),("move.png",png),("swing.wav",wav)]:
  (out/name).write_bytes(data);print(name,S["sha"](data),len(data))
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for key in ("src","jar","out"):p.add_argument(key,type=Path)
 a=p.parse_args();export(a.src,a.jar,a.out)
