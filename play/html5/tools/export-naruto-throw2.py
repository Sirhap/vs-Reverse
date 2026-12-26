#!/usr/bin/env python3
"""Original first-form #737 摔2 clone layers, all source hit windows and cue envelopes."""
import argparse,io,json,math,re,runpy,struct,subprocess,tempfile,wave
from pathlib import Path
from PIL import Image
HERE=Path(__file__).resolve().parent
S=runpy.run_path(str(HERE/"export-stock-first-j.py"));T=runpy.run_path(str(HERE/"export-stock-title-menu.py"))
OUT=(65536,0,0,65582,-13,-478)
BODY=(30392,0,0,72356,-295,-416)
HITS={"sh2":[(551,552),26,(24236,0,0,67478,146,-367)],"sh21":[(566,585),26,(31119,0,0,53698,417,-397)],"sh22":[(586,588),25,(31119,0,0,53698,417,-397)]}
LEAVES={100,167,169,173,187,189,191,213,229,231,233,235,384,389,391,393}
def export(src,jar,out):
 raw=src.read_bytes();pin=S["SOURCE"]["naruto"][0];assert S["sha"](raw)==pin and S["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 root=S["load_timeline"](raw);get=lambda k,i:S["definition"](root,k,i)
 tags=list(S["tags"](get(39,737),4));assert S["frame_states"](root,2)[1][1]=={1:(737,OUT,"mc")}
 for marker,shape in [(9,8),(386,385)]:
  assert S["rect"](get(32,shape),2)[0]==(0,1319,0,810)
  assert S["frame_states"](S["tags"](get(39,marker),4),1)==[(None,{1:(shape,S["IDENTITY"],None)})]
 leaves=set();rows={};f=1;starts=[]
 for k,b in tags:
  if 550<=f<604 and k in (15,89):starts.append((f,k,b.hex()))
  f+=k==1
 assert starts==[(555,15,"830108016400000094401e3d"),(555,15,"4b0008020000000094401e3d5682000000000000")]
 for f,(label,layers) in S["tracked_frames"](tags,set(range(550,604))).items():
  assert label==("摔2" if f==550 else None)
  assert layers[1][:3]==(10,(65536,0,0,65536,10,9),"AImain") and layers[32][:3]==(9,BODY,"bdmn")
  name=next((k for k,(span,d,m) in HITS.items() if span[0]<=f<=span[1]),None);hit=None;paint=[]
  for depth,(sid,m,instance,color) in sorted(layers.items()):
   assert color==S["COLOR_IDENTITY"] and m[:4] in ((65536,0,0,65536),(-65536,0,0,65536)) if not instance else color==S["COLOR_IDENTITY"]
   if instance in ("AImain","bdmn"):continue
   if instance:
    assert name and instance==name+"atm" and [depth,sid,m]==[HITS[name][1],386,HITS[name][2]];hit=name;continue
   leaves.add(sid);paint.append([depth,sid,*m])
  assert hit==name and paint
  rows[f]=dict(paint=paint,hit=hit)
 assert leaves==LEAVES
 scripts=HERE.parents[2]/"decompiled/fighters/naruto/scripts/naruto_fla"
 txt=(scripts/"鸣人全动作_1.as").read_text()
 callbacks={int(f):re.sub(r"\s+","",c).replace("parent.$mc_ctrler.","") for f,c in re.findall(r"internal function frame(\d+)\(\) : \*\s*\{(.*?)\n      \}",txt,re.S) if 550<=int(f)<=604}
 assert callbacks=={551:"addQi(20);",604:"idle();"}
 outer=(scripts/"MainTimeline.as").read_text().split("internal function frame3()")[0]
 hits={i:json.loads(re.search(r'this.defineAction\("'+i+r'",(\{[^}]+\})\);',outer)[1]) for i in HITS}
 assert [(v["power"],v["hitType"],v["hitx"],v["hity"],v["hurtTime"],v["hurtType"],v["isBreakDef"]) for v in hits.values()]==[(0,11,0,0,1000,0,True),(20,4,0,0,1000,0,False),(20,4,-10,0,1000,1,False)]
 # WAV sources retain original PCM; placement envelope is applied by the loader.
 sound=get(14,387);assert sound[2]==0x2a and struct.unpack_from("<Ih",sound,3)==(24192,1669) and S["sha"](sound[9:])=="887e649b7e474622cf5d32209b340080fb98f5b361d039c93bfe76d57371710f"
 decoded=subprocess.run(["ffmpeg","-nostdin","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","-c:a","pcm_s16le","pipe:1"],input=sound[9:],check=True,capture_output=True).stdout
 assert len(decoded)>=2*(24192+1669)
 buf=io.BytesIO()
 with wave.open(buf,"wb") as w:w.setparams((1,2,22050,0,"NONE","not compressed"));w.writeframes(decoded[2*1669:2*(24192+1669)])
 voice=buf.getvalue()
 down=(out.parent/"naruto-down-j"/"sound-75.wav").read_bytes();assert S["sha"](down)=="fbb65b486a24f8b920fdc9c5f037c86137780ccab0ad14711137ad71f9fd5f32"
 audio={387:dict(file="sound-387.wav",sha256=S["sha"](voice),rate=22050,samples=24192,channels=1,envelope=[[100,16532,15646]]),75:dict(file="../naruto-down-j/sound-75.wav",sha256=S["sha"](down),rate=11025,samples=9792,channels=1,envelope=[[0,16532,15646],[33366,0,0]])}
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
  assert y+h<=sheet.height;sheet=sheet.crop((0,0,512,y+h));b=io.BytesIO();sheet.save(b,"PNG",compress_level=9);png=b.getvalue()
 manifest=dict(source=pin,actor=737,outer=OUT,rows=rows,cells=cells,body=BODY,markers={key:v[2] for key,v in HITS.items()},markerSymbol=386,callbacks=callbacks,hits=hits,audio=audio,atlas=dict(width=sheet.width,height=sheet.height,sha256=S["sha"](png)))
 out.mkdir(parents=True,exist_ok=True)
 for name,data in [("manifest.json",(json.dumps(manifest,ensure_ascii=False,separators=(",",":"))+"\n").encode()),("move.png",png),("sound-387.wav",voice)]:
  (out/name).write_bytes(data);print(name,S["sha"](data),len(data))
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for key in ("src","jar","out"):p.add_argument(key,type=Path)
 a=p.parse_args();export(a.src,a.jar,a.out)
