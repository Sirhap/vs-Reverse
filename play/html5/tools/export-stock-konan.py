#!/usr/bin/env python3
"""Export original Konan #561 (outer F2) independent layered motion, J1 and encounter assets."""
import zlib
import argparse,io,json,math,runpy,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name("export-stock-walk.py")))
J=runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
T=runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
PIN="93c7551e3250e96333417a4916ab6c5fcbe635cc75af118e19ce429c7c7dc468"
OUTER=(47078,0,0,47078,-8,-312)
GROUPS={
 "bisha":(set(range(599,650)),{617:197,619:357}),
 "up-bisha":(set(range(665,744)),{682:163,684:96}),
 "throws":({*range(556,570),*range(575,591)},{}),
 "motion":({1,*range(10,23),*range(53,78),*range(1037,1082)},{1041:46,1060:529}),
 "air-j":(set(range(90,110)),{}),
 "air-u":(set(range(122,151)),{124:89,127:96}),
 "j1":(set(range(161,178)),{163:113}),
 "j2":(set(range(187,210)),{191:113}),
 "j3":(set(range(225,256)),{227:89,231:138}),
 "down-j":(set(range(269,285)),{270:89,272:138}),
 "down-follow":(set(range(291,305)),{293:113}),
 "up-j":(set(range(329,373)),{331:163,333:166}),
 "ground-u":(set(range(390,428)),{392:197,398:138}),
 "down-u":(set(range(442,474)),{444:89,450:283}),
 "up-u":(set(range(497,548)),{500:89}),
 "dash":(set(range(26,40)),{27:46}),
 "encounter":({*range(928,999),*range(1012,1019),*range(1117,1187),*range(1194,1219)},{1012:526,1120:536}),
}
NESTED={15:12}
AUDIO={
 357:(22050,30288,1669,"345933ce8b7f6ff938ddff95a33c3c7dbf5b128b158e0c737dcd2328d9565fde",None),
 293:(22050,31936,1633,"0cdafce2dd69e1584d164d309264072100ede2732132a252e06bb799d2b785c5",None),
 283:(22050,21946,1633,"277ef6d164ee3315c53180b4e90201b710dcb505173d4413cb6aeea06590458c",None),
 197:(22050,10939,1669,"d29b14aaf922d9fa64379b7b7ee33e0ab53802d691c3be37909b358a2f617010",None),
 163:(22050,7472,1669,"5697ad6a8d39d6e484e99882dc3c5dcc1f1c4d6d82364f7e308c9da70dc97891",None),
 166:(22050,27264,1633,"2cc729ac7285ff7a7b4327a593e529cc1cc3ee64c27462c1e1b3990e4d6ca5ac",None),
 96:(22050,29144,1633,"e8dffd4ac58990d8389e128b22fcaaea27caf699cdf861e86494edf839c04cb4",None),
 89:(22050,7267,1669,"65304ccf219c0549b79da1b18abaf22fb0680e93dd50e589d10a8d333fe1af25",None),
 138:(22050,8261,1633,"aa640383ff8f8cbe1cf42541a72e6825ffbd731531d7a307f536c7807b7a3302",None),
 1:(22050,13717,1669,"0c3aa40034db0805127204d72576e0a1baf04656eb9680c9701be3eec933979a",None),
 113:(22050,5088,1633,"1c0b563df93789997aebb9984a38745bb958d10bb6e37b57c543378e7061526f",None),
 526:(11025,8064,0,"55a1a086b0289c2dae66749411e14c1e44fe39d1ac577bbf963aa9660db5e00d","ff030c00000026"),
 46:(22050,17897,1669,"2aed7dc33019e0e6ce1c6a330788d1afaedcfffccc99362705600e0b69940806",None),
 529:(22050,20553,1669,"6ee432d858bbfe081eea4303580aa3f47e22ac0fd5239838b1047c6ea7a145c6",None),
 536:(22050,51260,1669,"2e1cbaa1c5124fd435c06e5c21500230a0302ed31406574fc5a499b24607775e",None),
}
ENVELOPES={1012:"080100000000e433bd32"}
OUT_POINTS={450:43258}

