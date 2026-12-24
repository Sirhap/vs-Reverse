#!/usr/bin/env python3
"""Export original Sage Naruto #539 (outer F2) independent layered motion, J1 and encounter assets."""
import argparse,io,json,math,runpy,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name("export-stock-walk.py")))
J=runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
T=runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
PIN="906766771c17e67a497080469317e3dcd2a50c606b1b7aaa662156d14c98b532"
OUTER=(65536,0,0,65544,0,-480)
GROUPS={
 "motion":({1,*range(10,25),*range(50,75),*range(1182,1228)},{1187:163,1201:522}),
 "j1":({*range(147,159),45,46},{150:57}),
 "encounter":({*range(1073,1148),*range(1159,1171),*range(1241,1277),*range(1284,1305)},{1248:163,1257:527}),
}
NESTED={17:12,40:4,51:6,495:10}
AUDIO={
 57:(44100,8064,0,"369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826",None),
 163:(11025,9792,0,"f06b8d112d96c544b09bf2bbf898832592630e6529b800a33a2efa87a24b38a7","ff030c0000002b"),
 522:(11025,12614,1661,"3a6a6f1f30f34b616de0b9f4f7be971232a56cfc04c3477b200e6a293a99203a",None),
 527:(11025,6233,1661,"d59e7b3da03e4486c4577c1ebb0d5a80de9c60923f7792b58c2af7b9a5f6fc36",None),
}
ENVELOPES={1187:"08020000000094401e3d5682000000000000",1248:"08020000000094401e3d5682000000000000"}
def export(assets,jar,out,group):
 wanted,cues=GROUPS[group];src=assets/"fighter/naruto_xr.swf";raw=src.read_bytes()
 assert W["sha"](raw)==PIN and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 root=W["load_timeline"](raw);get=lambda k,i:W["definition"](root,k,i)
 outer=W["frame_states"](root,3)
 assert outer[1][1]=={1:(539,OUTER,"mc")} and outer[2][1]=={1:(1256,OUTER,"mc")}
 assert W["frame_states"](W["tags"](get(39,7),4),1)[0][1]=={1:(6,W["IDENTITY"],None)}
 assert W["rect"](get(32,6),2)[0]==(0,1319,0,810)
 # Other special moves have genuine clip masks/blends/filters. We retain
 # their timeline placement identity solely to walk toward the requested
 # frames, but reject if any such depth survives into our admitted ranges.
 ts=[];actual={};f=1;special=set()
 for k,b in W["tags"](get(39,539),4):
  if k==70:
   assert f not in wanted and (f==387 or 1001<=f<=1029) and b[1] in (1,2)
   flags=b[0];off=4
   if flags&2:off+=2
   if flags&4:_,off=W["matrix"](b,off)
   if flags&8:_,off=J["color_transform"](b,off)
   if flags&16:off+=2
   if flags&32:off=b.index(0,off)+1
   special.add(W["u16"](b,2));k,b=26,b[:1]+b[2:off]
  elif k==26 and b[0]&0x40:
   assert f not in wanted and not b[0]&0x80 and f in (216,318,495,548,554,586,596,652,789,900)
   special.add(W["u16"](b,1));b=bytes([b[0]&~0x40])+b[1:-2]
  elif k==26 and not b[0]&1:special.discard(W["u16"](b,1))
  elif k==28:special.discard(W["u16"](b))
  if k in (15,89) and f in wanted:
   assert k==15 and b[2:]==bytes.fromhex(ENVELOPES.get(f,"00"));actual[f]=W["u16"](b)
  if k==1 and f in wanted:assert not special,(f,special)
  ts.append((k,b));f+=k==1
 assert actual==cues
 states=J["tracked_frames"](ts,wanted);rows={};leaves=set();children={}
 for f,(label,layers) in states.items():
  paint=[];marks={}
  for depth,(sid,m,name,col) in sorted(layers.items()):
   assert m[1:3]==(0,0)
   if name:
    assert name in ["AImain","bdmn","k1atm"] and sid==(8 if name=="AImain" else 7)
    marks[name]=m;continue
   gain,add=col;assert gain[:3]==(256,256,256) and add==(0,0,0,0) and 0<gain[3]<=256
   if sid in NESTED:
    clip=get(39,sid);n=NESTED[sid];assert W["u16"](clip,2)==n
    if sid not in children:
     bank=[]
     for frame,(lab,slot) in J["tracked_frames"](W["tags"](clip,4),set(range(1,n+1))).items():
      assert lab is None and list(slot)==([1,2,3] if sid==51 else [1])
      layers=[]
      for child_depth,(leaf,mat,nam,co) in sorted(slot.items()):
       assert nam is None and co==J["COLOR_IDENTITY"] and mat==W["IDENTITY"]
       layers.append([child_depth,leaf]);leaves.add(leaf)
      bank.append(layers)
     children[sid]=bank
   else:leaves.add(sid)
   paint.append([depth,sid,m[0]/65536,m[3]/65536,m[4]/20,m[5]/20,gain[3]/256])
  assert paint and len(paint)<=2
  rows[f]={"paint":paint,"body":marks.get("bdmn"),"hit":marks.get("k1atm"),**({"label":label} if label else {})}
 if group=="j1":
  assert [f for f,r in rows.items() if r["hit"]]==[148,149]
  assert all(r["body"]==(19036,0,0,82719,-186,-537) for r in rows.values())
  assert rows[45]["label"]=="收" and rows[147]["label"]=="砍1"
 if group=="motion":
  assert rows[1182]["paint"][1][:2]==[24,196] and rows[1227]["paint"][0][:2]==[23,14]
 if group=="encounter":
  assert rows[1073]["body"] is None and rows[1091]["body"]==(27927,0,0,84610,-295,-537)
  assert rows[1104]["body"] is None and rows[1241]["label"]=="胜利"
  # This form registers no dedicated hurt/fly/death voice.
  assert all(not any(key in data for key in (b"defineHurtSound",b"defineHurtFlySound",b"defineDieSound")) for k,data in root if k==82)
 with TemporaryDirectory() as tmp:
  t=Path(tmp);ids=",".join(map(str,sorted(leaves)))
  for fmt in ["png","svg"]:T["ffdec"](jar,src,t/fmt,None,ids,"shape",fmt)
  sizes={};cells={};images={}
  for i in sorted(leaves):
   shape=[b for k,b in root if k in (2,22,32,83) and W["u16"](b)==i];assert len(shape)==1
   (l,r,top,bot),_=W["rect"](shape[0],2)
   assert T["translated_origin"](next((t/"svg").rglob(f"{i}.svg")))==(-l/20,-top/20)
   im=Image.open(next((t/"png").rglob(f"{i}.png"))).convert("RGBA")
   assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
   images[i]=(im,l/20,top/20)
  width=max(512,max(im.width+2 for im,_,_ in images.values()));x=y=h=0
  for i,(im,l,t0) in images.items():
   if x+im.width+2>width:x=0;y+=h;h=0
   cells[i]=[x+1,y+1,im.width,im.height,l,t0,W["sha"](im.tobytes())]
   x+=im.width+2;h=max(h,im.height+2)
  sheet=Image.new("RGBA",(width,y+h))
  for i,(im,_,_) in images.items():sheet.paste(im,tuple(cells[i][:2]))
  buf=io.BytesIO();sheet.save(buf,"PNG",compress_level=9);png=buf.getvalue()
 out.mkdir(parents=True);(out/"actor.png").write_bytes(png)
 faces={}
 if group=="motion":
  config=(assets/"config/fighter.xml").read_bytes();assert W["sha"](config)=="b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624"
  ch=ET.fromstring(config).find("./fighter[@id='naruto_xianren']")
  assert ch.find("file").attrib=={"url":"assets/fighter/naruto_xr.swf","startFrame":"1"} and ch.find("bgm").attrib=={"url":"assets/bgm/minren.mp3","rate":"100"}
  for role,key in [("small","url"),("big","big_url"),("bar","bar_url"),("win","win_url")]:
   original=ch.find("face").get(key);p=assets.parent/original;b=p.read_bytes();name=p.name.replace("_","-");im=Image.open(io.BytesIO(b)).convert("RGBA");(out/name).write_bytes(b)
   faces[role]=dict(path=name,source=original,width=im.width,height=im.height,sha256=W["sha"](b))
 audio={}
 for frame,i in cues.items():
  hz,n,seek,digest,trailer=AUDIO[i];d=get(14,i);assert d[2]>>4==2 and not d[2]&1 and struct.unpack_from("<Ih",d,3)==(n,seek) and W["sha"](d[9:])==digest
  mp3=d[9:]
  if trailer:
   stamp=bytes.fromhex(trailer);assert mp3.endswith(stamp);mp3=mp3[:-len(stamp)]
  b=subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=mp3,capture_output=True,check=True).stdout
  pcm=b[seek*2:(seek+n)*2];assert len(pcm)==n*2
  file=f"sound-{i}.wav";path=out/file
  with wave.open(str(path),"wb") as wav:wav.setparams((1,2,hz,0,"NONE","not compressed"));wav.writeframes(pcm)
  row=dict(path=file,id=i,hz=hz,count=n,sha256=W["sha"](path.read_bytes()),source=digest)
  if frame in ENVELOPES:
   tag=bytes.fromhex(ENVELOPES[frame]);assert tag[0]==8 and tag[1]==2
   row["envelope"]=[list(struct.unpack_from("<IHH",tag,o)) for o in (2,10)]
  audio[frame]=row
 m=dict(schema="naruto_xianren-"+group+"/v1",source=PIN,actor=539,outer=OUTER,rows=rows,children=children,cells=cells,faces=faces,audio=audio,atlas=dict(path="actor.png",width=sheet.width,height=sheet.height,sha256=W["sha"](png)))
 b=(json.dumps(m,separators=(",",":"),ensure_ascii=False)+"\n").encode();(out/"manifest.json").write_bytes(b);print(group,W["sha"](b),len(rows),len(cells),len(png))
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for k in ["assets","jar","out"]:p.add_argument(k,type=Path)
 a=p.parse_args();assert not a.out.exists()
 for group in GROUPS:export(a.assets,a.jar,a.out/group,group)
