#!/usr/bin/env python3
"""Export original Uryuu #387 (outer F2) independent layered motion, J1 and encounter assets."""
import argparse,io,json,math,runpy,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name("export-stock-walk.py")))
J=runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
T=runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
PIN="1224472145049519f8ac333304a8189fc440eb53ef2c78b5cc142dd1e4c2db2e"
OUTER=(65536,0,0,65582,-10,-469)
GROUPS={
 "motion":({1,*range(10,27),*range(48,71),*range(1069,1139)},{1078:385}),
 "j1":(set(range(144,167)),{149:73}),
 "encounter":({*range(961,1036),*range(1049,1060),*range(1149,1177),*range(1179,1200)},{1049:377,1059:378,1152:386}),
 "arrow":(set(range(1,9)),{}),
}
NESTED={17:6,42:4,47:4}
AUDIO={
 1:(22050,14288,1669,"20eed3dd15e08ce956b5c2e60e91de113b51cfeb641a2dcdc1a227db63a47cf7",None),
 2:(22050,30694,1669,"6ca61c72959a91b33845bf006c1909f33ecc75b604126a89810a429978096bd3",None),
 3:(22050,12172,1669,"045e979aff487215b7b759d19b4966a82abc34f1dbc1e9a3e11d2909c54f8610",None),
 4:(22050,16405,1669,"d7ce129eed43897700809bc8934944749dffcb0b678dca4e177e91701fc4f485",None),
 73:(22050,9868,1633,"c1b6d9cd3ceb7264c85c6034308443c2d9741d4c85323451be8736d87b3b5cb9",None),
 377:(11025,8064,0,"55a1a086b0289c2dae66749411e14c1e44fe39d1ac577bbf963aa9660db5e00d","ff030c00000026"),
 378:(22050,6336,0,"d585e51aa1f54eea0a0f57414835697e29fc83d5a3c3bb2d15f404cf03f0a4fb","3f0e0e00000001"),
 385:(22050,45511,1669,"8e3bc7386d01c18920761c35cb34eb21a337e5d1d95c66c07a0ea4ad8f508dc1",None),
 386:(22050,60328,1669,"eb910aeade0bd961afe912d7d500413b53cbf6390269d9062ad90dd08cbfa3b0",None),
}
START_SOUND={1049:"080100000000e433bd32",1059:"0ab8240000010000000007535555"}
def export(assets,jar,out,group):
 wanted,cues=GROUPS[group];src=assets/"fighter/uryuu.swf";raw=src.read_bytes()
 assert W["sha"](raw)==PIN and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 root=W["load_timeline"](raw);get=lambda k,i:W["definition"](root,k,i)
 # Outer F2 PlaceObject3 carries zero-radius horizontal/vertical blur, one pass.
 # This has no raster footprint; the exact authored ratio and matrix remain pinned.
 assert [(k,b.hex()) for k,b in root if k in (26,70)]==[(70,"360101008301c90000400b8afda2b001006d63000101000000000000000008")]
 assert sum(k==1 for k,_ in root)==2
 assert W["frame_states"](W["tags"](get(39,9),4),1)[0][1]=={1:(8,W["IDENTITY"],None)}
 assert W["rect"](get(32,8),2)[0]==(0,1319,0,810)
 actor=72 if group=="arrow" else 387
 ts=list(W["tags"](get(39,actor),4));actual={};f=1
 for k,b in ts:
  assert k!=70
  if k in (15,89) and f in wanted:
   assert k==15 and b[2:]==bytes.fromhex(START_SOUND.get(f,"00"))
   actual[f]=W["u16"](b)
  f+=k==1
 assert actual==cues
 states=J["tracked_frames"](ts,wanted);rows={};leaves=set();children={}
 for f,(label,layers) in states.items():
  paint=[];marks={}
  for depth,(sid,m,name,col) in sorted(layers.items()):
   assert m[1:3]==(0,0)
   if name:
    assert (name,sid) in [("AImain",10),("bdmn",9),("k1atm",72),("mian",9)]
    marks[name]=m;continue
   gain,add=col;assert gain[:3]==(256,256,256) and add==(0,0,0,0) and 0<=gain[3]<=256
   if sid in NESTED:
    clip=get(39,sid);n=NESTED[sid];assert W["u16"](clip,2)==n
    if sid not in children:
     bank=[]
     for frame,(lab,slot) in J["tracked_frames"](W["tags"](clip,4),set(range(1,n+1))).items():
      assert lab is None and list(slot)==[1]
      layers=[]
      for child_depth,(leaf,mat,nam,co) in sorted(slot.items()):
       assert nam is None and co==J["COLOR_IDENTITY"] and mat[:4]==W["IDENTITY"][:4]
       layers.append([child_depth,leaf,mat[4]/20,mat[5]/20]);leaves.add(leaf)
      bank.append(layers)
     children[sid]=bank
   else:leaves.add(sid)
   paint.append([depth,sid,m[0]/65536,m[3]/65536,m[4]/20,m[5]/20,gain[3]/256])
  assert len(paint)==1
  rows[f]={"paint":paint,"body":marks.get("bdmn"),"arrowMarker":marks.get("k1atm"),"mian":marks.get("mian"),**({"label":label} if label else {})}
 if group=="j1":
  assert [f for f,r in rows.items() if r["arrowMarker"]]==[149,150,151]
  assert rows[149]["arrowMarker"]==(65536,0,0,65536,-420,-1015)
  assert all(r["body"]==(20561,0,0,72356,-175,-416) for r in rows.values())
 if group=="motion":
  assert rows[1]["paint"][0][:2]==[23,17] and rows[53]["paint"][0][:2]==[23,42] and rows[58]["paint"][0][:2]==[23,47]
 if group=="encounter":
  assert rows[961]["body"]==rows[985]["body"]==(20561,0,0,72356,-175,-416)
  assert rows[998]["body"] is None and rows[1149]["label"]=="胜利" and rows[1179]["label"]=="失败"
 if group=="arrow":
  assert rows[4]["label"]=="loop" and rows[5]["label"]=="hit"
  assert [f for f,r in rows.items() if r["mian"]]==[1,2,3,4]
  assert rows[1]["mian"]==(31580,0,0,17409,457,687)
  assert W["rect"](get(2,63),2)[0]==(0,1220,0,160)
  # Bullet.setHitVO queries child "main"; original #72 spells it "mian".
  # Flash therefore caches whole F1 MovieClip bounds, including transparent
  # marker #9. The draw below retains only visible authored shape #63.
  l,r,t,b=197,1417,687,687+810*17409/65536
  bullet_bounds=[l/20,(OUTER[3]/65536*(-1015+t)+1015)/20,(r-l)/20,(b-t)/20*OUTER[3]/65536]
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
  ch=ET.fromstring(config).find("./fighter[@id='uryuu']")
  assert ch.find("file").attrib=={"url":"assets/fighter/uryuu.swf","startFrame":"1"} and ch.find("bgm").attrib=={"url":"assets/bgm/bleach.mp3","rate":"70"}
  for role,key in [("small","url"),("big","big_url"),("bar","bar_url"),("win","win_url")]:
   original=ch.find("face").get(key);p=assets.parent/original;b=p.read_bytes();name=p.name.replace("_","-");im=Image.open(io.BytesIO(b)).convert("RGBA");(out/name).write_bytes(b)
   faces[role]=dict(path=name,source=original,width=im.width,height=im.height,sha256=W["sha"](b))
 audio={}
 if group=="encounter":
  assert any(k==76 and b"\x04\x00snd_hurt1\x00\x03\x00snd_hurtfly\x00\x02\x00snd_die\x00\x01\x00snd_hurt2\x00" in b for k,b in root)
  cues={**cues,"voice1":1,"voice2":2,"voice3":3,"voice4":4}
 for frame,i in cues.items():
  hz,n,seek,digest,trailer=AUDIO[i];d=get(14,i);assert d[2]>>4==2 and not d[2]&1 and struct.unpack_from("<Ih",d,3)==(n,seek) and W["sha"](d[9:])==digest
  mp3=d[9:]
  if trailer:
   stamp=bytes.fromhex(trailer);assert mp3.endswith(stamp);mp3=mp3[:-len(stamp)]
  b=subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=mp3,capture_output=True,check=True).stdout
  pcm=b[seek*2:(seek+n)*2];assert len(pcm)==n*2
  start=4700 if frame==1059 else 0
  pcm=pcm[start*2:];file=f"sound-{i}.wav"
  data=io.BytesIO()
  with wave.open(data,"wb") as wav:wav.setparams((1,2,hz,0,"NONE","not compressed"));wav.writeframes(pcm)
  wav_bytes=data.getvalue();(out/file).write_bytes(wav_bytes)
  row=dict(path=file,id=i,hz=hz,count=n-start,sha256=W["sha"](wav_bytes),source=digest)
  if frame in START_SOUND:
   tag=bytes.fromhex(START_SOUND[frame])
   assert tag[-6:-4]==b"\x00\x00"
   row["envelope"]=list(struct.unpack("<HH",tag[-4:]))
   if start:row["inPoint44"]=9400
  audio[frame]=row
 m=dict(schema="uryuu-"+group+"/v1",source=PIN,actor=actor,outer=OUTER if group!="arrow" else W["IDENTITY"],rows=rows,children=children,cells=cells,faces=faces,audio=audio,atlas=dict(path="actor.png",width=sheet.width,height=sheet.height,sha256=W["sha"](png)))
 if group=="arrow":m["bulletBounds"]=bullet_bounds;m["spawn"]=[-21,-50.75,-.5,-23.45];m["hold"]=18
 b=(json.dumps(m,separators=(",",":"),ensure_ascii=False)+"\n").encode();(out/"manifest.json").write_bytes(b);print(group,W["sha"](b),len(rows),len(cells),len(png))
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for k in ["assets","jar","out"]:p.add_argument(k,type=Path)
 a=p.parse_args();assert not a.out.exists()
 for group in GROUPS:export(a.assets,a.jar,a.out/group,group)
