#!/usr/bin/env python3
"""Original first-form #737 砍技1/砍技12: checker is not a HitVO; render exact layers."""
import argparse,io,json,math,re,runpy,struct,subprocess,tempfile,wave
from pathlib import Path
from PIL import Image
HERE=Path(__file__).resolve().parent;S=runpy.run_path(str(HERE/"export-stock-first-j.py"));T=runpy.run_path(str(HERE/"export-stock-title-menu.py"))
OUT=(65536,0,0,65582,-13,-478);TONED=((128,128,128,256),(9,90,123,0))
def export(src,jar,out):
 raw=src.read_bytes();pin=S["SOURCE"]["naruto"][0];assert S["sha"](raw)==pin and S["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 root=S["load_timeline"](raw);get=lambda k,i:S["definition"](root,k,i);tags=list(S["tags"](get(39,737),4))
 assert S["frame_states"](root,2)[1][1]=={1:(737,OUT,"mc")} and S["rect"](get(32,8),2)[0]==(0,1319,0,810)
 rows={};leaves={}
 for f,(label,slots) in S["tracked_frames"](tags,set(range(221,274))).items():
  assert label==({221:"砍技1",252:"砍技12"}.get(f));assert slots[1][:3]==(10,(65536,0,0,65536,10,9),"AImain")
  body=slots[32];assert body[0]==9 and body[2]=="bdmn";checker=hit=None;paint=[]
  for depth,(sid,m,name,color) in sorted(slots.items()):
   if depth in (1,32):continue
   if name:
    assert depth==24 and sid==9
    if name=="kj10atm":checker=m
    else:assert name=="kj1atm";hit=m
    continue
   assert depth in (23,24,26) and m[1:3]==(0,0) and color in (S["COLOR_IDENTITY"],TONED)
   if sid in leaves:assert leaves[sid]==color
   leaves[sid]=color;paint.append([depth,sid,*m])
  assert bool(checker)==(234<=f<=251) and bool(hit)==(252<=f<=255)
  rows[f]=dict(paint=paint,body=body[1],checker=checker,hit=hit)
 assert len(leaves)==27
 scripts=HERE.parents[2]/"decompiled/fighters/naruto/scripts/naruto_fla"
 callbacks={int(f):re.sub(r"\s+","",c).replace("parent.$mc_ctrler.","").replace("parent.$effect_ctrler.","") for f,c in re.findall(r"internal function frame(\d+)\(\) : \*\s*\{(.*?)\n      \}",(scripts/"鸣人全动作_1.as").read_text(),re.S) if 221<=int(f)<=274}
 assert callbacks=={222:"addQi(10);",234:'setHitTarget("kj10atm","砍技12");movePercent(1.2,0);setSteelBody(true);shadow(255,0,0);dash();',252:"dampingPercent(0.2,0);endShadow();",253:"setSteelBody(false);",260:"endAct();",274:"idle();"}
 outer=(scripts/"MainTimeline.as").read_text().split("internal function frame3()")[0]
 assert 'defineAction("kj10"' not in outer
 vo=json.loads(re.search(r'this.defineAction\("kj1",(\{[^}]+\})\);',outer)[1]);assert vo==dict(power=100,hitType=5,hitx=8,hity=-1,hurtTime=0,hurtType=1,isBreakDef=True)
 f=1;starts=[]
 for k,b in tags:
  if 221<=f<=273 and k in (15,89):starts.append((f,k,b.hex()))
  f+=k==1
 assert starts==[(228,15,"980000"),(231,15,"9f0000"),(244,15,"4b0008020000000094401e3d5682000000000000"),(250,15,"540000"),(250,15,"7300080100000000914fb950")]
 out.mkdir(parents=True,exist_ok=True);audio={}
 for sid,hz,ch,count,seek in ((152,22050,2,18432,0),(159,22050,1,15866,1633),(75,11025,1,9792,0)):
  d=get(14,sid);assert struct.unpack_from("<Ih",d,3)==(count,seek) and 1+(d[2]&1)==ch
  pcm=subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=d[9:],check=True,capture_output=True).stdout[seek*ch*2:(seek+count)*ch*2]
  assert len(pcm)==count*ch*2
  buf=io.BytesIO()
  with wave.open(buf,"wb") as w:w.setparams((ch,2,hz,0,"NONE",""));w.writeframes(pcm)
  b=buf.getvalue();name=f"sound-{sid}.wav";(out/name).write_bytes(b);audio[sid]=dict(file=name,sha256=S["sha"](b),sourceSha256=S["sha"](d[9:]),rate=hz,channels=ch,samples=count)
 audio[75]["envelope"]=[[0,16532,15646],[33366,0,0]]
 for sid,name,hz,ch,count,pin in [(84,"../naruto-zhao3/sound-84.wav",22050,2,8064,"0fb6103693d1be1de0a7b806204c97c83ff27bdd7766a91be6ceba0f66bc07a3"),(115,"../naruto-zhao3/sound-115.wav",22050,1,8261,"b0ae8e315606e0503414e9f6d7e9932617b1c1b1040112d04b9e4edd2c743469")]:
  b=(out/name).read_bytes();assert S["sha"](b)==pin
  audio[sid]=dict(file=name,sha256=pin,rate=hz,channels=ch,samples=count)
 audio[115]["envelope"]=[[0,20369,20665]]
 with tempfile.TemporaryDirectory() as temp:
  tmp=Path(temp);ids=",".join(map(str,sorted(leaves)))
  for fmt in ("png","svg"):T["ffdec"](jar,src,tmp/fmt,None,ids,"shape",fmt)
  cells={};x=y=h=0;sheet=Image.new("RGBA",(512,2048))
  for sid,color in sorted(leaves.items()):
   (l,r,t,b),_=S["rect"](get(2,sid),2);assert T["translated_origin"](next((tmp/"svg").rglob(f"{sid}.svg")))==(-l/20,-t/20)
   im=Image.open(next((tmp/"png").rglob(f"{sid}.png"))).convert("RGBA");assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
   box=im.getbbox();im=im.crop(box)
   if color==TONED:
    im=Image.frombytes("RGBA",im.size,bytes(min(255,int(v*.5)+TONED[1][i%4]) if i%4!=3 else v for i,v in enumerate(im.tobytes())))
   if x+im.width+2>sheet.width:x=0;y+=h;h=0
   cells[sid]=[x+1,y+1,*im.size,l/20+box[0],t/20+box[1],S["sha"](im.tobytes())];sheet.paste(im,(x+1,y+1));x+=im.width+2;h=max(h,im.height+2)
  assert y+h<=sheet.height;sheet=sheet.crop((0,0,512,y+h));buf=io.BytesIO();sheet.save(buf,"PNG",compress_level=9)
 png=buf.getvalue();m=dict(source=S["SOURCE"]["naruto"][0],actor=737,outer=OUT,rows=rows,cells=cells,callbacks=callbacks,hitVO=vo,audio=audio,atlas=dict(width=sheet.width,height=sheet.height,sha256=S["sha"](png)))
 for name,data in [("manifest.json",(json.dumps(m,ensure_ascii=False,separators=(",",":"))+"\n").encode()),("move.png",png)]:(out/name).write_bytes(data);print(name,S["sha"](data),len(data))
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for key in ("src","jar","out"):p.add_argument(key,type=Path)
 a=p.parse_args();export(a.src,a.jar,a.out)
