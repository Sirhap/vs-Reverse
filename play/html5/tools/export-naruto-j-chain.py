#!/usr/bin/env python3
"""Original first-form Naruto 砍2/砍3 actor layers, exact named hit markers and cue controls."""
import argparse,io,json,math,re,runpy,struct,tempfile,wave
from pathlib import Path
from PIL import Image
HERE=Path(__file__).resolve().parent
S=runpy.run_path(str(HERE/"export-stock-first-j.py"));T=runpy.run_path(str(HERE/"export-stock-title-menu.py"))
OUT=(65536,0,0,65582,-13,-478)
def export(src,jar,out,group):
 j4=group=="j4"
 frames=set(range(194,217)) if j4 else set(range(145,163))|set(range(165,192))
 raw=src.read_bytes();pin=S["SOURCE"]["naruto"][0];assert S["sha"](raw)==pin and S["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 root=S["load_timeline"](raw);get=lambda k,i:S["definition"](root,k,i)
 tags=list(S["tags"](get(39,737),4));assert S["frame_states"](root,2)[1][1]=={1:(737,OUT,"mc")}
 assert S["rect"](get(32,8),2)[0]==(0,1319,0,810)
 rows={};leaves=set()
 for f,(label,slots) in S["tracked_frames"](tags,frames).items():
  assert label==({145:"砍2",165:"砍3",194:"砍4"}.get(f))
  assert slots[1][:3]==(10,(65536,0,0,65536,10,9),"AImain")
  sid,mat,name,col=slots[23];assert mat[:4]==S["IDENTITY"][:4] and name is None and col==S["COLOR_IDENTITY"]
  body=slots[32];assert body[0]==9 and body[2]=="bdmn"
  hit=slots.get(24);assert set(slots)==({1,23,32,24} if hit else {1,23,32})
  if hit:assert hit[0]==9 and hit[2]==("k4atm" if j4 else "k1atm" if 151<=f<=152 else "k3atm") and (151<=f<=152 or 171<=f<=172 or 202<=f<=203)
  assert bool(hit)==(151<=f<=152 or 171<=f<=172 or 202<=f<=203)
  leaves.add(sid);rows[f]=dict(shape=sid,place=mat[4:],body=body[1],hit=hit[1] if hit else None,id=hit[2][:-3] if hit else None)
 assert len(leaves)==(7 if j4 else 10)
 scripts=HERE.parents[2]/"decompiled/fighters/naruto/scripts/naruto_fla"
 callbacks={int(f):re.sub(r"\s+","",c).replace("parent.$mc_ctrler.","") for f,c in re.findall(r"internal function frame(\d+)\(\) : \*\s*\{(.*?)\n      \}",(scripts/"鸣人全动作_1.as").read_text(),re.S) if (194<=int(f)<=217 if j4 else 145<=int(f)<=192)}
 assert callbacks==({196:"movePercent(1,0);",204:"setBishaUP();setZhao3();setDash();stopMove();",212:"endAct();",217:"idle();"} if j4 else {146:"",148:"movePercent(0.5,0);",154:'setAttack("砍3");setZhao1();setBisha();setSkill2();',155:"stopMove();",163:"idle();",169:"movePercent(1.3,0);dampingPercent(0.1,0);",178:'setBishaSUPER();setSkill1();setZhao2();setAttack("砍4");',185:"endAct();",192:"idle();"})
 outer=(scripts/"MainTimeline.as").read_text().split("internal function frame3()")[0]
 hits={i:json.loads(re.search(r'this.defineAction\("'+i+r'",(\{[^}]+\})\);',outer)[1]) for i in (("k4",) if j4 else ("k1","k2","k3"))}
 assert [(v["power"],v["hitType"],v["hitx"],v["hurtTime"]) for v in hits.values()]==([(50,3,5,500)] if j4 else [(20,2,2,300),(30,2,3,600),(40,2,5,600)])
 f=1;starts=[]
 for k,b in tags:
  if f in frames and k in (15,89):starts.append((f,k,b.hex()))
  f+=k==1
 assert starts==([(200,15,"540001c4090000"),(200,15,"7300080100000000914fb950")] if j4 else [(149,15,"3a0000"),(167,15,"540001c4090000"),(167,15,"7300080100000000914fb950")])
 write_chain_bundle(src,jar,out,get,737,OUT,rows,leaves,callbacks,hits,j4)

def write_chain_bundle(src,jar,out,get,actor,outer,rows,leaves,callbacks,hits,j4):
 # All three original audio files already exist in the release from source
 # 招3 + J1. Reuse signed PCM; apply the different placement controls at load.
 audio={}
 for i,name,pin,rate,count,ch in [(58,"../effects/naruto-j-swing.wav","aea0cc09bcad43244dcbcaa9de1776fa149b653f30a98132b05781d72ac92b29",44100,8064,1),(84,"../naruto-zhao3/sound-84.wav","0fb6103693d1be1de0a7b806204c97c83ff27bdd7766a91be6ceba0f66bc07a3",22050,8064,2),(115,"../naruto-zhao3/sound-115.wav","b0ae8e315606e0503414e9f6d7e9932617b1c1b1040112d04b9e4edd2c743469",22050,8261,1)]:
  if j4 and i==58:continue
  data=(HERE.parent/"assets/naruto-j-chain"/name).resolve().read_bytes();assert S["sha"](data)==pin
  with wave.open(io.BytesIO(data)) as w:assert (w.getframerate(),w.getnframes(),w.getnchannels())==(rate,count,ch)
  audio[i]=dict(file=name,sha256=pin,rate=rate,samples=count,channels=ch)
 audio[84]["inPoint44"]=2500;audio[115]["envelope"]=[20369,20665]
 with tempfile.TemporaryDirectory() as temp:
  tmp=Path(temp);ids=",".join(map(str,sorted(leaves)))
  for fmt in ("png","svg"):T["ffdec"](jar,src,tmp/fmt,None,ids,"shape",fmt)
  cells={};x=y=h=0;sheet=Image.new("RGBA",(512,512))
  for sid in sorted(leaves):
   (l,r,t,b),_=S["rect"](get(2,sid),2);assert T["translated_origin"](next((tmp/"svg").rglob(f"{sid}.svg")))==(-l/20,-t/20)
   im=Image.open(next((tmp/"png").rglob(f"{sid}.png"))).convert("RGBA");assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
   box=im.getbbox();im=im.crop(box)
   if x+im.width+2>sheet.width:x=0;y+=h;h=0
   cells[sid]=[x+1,y+1,*im.size,l/20+box[0],t/20+box[1],S["sha"](im.tobytes())];sheet.paste(im,(x+1,y+1));x+=im.width+2;h=max(h,im.height+2)
  assert y+h<=512;sheet=sheet.crop((0,0,512,y+h));buf=io.BytesIO();sheet.save(buf,"PNG",compress_level=9)
 png=buf.getvalue();manifest=dict(source=S["SOURCE"]["naruto"][0],actor=actor,outer=outer,rows=rows,cells=cells,callbacks=callbacks,hits=hits,audio=audio,atlas=dict(width=sheet.width,height=sheet.height,sha256=S["sha"](png)))
 out.mkdir(parents=True,exist_ok=True);m=(json.dumps(manifest,ensure_ascii=False,separators=(",",":"))+"\n").encode()
 for name,data in [("manifest.json",m),("move.png",png)]:(out/name).write_bytes(data);print(name,S["sha"](data),len(data))
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for key in ("src","jar","out"):p.add_argument(key,type=Path)
 p.add_argument("--group",choices=["chain","j4"],default="chain");a=p.parse_args();export(a.src,a.jar,a.out,a.group)