def export_down_u_child(root,src,jar,out):
 get=lambda k,i:W["definition"](root,k,i)
 clip=get(39,282);assert W["u16"](clip,2)==31
 marker=get(39,271);assert W["frame_states"](W["tags"](marker,4),1)[0][1]=={1:(270,W["IDENTITY"],None)}
 bounds=W["rect"](get(32,270),2)[0];assert bounds==(0,1319,0,810)
 tags=list(W["tags"](clip,4));assert all(k in (0,1,26,28,45) for k,_ in tags)
 states=J["tracked_frames"](tags,set(range(1,32)));rows={};variants={};leaves=set()
 for f,(label,slots) in states.items():
  assert label is None;paint=[];hit=None
  for depth,(sid,m,name,color) in sorted(slots.items()):
   assert m[1:3]==(0,0)
   if name:
    assert depth==3 and sid==271 and name=="zh2atm" and color==J["COLOR_IDENTITY"]
    hit=m;continue
   gain,add=color;assert gain[0]==gain[1]==gain[2] and add[0]==add[1]==add[2] and add[3]==0 and 0<=gain[3]<=256
   key=variants.setdefault((sid,gain[0],add[0]),len(variants)+1);leaves.add(sid)
   paint.append([depth,key,m[0]/65536,m[3]/65536,m[4]/20,m[5]/20,gain[3]/256])
  rows[f]={"paint":paint,"hit":hit}
 assert [f for f,r in rows.items() if r["hit"]]==[3,4] and rows[3]["hit"]==rows[4]["hit"]==(84884,0,0,134794,-909,-650)
 assert leaves=={261,263,265,267,269,273,275,277,279,281} and len(variants)==18
 assert rows[29]["paint"][0][-1]==0 and rows[30]["paint"]==rows[31]["paint"]==[]
 assert [(a,b) for i,a,b in variants if i==275]==[(0,255),(32,223),(64,191),(96,159),(128,128),(160,96),(192,64),(224,32),(256,0)]
 clips={}
 with TemporaryDirectory() as tmp:
  t=Path(tmp);ids=",".join(map(str,sorted(leaves)))
  for fmt in ["png","svg"]:T["ffdec"](jar,src,t/fmt,None,ids,"shape",fmt)
  for sid in sorted(leaves):
   l,r,top,bot=W["rect"](get(2,sid),2)[0]
   assert T["translated_origin"](next((t/"svg").rglob(f"{sid}.svg")))==(-l/20,-top/20)
   im=Image.open(next((t/"png").rglob(f"{sid}.png"))).convert("RGBA");assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
   for (i,gain,add),key in variants.items():
    if i!=sid:continue
    rgba=bytearray(im.tobytes())
    for pos in range(0,len(rgba),4):
     if rgba[pos+3]:
      for ch in range(3):rgba[pos+ch]=min(255,max(0,rgba[pos+ch]*gain//256+add))
    clips[key]=(*im.size,bytes(rgba),None,(l,top))
 png,w,h,rects=W["build_atlas"](dict(sorted(clips.items())));(out/"attacker.png").write_bytes(png)
 cells={i:[*rects[i],xy[0]/20,xy[1]/20,W["sha"](rgba)] for i,(_,_,rgba,_,xy) in clips.items()}
 return dict(symbol=282,spawnFrame=450,rootPlacement=(65536,0,0,65536,1913,-529),yOffset=(-529+OUTER[5])/20,removeFrame=30,rows=rows,markerBounds=bounds,variants={k:v for v,k in variants.items()},cells=cells,atlas=dict(path="attacker.png",width=w,height=h,sha256=W["sha"](png)))
def export_up_u_child(root,src,jar,out):
 get=lambda k,i:W["definition"](root,k,i)
 clip=get(39,342);assert W["u16"](clip,2)==46
 assert W["frame_states"](W["tags"](get(39,290),4),1)[0][1]=={1:(289,W["IDENTITY"],None)}
 marker=get(39,271);assert W["frame_states"](W["tags"](marker,4),1)[0][1]=={1:(270,W["IDENTITY"],None)}
 bounds=W["rect"](get(32,270),2)[0];assert bounds==(0,1319,0,810)
 tags=list(W["tags"](clip,4));assert all(k in (0,1,15,26,28,45) for k,_ in tags)
 f=1;cues={}
 for k,b in tags:
  if k==15:assert b.hex()=="250100";cues[f]=W["u16"](b)
  f+=k==1
 assert cues=={20:293}
 rows={};leaves=set()
 for f,(label,slots) in J["tracked_frames"](tags,set(range(1,47))).items():
  assert label is None;paint=[];hit=None;hitId=None
  for depth,(sid,m,name,color) in sorted(slots.items()):
   assert m[1:3]==(0,0)
   if name:
    assert sid==271 and (name,depth) in [("zh31atm",3),("zh3atm",2)] and color==J["COLOR_IDENTITY"]
    hit=m;hitId=name[:-3];continue
   gain,add=color;assert gain[:3]==(256,256,256) and 0<=gain[3]<=256 and add==(0,0,0,0)
   if sid==290:sid=289
   leaves.add(sid)
   paint.append([depth,sid,m[0]/65536,m[3]/65536,m[4]/20,m[5]/20,gain[3]/256])
  rows[f]={"paint":paint,"hit":hit,"hitId":hitId}
 assert [f for f,r in rows.items() if r["hitId"]=="zh31"]==[11,12,13]
 assert all(rows[f]["hit"]==(45279,0,0,112139,-492,-709) for f in (11,12,13))
 assert [f for f,r in rows.items() if r["hitId"]=="zh3"]==[20,21,22]
 assert all(rows[f]["hit"]==(62087,0,0,112139,-591,-709) for f in (20,21,22))
 assert leaves=={289,292,*range(295,342,2)} and rows[45]["paint"]==rows[46]["paint"]==[]
 clips={}
 with TemporaryDirectory() as tmp:
  t=Path(tmp);ids=",".join(map(str,sorted(leaves)))
  for fmt in ["png","svg"]:T["ffdec"](jar,src,t/fmt,None,ids,"shape",fmt)
  for sid in sorted(leaves):
   l,r,top,bot=W["rect"](get(2,sid),2)[0]
   assert T["translated_origin"](next((t/"svg").rglob(f"{sid}.svg")))==(-l/20,-top/20)
   im=Image.open(next((t/"png").rglob(f"{sid}.png"))).convert("RGBA");assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
   clips[sid]=(*im.size,im.tobytes(),None,(l,top))
 png,w,h,rects=W["build_atlas"](clips);(out/"attacker.png").write_bytes(png)
 cells={i:[*rects[i],xy[0]/20,xy[1]/20,W["sha"](rgba)] for i,(_,_,rgba,_,xy) in clips.items()}
 return dict(symbol=342,spawnFrame=501,rootPlacement=(107568,0,0,107568,2665,-304),yOffset=-20,removeFrame=45,rows=rows,markerBounds=bounds,cells=cells,atlas=dict(path="attacker.png",width=w,height=h,sha256=W["sha"](png)))

def export_up_bisha_child(root,src,jar,out):
 get=lambda k,i:W["definition"](root,k,i)
 clip=get(39,397);assert W["u16"](clip,2)==43
 marker=get(39,271);assert W["frame_states"](W["tags"](marker,4),1)[0][1]=={1:(270,W["IDENTITY"],None)}
 bounds=W["rect"](get(32,270),2)[0];assert bounds==(0,1319,0,810)
 static=get(39,396);assert W["u16"](static,2)==1 and W["frame_states"](W["tags"](static,4),1)[0][1]=={1:(393,W["IDENTITY"],None)}
 tags=list(W["tags"](clip,4));assert all(k in (0,1,15,26,28,45) for k,_ in tags)
 f=1;cues={}
 for k,b in tags:
  if k==15:assert b.hex()=="1b0100";cues[f]=W["u16"](b)
  f+=k==1
 assert cues=={20:283}
 rows={};leaves=set()
 for f,(label,slots) in J["tracked_frames"](tags,set(range(1,44))).items():
  assert label is None;paint=[];hit=None;hitId=None
  for depth,(sid,m,name,color) in sorted(slots.items()):
   if name:
    assert sid==271 and (name,depth) in [("sbsatm",2),("sbs1atm",7)] and color==J["COLOR_IDENTITY"] and hit is None
    hit=m;hitId=name[:-3];continue
   gain,add=color;assert gain[:3]==(256,256,256) and 0<=gain[3]<=256 and add==(0,0,0,0)
   if sid==396:sid=393
   leaves.add(sid)
   # Keep all four original affine coefficients, including rotated papers.
   paint.append([depth,sid,*[v/65536 for v in m[:4]],m[4]/20,m[5]/20,gain[3]/256])
  rows[f]={"paint":paint,"hit":hit,"hitId":hitId}
 assert [f for f,r in rows.items() if r["hitId"]=="sbs"]==list(range(3,12))
 assert all(rows[f]["hit"]==(199984,0,0,245151,-1545,-1582) for f in range(3,12))
 assert [f for f,r in rows.items() if r["hitId"]=="sbs1"]==[22,23,24]
 assert all(rows[f]["hit"]==(116052,0,0,142263,-1166,-946) for f in (22,23,24))
 assert leaves=={383,385,387,389,391,393,395} and rows[41]["paint"]==rows[42]["paint"]==rows[43]["paint"]==[]
 assert len(rows[12]["paint"])==5 and any(r[3] and r[4] for r in rows[12]["paint"])
 clips={}
 with TemporaryDirectory() as tmp:
  t=Path(tmp);ids=",".join(map(str,sorted(leaves)))
  for fmt in ["png","svg"]:T["ffdec"](jar,src,t/fmt,None,ids,"shape",fmt)
  for sid in sorted(leaves):
   l,r,top,bot=W["rect"](get(2,sid),2)[0]
   assert T["translated_origin"](next((t/"svg").rglob(f"{sid}.svg")))==(-l/20,-top/20)
   im=Image.open(next((t/"png").rglob(f"{sid}.png"))).convert("RGBA");assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
   clips[sid]=(*im.size,im.tobytes(),None,(l,top))
 png,w,h,rects=W["build_atlas"](clips);(out/"attacker.png").write_bytes(png)
 cells={i:[*rects[i],xy[0]/20,xy[1]/20,W["sha"](rgba)] for i,(_,_,rgba,_,xy) in clips.items()}
 return dict(symbol=397,spawnFrame=684,rootPlacement=(82183,0,0,82183,1354,-1710),yOffset=0,followTarget=True,removeFrame=42,rows=rows,markerBounds=bounds,cells=cells,atlas=dict(path="attacker.png",width=w,height=h,sha256=W["sha"](png)))

def export(assets,jar,out,group):
 wanted,cues=GROUPS[group];src=assets/"fighter/konan.swf";raw=src.read_bytes()
 assert W["sha"](raw)==PIN and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 root=W["load_timeline"](raw);get=lambda k,i:W["definition"](root,k,i)
 outer=W["frame_states"](root,2)
 assert outer[1][1]=={1:(561,OUTER,"mc")} and sum(k==1 for k,_ in root)==2
 assert W["frame_states"](W["tags"](get(39,5),4),1)[0][1]=={1:(4,W["IDENTITY"],None)}
 assert W["rect"](get(32,4),2)[0]==(0,1319,0,810)
 # Other special moves have genuine clip masks/blends/filters. We retain
 # their timeline placement identity solely to walk toward the requested
 # frames, but reject if any such depth survives into our admitted ranges.
 ts=[];actual={};f=1;special=set()
 for k,b in W["tags"](get(39,561),4):
  if k==70:
   assert f==888 and f not in wanted and b.hex()=="16021800d501c56a0ab505c56a0b4afb684e646e770304"
   flags=b[0];off=4
   if flags&2:off+=2
   if flags&4:_,off=W["matrix"](b,off)
   if flags&8:_,off=J["color_transform"](b,off)
   if flags&16:off+=2
   if flags&32:off=b.index(0,off)+1
   special.add(W["u16"](b,2));k,b=26,b[:1]+b[2:off]
  elif k==26 and not b[0]&1:special.discard(W["u16"](b,1))
  elif k==28:special.discard(W["u16"](b))
  if k in (15,89) and f in wanted:
   assert k==15 and b[2:]==(b"\x02"+struct.pack("<I",OUT_POINTS[f]) if f in OUT_POINTS else bytes.fromhex(ENVELOPES.get(f,"00")));actual[f]=W["u16"](b)
  if k==1 and f in wanted:assert not special,(f,special)
  ts.append((k,b));f+=k==1
 assert actual==cues
 states=J["tracked_frames"](ts,wanted);rows={};leaves=set();children={};rgbAdds={}
 for f,(label,layers) in states.items():
  paint=[];marks={}
  for depth,(sid,m,name,col) in sorted(layers.items()):
   assert m[1:3]==(0,0)
   if name:
    if group=="throws" and name in ("sh1atm","sh12atm","sh2atm","sh22atm"):
     expected={557:"sh1atm",558:"sh1atm",562:"sh12atm",563:"sh12atm",576:"sh2atm",577:"sh2atm",582:"sh22atm",583:"sh22atm"}
     assert name==expected[f] and sid==5 and col==J["COLOR_IDENTITY"] and "throwHit" not in marks
     marks["throwHit"]=m;continue
    if group=="up-bisha" and name=="sbsmc":
     assert 684<=f<=687 and depth==24 and sid==397 and m==(82183,0,0,82183,1354,-1710) and col==J["COLOR_IDENTITY"];continue
    if group=="up-u" and name=="aabb":
     assert 501<=f<=503 and depth==24 and sid==342 and m==(107568,0,0,107568,2665,-304) and col==J["COLOR_IDENTITY"];continue
    if group=="down-u" and name=="zh2mc":
     assert 450<=f<=452 and depth==24 and sid==282 and m==(65536,0,0,65536,1913,-529) and col==J["COLOR_IDENTITY"];continue
    if group=="air-j" and name in ("tk1atm","tkatm"):
     assert depth==24 and sid==5 and col==J["COLOR_IDENTITY"];marks[name]=m;continue
    if group=="air-u" and name in ("tzatm","tz2atm","tz3atm","tz4atm"):
     assert depth=={"tzatm":28,"tz2atm":30,"tz3atm":32,"tz4atm":34}[name] and sid==5 and col==J["COLOR_IDENTITY"];marks[name]=m;continue
    assert name in ["AImain","bdmn",({"bisha":"bsatm","j2":"k2atm","j3":"k3atm","down-j":"kj1atm","down-follow":"kj12atm","up-j":"kj2atm","ground-u":"zh1atm"}.get(group,"k1atm"))] and sid==(6 if name=="AImain" else 5)
    marks[name]=m;continue
   gain,add=col;assert gain[:3]==(256,256,256) and 0<=gain[3]<=256
   if group=="up-j" and sid in {165,168,170,172,174,176,178,180,182,184,186,188,190,192} or group=="ground-u" and sid in range(203,252,2):
    assert depth==24 and add==(0,255,255,0) and sid not in NESTED and gain[3]==256
    rgbAdds[sid]=add[:3]
   else:assert add==(0,0,0,0)
   if sid in NESTED:
    clip=get(39,sid);n=NESTED[sid];assert W["u16"](clip,2)==n
    if sid not in children:
     bank=[]
     for frame,(lab,slot) in J["tracked_frames"](W["tags"](clip,4),set(range(1,n+1))).items():
      assert lab is None and list(slot)==[1]
      layers=[]
      for child_depth,(leaf,mat,nam,co) in sorted(slot.items()):
       assert nam is None and co==J["COLOR_IDENTITY"] and mat==W["IDENTITY"]
       layers.append([child_depth,leaf]);leaves.add(leaf)
      bank.append(layers)
     children[sid]=bank
   else:leaves.add(sid)
   paint.append([depth,sid,m[0]/65536,m[3]/65536,m[4]/20,m[5]/20,gain[3]/256])
  assert len(paint)<=(5 if group=="air-u" else 4 if group=="j3" else 2) and (paint or group=="encounter" and f in [1217,1218] or group=="dash" and 30<=f<=34)
  rows[f]={"paint":paint,"body":marks.get("bdmn"),"hit":marks.get({"bisha":"bsatm","throws":"throwHit","j2":"k2atm","j3":"k3atm","down-j":"kj1atm","down-follow":"kj12atm","up-j":"kj2atm","ground-u":"zh1atm"}.get(group,"k1atm")),**({"label":label} if label else {})}
 if group=="up-bisha":
  assert rows[665]["label"]=="上必杀" and leaves=={377,379,381}
  assert [f for f,r in rows.items() if not r["body"]]==list(range(667,682)) and not any(r["hit"] for r in rows.values())
 if group=="bisha":
  assert rows[599]["label"]=="必杀"
  assert [f for f,r in rows.items() if r["hit"]]==list(range(616,636))
  assert [f for f,r in rows.items() if not r["body"]]==list(range(600,616))
  assert rows[616]["hit"]==(80824,0,0,307800,426,-3446)
  assert rows[635]["hit"]==(115790,0,0,339792,6260,-3843)
 if group=="throws":
  assert rows[556]["label"]=="摔1" and rows[575]["label"]=="摔2"
  assert [f for f,r in rows.items() if r["hit"]]==[557,558,562,563,576,577,582,583]
  assert all(r["body"] for r in rows.values())
  for f in (557,558,576,577):assert rows[f]["hit"]==(61734,0,0,106859,162,-1312)
  for f in (562,563):assert rows[f]["hit"]==(137378,0,0,106859,172,-1312)
  for f in (582,583):assert rows[f]["hit"]==(72712,0,0,181040,-212,-2008)
 if group=="air-u":
  for f,(label,layers) in states.items():
   rows[f]["hits"]=[(n[:-3],m) for _,(sid,m,n,col) in sorted(layers.items()) if n in ("tzatm","tz2atm","tz3atm","tz4atm")]
  assert rows[122]["label"]=="跳招" and all(r["body"]==(28581,0,0,121791,-331,-1043) for r in rows.values())
  assert [f for f,r in rows.items() if r["hits"]]==list(range(126,138))
  assert rows[126]["hits"]==rows[127]["hits"]==[("tz4",(97132,0,0,125660,-639,-897))]
  assert rows[128]["hits"]==rows[129]["hits"]==[("tz4",(132700,0,0,186939,-921,-1329))]
  assert all([i for i,m in rows[f]["hits"]]==["tz","tz2","tz3","tz4"] for f in range(130,138))
  assert all(rows[f]["hits"]==rows[f+1]["hits"] for f in (130,132,134,136))
  assert all(len(rows[f]["paint"])==5 for f in range(126,137)) and leaves=={86,88,91,93,95,98,100,102,104,106,108}
 if group=="air-j":
  for f,(label,layers) in states.items():
   hits=[(n,m) for _,(sid,m,n,col) in layers.items() if n in ("tk1atm","tkatm")]
   assert len(hits)<=1
   if hits:rows[f].update(hitId=hits[0][0][:-3],hit=hits[0][1])
  assert rows[90]["label"]=="跳砍" and [f for f,r in rows.items() if r["hit"]]==[91,92,97,98,99]
  assert all(rows[f]["hit"]==(59742,0,0,21295,4,-720) and rows[f]["hitId"]=="tk1" for f in (91,92))
  assert all(rows[f]["hit"]==(104272,0,0,176404,12,-1676) and rows[f]["hitId"]=="tk" for f in (97,98,99))
  assert all(r["body"]==(28581,0,0,121791,-331,-1043) and len(r["paint"])==1 for r in rows.values())
  assert leaves=={64,66,68,70,72,74,76,78,80,82} and not cues
 if group=="up-u":
  assert rows[497]["label"]=="招3" and all(r["hit"] is None and len(r["paint"])==1 for r in rows.values()) and leaves=={285,287,344,346,348,350}
 if group=="down-u":
  assert rows[442]["label"]=="招2" and all(r["hit"] is None and len(r["paint"])==1 for r in rows.values()) and leaves=={253,255,257,259}
 if group=="ground-u":
  assert rows[390]["label"]=="招1" and [f for f,r in rows.items() if r["hit"]]==list(range(398,415))
  assert rows[398]["hit"]==(73838,0,0,203902,-282,-2057) and rows[414]["hit"]==(73838,0,0,203902,6738,-4007)
  assert len(rgbAdds)==25 and all(len(r["paint"])==2 for f,r in rows.items() if 398<=f<=425)
 if group=="up-j":
  assert rows[329]["label"]=="砍技2" and [f for f,r in rows.items() if r["hit"]]==list(range(335,355))
  assert rows[335]["hit"]==(73838,0,0,203902,-282,-2057) and rows[349]["hit"]==(132651,0,0,293768,618,-3167)
 if group=="down-follow":
  assert rows[291]["label"]=="砍技12" and [f for f,r in rows.items() if r["hit"]]==[291,292,293,294,295]
  assert all(rows[f]["hit"]==(64873,0,0,164176,-200,-2039) for f in [291,292,293,294,295])
 if group=="down-j":
  assert rows[269]["label"]=="砍技1" and [f for f,r in rows.items() if r["hit"]]==[273,274,275]
  assert all(rows[f]["hit"]==(107527,0,0,164176,-195,-1625) for f in [273,274,275])
 if group=="j3":
  assert rows[225]["label"]=="砍3" and [f for f,r in rows.items() if r["hit"]]==[233,234,235]
  assert all(rows[f]["hit"]==(98023,0,0,81334,887,-783) for f in [233,234,235])
  assert len(rows[231]["paint"])==4 and len({tuple(layer[2:6]) for layer in rows[231]["paint"][1:]})==3
 if group=="j2":
  assert rows[187]["label"]=="砍2" and [f for f,r in rows.items() if r["hit"]]==[192,193,194]
  assert all(rows[f]["hit"]==(99794,0,0,22811,736,-802) for f in [192,193,194])
 if group=="j1":
  assert [f for f,r in rows.items() if r["hit"]]==[163,164,165]
  assert all(r["body"]==(28581,0,0,121791,-331,-1043) for r in rows.values())
  assert rows[165]["paint"][0][:2]==[23,116] and rows[165]["paint"][1][:2]==[24,117]
 if group=="dash":
  assert rows[26]["label"]=="瞬步"
  assert [f for f,r in rows.items() if r["body"]]==[26]
  assert rows[26]["body"]==(28581,0,0,121791,-331,-1043)
  assert [r["paint"][0][1] if r["paint"] else None for r in rows.values()]==[43,45,48,50,None,None,None,None,None,52,50,54,45,56]
 if group=="motion":
  assert rows[1]["paint"][0][:2]==[23,15] and rows[10]["paint"][1][:2]==[24,19]
  assert rows[1056]["paint"][0][:2]==[23,15] and rows[1081]["paint"][0][:2]==[23,15]
 if group=="encounter":
  assert rows[928]["body"]==rows[946]["body"]==(28581,0,0,121791,-331,-1043)
  assert rows[959]["body"] is None and rows[1117]["label"]=="胜利"
  assert [rows[f]["paint"][1][-1] for f in range(1167,1173)]==[n/256 for n in (213,171,128,85,43,0)]
  assert rows[1194]["paint"][0][2]==-1 and rows[1217]["paint"]==rows[1218]["paint"]==[]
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
   if i in rgbAdds:
    # Source PlaceObject color adds green and blue by 255, leaving
    # straight red and alpha intact. Bake the exact saturated channels.
    red,green,blue,alpha=im.split()
    im=Image.merge("RGBA",(red,green.point(lambda _:255),blue.point(lambda _:255),alpha))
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
 if group=="bisha":
  assert sum(k==76 and b"\x03\x00bsface1\0" in b for k,b in root)==1
  data=get(36,3);assert data[2]==5 and struct.unpack_from("<HH",data,3)==(169,120)
  argb=zlib.decompress(data[7:]);assert len(argb)==169*120*4
  with TemporaryDirectory() as tmp:
   td=Path(tmp);T["ffdec"](jar,src,td,None,"3","image","png")
   face=next(x for x in td.rglob("*.png") if x.stem=="3" or x.stem.startswith("3_"))
   png_face=face.read_bytes();rgba=Image.open(face).convert("RGBA").tobytes()
   assert rgba[3::4]==argb[0::4] and all(rgba[i:i+3]==argb[i+1:i+4] for i in range(0,len(argb),4) if argb[i]==255)
   (out/"bsface1.png").write_bytes(png_face)
   faces["bisha"]=dict(path="bsface1.png",id=3,width=169,height=120,sha256=W["sha"](png_face))
 if group=="motion":
  config=(assets/"config/fighter.xml").read_bytes();assert W["sha"](config)=="b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624"
  ch=ET.fromstring(config).find("./fighter[@id='konan']")
  assert ch.find("file").attrib=={"url":"assets/fighter/konan.swf","startFrame":"1"} and ch.find("bgm").attrib=={"url":"assets/bgm/naruto.mp3","rate":"70"}
  for role,key in [("small","url"),("big","big_url"),("bar","bar_url"),("win","win_url")]:
   original=ch.find("face").get(key);p=assets.parent/original;b=p.read_bytes();name=p.name.replace("_","-");im=Image.open(io.BytesIO(b)).convert("RGBA");(out/name).write_bytes(b)
   faces[role]=dict(path=name,source=original,width=im.width,height=im.height,sha256=W["sha"](b))
 audio={}
 if group=="up-u":cues={**cues,"child20":293}
 if group=="up-bisha":cues={**cues,"child20":283}
 if group=="encounter":
  assert sum(k==76 and b"\x01\x00snd_hurt1\x00" in b for k,b in root)==1
  cues={**cues,"voice":1}
 for frame,i in cues.items():
  hz,n,seek,digest,trailer=AUDIO[i];d=get(14,i);assert d[2]>>4==2 and not d[2]&1 and struct.unpack_from("<Ih",d,3)==(n,seek) and W["sha"](d[9:])==digest
  mp3=d[9:]
  if trailer:
   stamp=bytes.fromhex(trailer);assert mp3.endswith(stamp);mp3=mp3[:-len(stamp)]
  b=subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=mp3,capture_output=True,check=True).stdout
  pcm=b[seek*2:(seek+n)*2];assert len(pcm)==n*2
  source_count=n
  if frame in OUT_POINTS:
   n=(OUT_POINTS[frame]*hz+44099)//44100;assert 0<n<=source_count;pcm=pcm[:n*2]
  file=f"sound-{i}.wav"
  data=io.BytesIO()
  with wave.open(data,"wb") as wav:wav.setparams((1,2,hz,0,"NONE","not compressed"));wav.writeframes(pcm)
  wav_bytes=data.getvalue()
  if group=="dash":
   # Source StartSound #46 is also the original intro F1041; keep one
   # owner of the same PCM in the motion pack.
   assert (out.parent/"motion"/file).read_bytes()==wav_bytes
   file="../stock-konan-motion/"+file
  elif group=="up-bisha" and i in (163,96):
   old="stock-konan-up-j" if i==163 else "stock-konan-air-u"
   pin="fdf1aca919b5738729c04ca0b982fd73058ea400f3291526d169425b5f41a35e" if i==163 else "0a4d3f47d7c77d073e5ed8695d8621066ace4a4d71a6e96d1ed8d39b7fe64c1f"
   assert W["sha"](wav_bytes)==pin
   file="../"+old+"/"+file
  elif group=="bisha" and i==197:
   assert W["sha"](wav_bytes)=="3a8df83169b06443a7d2c514a72558dd4ab17c954093332cebc1bb8676904cdc"
   file="../stock-konan-ground-u/"+file
  elif group in ("j2","down-follow"):
   assert (out.parent/"j1"/file).read_bytes()==wav_bytes
   file="../stock-konan-j1/"+file
  elif group=="down-j" or group=="ground-u" and frame==398 or group=="down-u" and frame==444 or group=="up-u" and frame==500 or group=="air-u" and frame==124:
   assert (out.parent/"j3"/file).read_bytes()==wav_bytes
   file="../stock-konan-j3/"+file
  else:(out/file).write_bytes(wav_bytes)
  row=dict(path=file,id=i,hz=hz,count=n,sha256=W["sha"](wav_bytes),source=digest)
  if frame in OUT_POINTS:row.update(outPoint44=OUT_POINTS[frame],sourceCount=source_count)
  if frame in ENVELOPES:
   tag=bytes.fromhex(ENVELOPES[frame]);assert tag[:6]==bytes.fromhex("080100000000")
   row["envelope"]=list(struct.unpack("<HH",tag[-4:]))
  audio[frame]=row
 m=dict(schema="konan-"+group+"/v1",source=PIN,actor=561,outer=OUTER,rows=rows,children=children,cells=cells,faces=faces,audio=audio,atlas=dict(path="actor.png",width=sheet.width,height=sheet.height,sha256=W["sha"](png)))
 if rgbAdds:m["rgbAdds"]=rgbAdds
 if group=="down-u":m["attacker"]=export_down_u_child(root,src,jar,out)
 if group=="up-u":m["attacker"]=export_up_u_child(root,src,jar,out)
 if group=="up-bisha":m["attacker"]=export_up_bisha_child(root,src,jar,out)
 b=(json.dumps(m,separators=(",",":"),ensure_ascii=False)+"\n").encode();(out/"manifest.json").write_bytes(b);print(group,W["sha"](b),len(rows),len(cells),len(png))
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for k in ["assets","jar","out"]:p.add_argument(k,type=Path)
 mode=p.add_mutually_exclusive_group()
 mode.add_argument("--throws-only",action="store_true")
 mode.add_argument("--bisha-only",action="store_true")
 mode.add_argument("--up-bisha-only",action="store_true")
 a=p.parse_args();assert not a.out.exists()
 if a.up_bisha_only:export(a.assets,a.jar,a.out,"up-bisha");raise SystemExit
 if a.bisha_only:export(a.assets,a.jar,a.out,"bisha");raise SystemExit
 if a.throws_only:export(a.assets,a.jar,a.out,"throws");raise SystemExit
 for group in GROUPS:export(a.assets,a.jar,a.out/group,group)
