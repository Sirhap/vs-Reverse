#!/usr/bin/env python3
"""Extract original first-form #737 砍技2 and independently detached #236/#249."""
import argparse,io,json,math,re,runpy,tempfile
from pathlib import Path
from PIL import Image
HERE=Path(__file__).resolve().parent
S=runpy.run_path(str(HERE/"export-stock-first-j.py"));T=runpy.run_path(str(HERE/"export-stock-title-menu.py"))
OUT=(65536,0,0,65582,-13,-478)
SYMBOLS={737:(290,327),236:(1,35),249:(1,41)}
SPAWNS={308:[236,-983,298],313:[249,-1963,180]}
HIT_WINDOWS={737:{"kj2":[297,298],"kj22":[303,304]},236:{"kj23":[7,8],"kj24":[14,15]},249:{"kj25":[15,16,17]}}
SOUND_IDS={737:{296:[8416,58],303:[58],307:[75],312:[75]},236:{7:[58],14:[8416,115],25:[75]},249:{13:[8416],15:[115],30:[75]}}
def export(src,jar,out):
 raw=src.read_bytes();assert S["sha"](raw)==S["SOURCE"]["naruto"][0] and S["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 root=S["load_timeline"](raw);get=lambda k,i:S["definition"](root,k,i)
 assert S["frame_states"](root,2)[1][1]=={1:(737,OUT,"mc")} and S["rect"](get(32,8),2)[0]==(0,1319,0,810)
 leaves=set();rows={};spawned={}
 scripts=HERE.parents[2]/"decompiled/fighters/naruto/scripts/naruto_fla"
 callbacks={}
 for symbol,(start,end) in SYMBOLS.items():
  tags=list(S["tags"](get(39,symbol),4))
  if symbol!=737:assert sum(k==1 for k,b in tags)==end+1
  by_frame={}
  for f,(label,slots) in S["tracked_frames"](tags,set(range(start,end+1))).items():
   assert label==("砍技2" if symbol==737 and f==290 else None)
   body=hit=None;paint=[]
   for depth,(sid,m,name,color) in sorted(slots.items()):
    assert color==S["COLOR_IDENTITY"] and m[1:3]==(0,0)
    if symbol==737 and depth==1:assert sid==10 and name=="AImain";continue
    if name=="bdmn":assert symbol==737 and sid==9 and depth==32;body=m;continue
    if name in ("fenshen","fenshen2"):
     sf=308 if name=="fenshen" else 313
     assert f in (sf,sf+1,sf+2) and depth==23 and (sid,*m[4:])==tuple(SPAWNS[sf]) and m[:4]==(65536,0,0,65536)
     spawned[f]=sid;continue
    if name:
     assert name.endswith("atm") and f in HIT_WINDOWS[symbol][name[:-3]] and sid==9 and depth==(24 if symbol==737 else 2)
     hit=[name[:-3],*m];continue
    assert m[:4]==(65536,0,0,65536)
    leaves.add(sid);paint.append([depth,sid,*m])
   assert (body is not None)==(symbol==737)
   assert (hit[0] if hit else None)==next((key for key,v in HIT_WINDOWS[symbol].items() if f in v),None)
   by_frame[f]=dict(paint=paint,body=body,hit=hit)
  rows[symbol]=by_frame
  f=1;starts={}
  for k,b in tags:
   if start<=f<=end and k in (15,89):
    lookup={"54000140060000":8416,"3a0000":58,"730000":115,"4b0008020000000094401e3d5682000000000000":75}
    assert k==15 and b.hex() in lookup;starts.setdefault(f,[]).append(lookup[b.hex()])
   f+=k==1
  assert starts==SOUND_IDS[symbol]
  name={737:"鸣人全动作_1.as",236:"鸣人__砍技2副本2_7.as",249:"鸣人__砍技2副本_8.as"}[symbol]
  callbacks[symbol]={int(f):re.sub(r"\s+","",c).replace("parent.$mc_ctrler.","").replace("this.$attacker_ctrler.","") for f,c in re.findall(r"internal function frame(\d+)\(\) : \*\s*\{(.*?)\n      \}",(scripts/name).read_text(),re.S) if c.strip() and start<=int(f)<=end+(symbol==737)}
 assert spawned=={308:236,309:236,310:236,313:249,314:249,315:249}
 assert callbacks=={737:{294:"movePercent(0.5,0);",303:"dampingPercent(0.1,0);",308:'addAttacker("fenshen");',313:'addAttacker("fenshen2");',328:"idle();"},236:{2:"move(15);",7:"damping(2);",20:"endAct();"},249:{2:"move(15);",15:"damping(4);",22:"endAct();"}}
 outer=(scripts/"MainTimeline.as").read_text().split("internal function frame3()")[0]
 hits={key:json.loads(re.search(r'this.defineAction\("'+key+r'",(\{[^}]+\})\);',outer)[1]) for group in HIT_WINDOWS.values() for key in group}
 assert [(v["power"],v["hitType"],v["hitx"],v["hity"],v["hurtTime"],v["hurtType"],v["isBreakDef"]) for v in hits.values()]==[(10,2,3,0,200,0,False),(20,2,5,0,400,0,False),(20,2,3,0,300,0,False),(40,3,5,0,400,0,False),(40,3,4,-7,500,0,False)]
 out.mkdir(parents=True,exist_ok=True);audio={}
 for sid,file,hz,ch,count,pin in ((58,"../effects/naruto-j-swing.wav",44100,1,8064,"aea0cc09bcad43244dcbcaa9de1776fa149b653f30a98132b05781d72ac92b29"),(8416,"../naruto-zhao3/sound-84.wav",22050,2,8064,"0fb6103693d1be1de0a7b806204c97c83ff27bdd7766a91be6ceba0f66bc07a3"),(115,"../naruto-zhao3/sound-115.wav",22050,1,8261,"b0ae8e315606e0503414e9f6d7e9932617b1c1b1040112d04b9e4edd2c743469"),(75,"../naruto-down-j/sound-75.wav",11025,1,9792,None)):
  digest=S["sha"]((out/file).read_bytes());assert digest==(pin or json.loads((out.parent/"naruto-down-j/manifest.json").read_text())["audio"]["75"]["sha256"])
  audio[sid]=dict(file=file,sha256=digest,rate=hz,channels=ch,samples=count)
 audio[8416]["inPoint44"]=1600;audio[75]["envelope"]=[[0,16532,15646],[33366,0,0]]
 with tempfile.TemporaryDirectory() as temp:
  tmp=Path(temp);ids=",".join(map(str,sorted(leaves)))
  for fmt in ("png","svg"):T["ffdec"](jar,src,tmp/fmt,None,ids,"shape",fmt)
  cells={};x=y=h=0;sheet=Image.new("RGBA",(512,2048))
  for sid in sorted(leaves):
   (l,r,t,b),_=S["rect"](get(2,sid),2);assert T["translated_origin"](next((tmp/"svg").rglob(f"{sid}.svg")))==(-l/20,-t/20)
   im=Image.open(next((tmp/"png").rglob(f"{sid}.png"))).convert("RGBA");assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
   box=im.getbbox();im=im.crop(box)
   if x+im.width+2>sheet.width:x=0;y+=h;h=0
   cells[sid]=[x+1,y+1,*im.size,l/20+box[0],t/20+box[1],S["sha"](im.tobytes())];sheet.paste(im,(x+1,y+1));x+=im.width+2;h=max(h,im.height+2)
  assert y+h<=sheet.height;sheet=sheet.crop((0,0,512,y+h));b=io.BytesIO();sheet.save(b,"PNG",compress_level=9)
 png=b.getvalue();m=dict(source=S["SOURCE"]["naruto"][0],actor=737,outer=OUT,rows=rows,cells=cells,callbacks=callbacks,spawns=SPAWNS,hits=hits,frameSounds=SOUND_IDS,audio=audio,atlas=dict(width=sheet.width,height=sheet.height,sha256=S["sha"](png)))
 for name,data in [("manifest.json",(json.dumps(m,ensure_ascii=False,separators=(",",":"))+"\n").encode()),("move.png",png)]:
  (out/name).write_bytes(data);print(name,S["sha"](data),len(data))
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for key in ("src","jar","out"):p.add_argument(key,type=Path)
 a=p.parse_args();export(a.src,a.jar,a.out)
