#!/usr/bin/env python3
"""Export original Susano'o Sasuke #602 independent layered motion, J1 and encounter assets."""
import argparse,io,json,math,runpy,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name("export-stock-walk.py")))
J=runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
T=runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
PIN="3ef0a63e67b47b1ed8bfe469c06ecd6959fab589795fc7a99a7d53d502cebb94"
OUTER=(65536,0,0,65582,-11,-454)
GROUPS={
 "motion":({1,*range(10,14),*range(35,60),*range(1403,1446)},{37:39,1415:260}),
 "air-j":(set(range(70,86)),{75:59}),
 "air-u":({*range(98,129),*range(139,159)},{100:72,103:73,140:102}),
 "j1":(set(range(179,192)),{180:105}),
 "chain":({*range(205,226),*range(237,259)},{207:105,239:119,240:73}),
 "j4":(set(range(274,301)),{276:132,277:73}),
 "j5":(set(range(316,340)),{318:146,320:167}),
 "encounter":({*range(1294,1367),*range(1378,1389),*range(1521,1544),*range(1551,1572)},{1378:39,1388:578,1523:588}),
}
NESTED={12:8,25:12,38:4,44:4,101:17,553:15,595:4}
AUDIO={
 39:(11025,8064,0,"55a1a086b0289c2dae66749411e14c1e44fe39d1ac577bbf963aa9660db5e00d","ff030c00000026"),
 72:(11025,4718,1661,"efd66b0b5a80689aeacb85c4df308166b9ad70c187e5fc3974f97935b76bc39c",None),
 102:(11025,9216,0,"4a552c907c80aa453f5a1ceee3e446eed0d1bb6708fbe96fa1a7de649a368478","ff030c000000ca"),
 59:(11025,6345,1661,"e7ab12474157699cb0067a8b3fa65d8bf5d10e8be38f39282ee20e0c48a24e81",None),
 105:(44100,8064,0,"369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826",None),
 260:(11025,9716,1661,"67d24b097435789d2017af8d7d5f742a12afbd8dec6860372cedc1b6e41f039d",None),
 578:(22050,6336,0,"d585e51aa1f54eea0a0f57414835697e29fc83d5a3c3bb2d15f404cf03f0a4fb","3f0e0e00000001"),
 588:(11025,36250,1661,"47d79f1f7d5a23bf4dad7360d7531913ee578f36eebca9bbe01b87a4f724b922",None),
 146:(11025,4536,1661,"f4c47fe43c3e2a89c33a863e2493f72b856bbc8f7b8b4504ee24faead2730790",None),
 167:(11025,8732,1661,"979b611c97c1d6bd06cf6306c3f34c380f0b86f70ffb3b74a8024fb721a15350",None),
 132:(11025,2100,1661,"d3ee7aa31d4dfd04140cbe731ee9c89903762e2414db44d9af46bc70cd07a53e",None),
 119:(11025,2044,1661,"80ebca88a5b9d369aae9a426ec63e219512ea3036ca51a1de578d56bce66eb54",None),
 73:(11025,4130,1661,"9921dc3bed9749ee0833699fd3db2bab444be494483dd4cbe69ffd78de8a123b",None),
 1:(11025,6888,1661,"ad04c7b0ff9e7d148802f06d6d088b49efbd0bc10786e5008784231505e392dd",None),
}
START_INFO={75:"01f00a0000"}
ENVELOPES={277:"080100000000914fb950",240:"080100000000914fb950",37:"080100000000e433bd32",1378:"080100000000e433bd32",1388:"0ab8240000010000000007535555"}
def export(assets,jar,out,group):
 wanted,cues=GROUPS[group];src=assets/"fighter/sasuke_xz.swf";raw=src.read_bytes()
 assert W["sha"](raw)==PIN and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 root=W["load_timeline"](raw);get=lambda k,i:W["definition"](root,k,i)
 assert W["frame_states"](root,2)[1][1]=={1:(602,OUTER,"mc")} and sum(k==1 for k,_ in root)==2
 assert W["frame_states"](W["tags"](get(39,5),4),1)[0][1]=={1:(4,W["IDENTITY"],None)}
 assert W["rect"](get(32,4),2)[0]==(0,1319,0,810)
 ts=[];actual={};f=1
 for k,b in W["tags"](get(39,602),4):
  if k==70:
   # Single filtered special-move placement outside all admitted frames.
   assert f==480 and b.hex()=="16011900d3001751e0e0df01010100000c000000000018"
   k,b=26,b[:1]+b[2:12]
  if k==15 and f in wanted:
   assert b[2:]==bytes.fromhex(ENVELOPES.get(f,START_INFO.get(f,"00")));actual[f]=W["u16"](b)
  ts.append((k,b));f+=k==1
 assert actual==cues
 states=J["tracked_frames"](ts,wanted);rows={};leaves=set();children={}
 for f,(label,layers) in states.items():
  paint=[];marks={}
  for depth,(sid,m,name,col) in sorted(layers.items()):
   assert m[1:3]==(0,0) or group=="air-u" and name=="tzatm"
   if name:
    if name=="huo":
     assert group=="j5" and 320<=f<=327 and sid==166 and m==(65536,0,0,65536,327,-672);continue
    assert name in ["AImain","bdmn","k1atm","k2atm","k3atm","k4atm","tkatm","tzatm"];assert sid==(6 if name=="AImain" else 5)
    marks[name]=m;continue
   gain,add=col;black=group=="air-u" and sid==101
   assert gain[:3]==((0,0,0) if black else (256,256,256)) and add==(0,0,0,0) and 0<gain[3]<=256
   if sid in NESTED:
    clip=get(39,sid);n=NESTED[sid];assert W["u16"](clip,2)==n
    if sid not in children:
     bank=[]
     for frame,(lab,slot) in J["tracked_frames"](W["tags"](clip,4),set(range(1,n+1))).items():
      if sid==101 and frame==17:
       assert lab=="stop" and not slot;bank.append(None);continue
      assert lab is None and list(slot)==[1]
      leaf,mat,nam,co=slot[1];assert nam is None and co==J["COLOR_IDENTITY"] and mat[:4]==W["IDENTITY"][:4]
      bank.append([leaf,mat[4]/20,mat[5]/20]);leaves.add(leaf)
     children[sid]=bank
   else:leaves.add(sid)
   paint.append([depth,sid,m[0]/65536,m[3]/65536,m[4]/20,m[5]/20,gain[3]/256]+(["black"] if black else []))
  assert paint and len(paint)<=(4 if group=="air-u" else 3)
  rows[f]={"paint":paint,"body":marks.get("bdmn"),"hit":marks.get("k1atm") or marks.get("k2atm") or marks.get("k3atm") or marks.get("k4atm") or marks.get("tkatm") or marks.get("tzatm"),**({"label":label} if label else {})}
 detached={}
 if group=="j5":
  assert all(not r["hit"] and r["body"]==(21529,0,0,89026,-216,-638) for r in rows.values())
  # #166 is removed from the actor (FighterAttacker.init), not painted twice.
  clip=get(39,166);assert W["u16"](clip,2)==19
  for f,(_,slots) in J["tracked_frames"](W["tags"](clip,4),set(range(1,20))).items():
   paint=[];hit=None
   for sid,m,name,col in slots.values():
    assert col==J["COLOR_IDENTITY"]
    if name:
     assert name=="k5atm" and sid==5 and m==(109048,0,0,179524,31,-2218);hit=m
    else:
     assert m==(0,-65536,65536,0,-140,342);leaves.add(sid);paint.append([sid,*m])
   detached[f]=dict(paint=paint,hit=hit)
  assert [f for f,r in detached.items() if r["hit"]]==[3,4,5,6] and all(not detached[f]["paint"] for f in [15,16,17,18,19])
 if group=="air-j":
  assert [f for f,r in rows.items() if r["hit"]]==[76,77]
  assert all(r["body"]==(21529,0,0,89026,-216,-638) for r in rows.values())
  assert rows[75]["paint"][1][-1]==.5 and rows[76]["paint"][1][-1]==1 and rows[82]["paint"][1][-1]==.5
 if group=="air-u":
  assert [f for f,r in rows.items() if r["hit"]]==[*range(106,129),139,140]
  assert rows[98]["label"]=="跳招" and rows[112]["label"]=="跳招loop" and rows[139]["label"]=="跳招2"
  assert all(r["body"]==(21529,0,0,89026,-216,-638) for r in rows.values())
  assert len(children)==1 and children[101][-1] is None
  assert [f for f,r in rows.items() if any(p[-1]=="black" for p in r["paint"])]==list(range(139,155))
 if group=="chain":
  assert [f for f,r in rows.items() if r["hit"]]==[209,210,241,242,243]
  assert all(r["body"]==(21529,0,0,89026,-216,-638) for r in rows.values())
 if group=="j4":
  assert [f for f,r in rows.items() if r["hit"]]==[278,279,280]
  assert all(r["body"]==(21529,0,0,89026,-216,-638) for r in rows.values())
 if group=="j1":
  assert [f for f,r in rows.items() if r["hit"]]==[181,182]
  assert all(r["body"]==(21529,0,0,89026,-216,-638) for r in rows.values())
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
  ch=ET.fromstring(config).find("./fighter[@id='sasuke_xz']")
  assert ch.find("file").attrib=={"url":"assets/fighter/sasuke_xz.swf","startFrame":"1"} and ch.find("bgm").attrib=={"url":"assets/bgm/sasuke.mp3","rate":"100"}
  for role,key in [("small","url"),("big","big_url"),("bar","bar_url"),("win","win_url")]:
   original=ch.find("face").get(key);p=assets.parent/original;b=p.read_bytes();name=p.name.replace("_","-");im=Image.open(io.BytesIO(b)).convert("RGBA");(out/name).write_bytes(b)
   faces[role]=dict(path=name,source=original,width=im.width,height=im.height,sha256=W["sha"](b))
 audio={}
 if group=="encounter":
  assert sum(k==76 and b'\x01\x00snd_hurt1\x00' in b for k,b in root)==1;cues={**cues,"voice":1}
 for frame,i in cues.items():
  hz,n,seek,digest,trailer=AUDIO[i];d=get(14,i);assert d[2]>>4==2 and not d[2]&1 and struct.unpack_from("<Ih",d,3)==(n,seek) and W["sha"](d[9:])==digest
  if group=="j4" and i==73:continue # F277 tag equals F240, no duplicate PCM.
  if group=="chain" and i==105:continue # Exact same original StartSound as F180; signed J1 PCM shared.
  mp3=d[9:]
  if trailer:
   stamp=bytes.fromhex(trailer);assert mp3.endswith(stamp);mp3=mp3[:-len(stamp)]
  b=subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=mp3,capture_output=True,check=True).stdout
  pcm=b[seek*2:(seek+n)*2];assert len(pcm)==n*2
  file=f"sound-{i}.wav";path=out/file
  with wave.open(str(path),"wb") as wav:wav.setparams((1,2,hz,0,"NONE","not compressed"));wav.writeframes(pcm)
  row=dict(path=file,id=i,hz=hz,count=n,sha256=W["sha"](path.read_bytes()),source=digest)
  if frame in START_INFO:
   tag=bytes.fromhex(START_INFO[frame]);assert tag[0]==1;row["in44"]=struct.unpack_from("<I",tag,1)[0]
  if frame in ENVELOPES:
   tag=bytes.fromhex(ENVELOPES[frame]);row["envelope"]=list(struct.unpack("<HH",tag[-4:]))
   if tag[0]&2:row["out44"]=struct.unpack_from("<I",tag,1)[0]
  audio[frame]=row
 if group=="j4":
  # #642 outer F2 declares two equally selectable ordinary hurt sounds; not Naruto/KO voices.
  ichigo=(assets/"fighter/ichigo.swf").read_bytes()
  assert W["sha"](ichigo)=="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"
  ir=W["load_timeline"](ichigo)
  for i,count,digest in [(2,11635,"fadcb35612bb6b0df5c29029c4645d80c0cc2a5576666bccb124abee512b594c"),(3,15868,"e18db7f254b3e40b71085a38a7310864f133206a7c8703b75e3a2ff020696793")]:
   d=W["definition"](ir,14,i)
   assert d[2]==42 and struct.unpack_from("<Ih",d,3)==(count,1633) and W["sha"](d[9:])==digest
   b=subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=d[9:],capture_output=True,check=True).stdout
   pcm=b[1633*2:(1633+count)*2];assert len(pcm)==count*2
   path=out/("ichigo-voice-%d.wav"%i)
   with wave.open(str(path),"wb") as wav:wav.setparams((1,2,22050,0,"NONE","not compressed"));wav.writeframes(pcm)
   audio[i]=dict(path=path.name,id=i,hz=22050,count=count,sha256=W["sha"](path.read_bytes()),source=digest)
 m=dict(schema="sasuke_xz-"+group+"/v1",source=PIN,actor=602,outer=OUTER,rows=rows,children=children,cells=cells,faces=faces,audio=audio,**({"detached":detached,"birth":[320,166,327,-672],"removeAt":18} if group=="j5" else {}),**({"sharedSounds":{207:105}} if group=="chain" else {"sharedSounds":{277:73}} if group=="j4" else {}),atlas=dict(path="actor.png",width=sheet.width,height=sheet.height,sha256=W["sha"](png)))
 b=(json.dumps(m,separators=(",",":"),ensure_ascii=False)+"\n").encode();(out/"manifest.json").write_bytes(b);print(group,W["sha"](b),len(rows),len(cells),len(png))
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for k in ["assets","jar","out"]:p.add_argument(k,type=Path)
 a=p.parse_args();assert not a.out.exists()
 for group in GROUPS:export(a.assets,a.jar,a.out/group,group)
