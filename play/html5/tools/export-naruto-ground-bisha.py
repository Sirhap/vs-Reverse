#!/usr/bin/env python3
"""Original first-form #737 必杀 and both F649 branch timelines, portrait and PCM."""
import argparse,io,json,math,re,runpy,struct,subprocess,tempfile,wave
from pathlib import Path
from PIL import Image
HERE=Path(__file__).resolve().parent
S=runpy.run_path(str(HERE/"export-stock-first-j.py"));T=runpy.run_path(str(HERE/"export-stock-title-menu.py"))
OUT=(65536,0,0,65582,-13,-478)
HITS={"bs1":((638,648),{638:(25750,0,0,48795,-410,-382),644:(72148,0,0,48795,-435,-382)}),
      "bs3":((655,679),{655:(65712,0,0,102868,481,-772)}),"bs":((680,683),{680:(125296,0,0,190800,10,-1639)})}
SOUNDS={152:(0x2b,22050,18432,0,"f5b27e2174f9679767819c6d41a7e846bcbe65ba593ab900362559cf72078617"),159:(0x2a,22050,15866,1633,"96a2fcd97c5263a13d766bb8628c66cc3686a3fe127dc0bcb44b46931d0f5f22"),436:(0x26,11025,12096,1633,"bc7fec84b92b115fc4fe4b51f2656ace2ff75f265f08355432c35e827f8eaefd"),296:(0x2a,22050,12691,1633,"f1a6eb58546d7139ad2233080554e483ac91eb99a6d21c617a75bc4a633aa3a6"),457:(0x26,11025,11520,0,"7f59735acae5a949ded46908c8f355d50169f56ca4f01cd491f43394f87b139c")}
def export(src,jar,out):
 raw=src.read_bytes();pin=S["SOURCE"]["naruto"][0];assert S["sha"](raw)==pin and S["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 root=S["load_timeline"](raw);get=lambda k,i:S["definition"](root,k,i)
 tags=list(S["tags"](get(39,737),4));assert S["frame_states"](root,2)[1][1]=={1:(737,OUT,"mc")}
 assert S["rect"](get(32,8),2)[0]==(0,1319,0,810) and S["frame_states"](S["tags"](get(39,9),4),1)==[(None,{1:(8,S["IDENTITY"],None)})]
 assert any(k==76 and b"\x06\x00bsface2\x00" in d for k,d in root)
 face=get(36,6);assert face[2]==5 and struct.unpack_from("<HH",face,3)==(169,120)
 rows={};leaves=set();f=1;starts=[]
 for k,b in tags:
  if 612<=f<705 and k in (15,89):starts.append((f,k,b.hex()))
  f+=k==1
 assert starts==[(622,15,"980000"),(626,15,"9f0000"),(652,15,"b4010a00bd00000100000000ab4a934d"),(652,15,"280100"),(680,15,"c90101d4170000"),(694,15,"4b0008020000000094401e3d5682000000000000")]
 for f,(label,layers) in S["tracked_frames"](tags,set(range(612,705))).items():
  assert label=={612:"必杀",651:"必杀1",694:"必杀0"}.get(f)
  hit=body=None;paint=[]
  expected=next((k for k,(span,m) in HITS.items() if span[0]<=f<=span[1]),None)
  for depth,(sid,m,instance,color) in sorted(layers.items()):
   assert color==S["COLOR_IDENTITY"] and m[1:3]==(0,0)
   if instance=="AImain":assert sid==10 and depth==1;continue
   if instance=="bdmn":assert sid==9 and depth==(32 if f<638 else 28);body=m;continue
   if instance:
    assert expected and instance==expected+"atm" and sid==9
    mat=HITS[expected][1];assert m==mat[max(k for k in mat if k<=f)];hit=[expected,*m];continue
   assert m[:4]==(65536,0,0,65536);leaves.add(sid);paint.append([depth,sid,*m])
  assert paint and bool(body)==(not 615<=f<=637) and (hit[0] if hit else None)==expected
  rows[f]=dict(paint=paint,body=body,hit=hit)
 scripts=HERE.parents[2]/"decompiled/fighters/naruto/scripts/naruto_fla"
 txt=(scripts/"鸣人全动作_1.as").read_text()
 callbacks={int(f):re.sub(r"\s+","",c).replace("parent.$mc_ctrler.","").replace("parent.$effect_ctrler.","effect.").replace("parent.$fighter_ctrler.","fighter.") for f,c in re.findall(r"internal function frame(\d+)\(\) : \*\s*\{(.*?)\n      \}",txt,re.S) if 612<=int(f)<=705}
 assert callbacks=={615:'effect.bisha(false,"鸣人2");',638:'movePercent(1,0);effect.endBisha();',649:'if(fighter.justHit("bs1")){gotoAndPlay("必杀1");}else{gotoAndPlay("必杀0");}',651:'dampingPercent(0.2,0);',653:'effect.shine(303095);',680:'effect.shine();',690:'endAct();',694:'dampingPercent(0.2,0);',705:'idle();'}
 outer=(scripts/"MainTimeline.as").read_text().split("internal function frame3()")[0]
 assert 'defineBishaFace("鸣人2",bsface2)' in outer
 hits={i:json.loads(re.search(r'this.defineAction\("'+i+r'",(\{[^}]+\})\);',outer)[1]) for i in HITS}
 assert [(v["power"],v["hitType"],v["hitx"],v["hity"],v["hurtTime"],v["hurtType"],v["isBreakDef"]) for v in hits.values()]==[(10,4,10,0,1000,0,False),(30,4,0,0,800,0,False),(100,5,10,0,0,1,True)]
 audio={};files={}
 for i,(flags,rate,count,seek,pin) in SOUNDS.items():
  b=get(14,i);assert b[2]==flags and struct.unpack_from("<Ih",b,3)==(count,seek) and S["sha"](b[9:])==pin
  ch=(flags&1)+1;stride=ch*2
  p=subprocess.run(["ffmpeg","-nostdin","-v","error",*([] if i==457 else ["-xerror"]),"-f","mp3","-i","pipe:0","-f","s16le","-c:a","pcm_s16le","pipe:1"],input=b[9:],check=True,capture_output=True)
  decoded=p.stdout
  if i==457:assert len(decoded)==stride*count and b"Header missing" in p.stderr # authored trailing packet, full declared source PCM decoded
  else:assert not p.stderr and len(decoded)>=stride*(seek+count)
  buf=io.BytesIO()
  with wave.open(buf,"wb") as w:w.setparams((ch,2,rate,0,"NONE","not compressed"));w.writeframes(decoded[seek*stride:(seek+count)*stride])
  data=buf.getvalue();file=f"sound-{i}.wav";files[file]=data;audio[i]=dict(file=file,sha256=S["sha"](data),rate=rate,samples=count,channels=ch,sourceMp3Sha256=pin)
 audio[436]["outPoint44"]=48384;audio[436]["envelope"]=[[0,19115,19859]]
 audio[457]["inPoint44"]=6100
 down=(out.parent/"naruto-down-j"/"sound-75.wav").read_bytes();assert S["sha"](down)=="fbb65b486a24f8b920fdc9c5f037c86137780ccab0ad14711137ad71f9fd5f32"
 audio[75]=dict(file="../naruto-down-j/sound-75.wav",sha256=S["sha"](down),rate=11025,samples=9792,channels=1,envelope=[[0,16532,15646],[33366,0,0]])
 with tempfile.TemporaryDirectory() as temp:
  tmp=Path(temp);ids=",".join(map(str,sorted(leaves)))
  for fmt in ("png","svg"):T["ffdec"](jar,src,tmp/fmt,None,ids,"shape",fmt)
  T["ffdec"](jar,src,tmp/"face",None,"6","image","png")
  portrait=next((tmp/"face").rglob("*.png")).read_bytes();assert Image.open(io.BytesIO(portrait)).size==(169,120)
  cells={};x=y=h=0;sheet=Image.new("RGBA",(512,2048))
  for sid in sorted(leaves):
   (l,r,t,b),_=S["rect"](get(2,sid),2);assert T["translated_origin"](next((tmp/"svg").rglob(f"{sid}.svg")))==(-l/20,-t/20)
   im=Image.open(next((tmp/"png").rglob(f"{sid}.png"))).convert("RGBA");assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
   box=im.getbbox();im=im.crop(box)
   if x+im.width+2>sheet.width:x=0;y+=h;h=0
   cells[sid]=[x+1,y+1,*im.size,l/20+box[0],t/20+box[1],S["sha"](im.tobytes())];sheet.paste(im,(x+1,y+1));x+=im.width+2;h=max(h,im.height+2)
  assert y+h<=sheet.height;sheet=sheet.crop((0,0,512,y+h));b=io.BytesIO();sheet.save(b,"PNG",compress_level=9);png=b.getvalue()
 manifest=dict(source=S["SOURCE"]["naruto"][0],actor=737,outer=OUT,rows=rows,cells=cells,callbacks=callbacks,hits=hits,audio=audio,frameSounds={622:[152],626:[159],652:[436,296],680:[457],694:[75]},portrait=dict(file="bsface2.png",symbol=6,sha256=S["sha"](portrait),width=169,height=120),atlas=dict(width=sheet.width,height=sheet.height,sha256=S["sha"](png)))
 out.mkdir(parents=True,exist_ok=True)
 for name,data in {"manifest.json":(json.dumps(manifest,ensure_ascii=False,separators=(",",":"))+"\n").encode(),"move.png":png,"bsface2.png":portrait,**files}.items():
  (out/name).write_bytes(data);print(name,S["sha"](data),len(data))
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for key in ("src","jar","out"):p.add_argument(key,type=Path)
 a=p.parse_args();export(a.src,a.jar,a.out)
