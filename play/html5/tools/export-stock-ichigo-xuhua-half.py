#!/usr/bin/env python3
"""Signed Half-Hollow Ichigo, outer F4 #1855, from the provided original archive only."""
import argparse,io,json,math,runpy,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name("export-stock-walk.py")))
T=runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
J=T["_SPRITES"]
PIN="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"
OUTER=(65536,0,0,65536,20,-479)
GROUPS={"motion":{1,*range(10,18),*range(42,67),*range(1048,1101)},
        "dash":set(range(26,37)),"j1":set(range(148,161)),
        "encounter":{*range(940,1019),*range(1028,1040),*range(1120,1143),*range(1150,1171)}}
CUES={"motion":{1049:613},"dash":{},"j1":{152:73},"encounter":{1034:485,1037:495,1124:1821}}
VOICES={"voice-3":3,"voice-2":2,"voice-4":4}
VOICE_ROLES={"hurt":["voice-3"],"hurtFly":["voice-2"],"die":["voice-4"]}
NESTED={1179: 12, 1208: 4, 1743: 10, 1824: 6}
ENVELOPES={1034:"080100000000e433bd32",1037:"0ab8240000010000000007535555"}
AUDIO={
 2:(22050,11635,1633,"fadcb35612bb6b0df5c29029c4645d80c0cc2a5576666bccb124abee512b594c",None),
 3:(22050,15868,1633,"e18db7f254b3e40b71085a38a7310864f133206a7c8703b75e3a2ff020696793",None),
 4:(22050,70905,1633,"a76aed56af113dc1fea5267ca05b3f434aa731a0504ea407f23ece102c59440a",None),
 73:(44100,8064,0,"369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826",None),
 485:(11025,8064,0,"55a1a086b0289c2dae66749411e14c1e44fe39d1ac577bbf963aa9660db5e00d","ff030c00000026"),
 495:(22050,6336,0,"d585e51aa1f54eea0a0f57414835697e29fc83d5a3c3bb2d15f404cf03f0a4fb","3f0e0e00000001"),
 613:(22050,29372,1633,"4fe8e8eceabc62849bed270239ca3fc0e19af9a57d1d3545e603170409f6a01b",None),
 1821:(22050,20736,1669,"c9f672638be6bccbf5044caa482d1ce1f4f81123ea85237c8b615f1b3ad3f113",None),
}
def sound(g,key,i,path):
 d=g(14,i);hz,n,seek,pin,trailer=AUDIO[i];mp3=d[9:]
 assert d[2]>>4==2 and not d[2]&1 and (5512,11025,22050,44100)[(d[2]>>2)&3]==hz
 assert struct.unpack_from("<Ih",d,3)==(n,seek) and W["sha"](mp3)==pin
 if trailer:
  end=bytes.fromhex(trailer);assert mp3.endswith(end);mp3=mp3[:-len(end)]
 pcm=subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=mp3,capture_output=True,check=True).stdout
 pcm=pcm[seek*2:(seek+n)*2];assert len(pcm)==n*2
 with wave.open(str(path),"wb") as w:w.setparams((1,2,hz,0,"NONE","not compressed"));w.writeframes(pcm)
 p=dict(path=path.name,id=i,hz=hz,count=n,sha256=W["sha"](path.read_bytes()),source=pin)
 if key in ENVELOPES:
  tag=bytes.fromhex(ENVELOPES[key]);p["envelope"]=list(struct.unpack("<HH",tag[-4:]))
  if tag[0]&2:p["out44"]=struct.unpack_from("<I",tag,1)[0]
 return p

def export(assets,jar,out):
 source=assets/"fighter/ichigo.swf";raw=source.read_bytes()
 assert W["sha"](raw)==PIN and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 cfg=(assets/"config/fighter.xml").read_bytes();assert W["sha"](cfg)=="b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624"
 fighter=ET.fromstring(cfg).find("./fighter[@id='ichigo_xuhua_half']")
 assert fighter.find("file").attrib==dict(url="assets/fighter/ichigo.swf",startFrame="3")
 assert fighter.find("bgm").attrib==dict(url="assets/bgm/ichigo.mp3",rate="100")
 root=W["load_timeline"](raw);g=lambda k,i:W["definition"](root,k,i)
 assert W["frame_states"](root,5)==[(None,{}),(None,{1:(642,(65536,0,0,65536,20,-479),"mc")}),(None,{1:(1168,(65536,0,0,65536,-10,-486),"mc")}),(None,{1:(1855,OUTER,"mc")}),(None,{1:(2310,(65536,0,0,65536,-10,-485),"mc")})]
 assert W["frame_states"](W["tags"](g(39,1169),4),1)[0][1]=={1:(15,W["IDENTITY"],None)}
 assert W["rect"](g(32,15),2)[0]==(0,1319,0,810)
 assert any(k==76 and b'\x04\0snd_die\0\x03\0snd_hurt2\0\x02\0snd_hurt1\0' in b for k,b in root)
 wanted=set.union(*GROUPS.values());cues={};tags=[];f=1;filtered=set()
 for k,b in W["tags"](g(39,1855),4):
  if k in (26,70):
   flag=b[0];dep=W["u16"](b,1 if k==26 else 2);n=3 if k==26 else 4
   if flag&2:n+=2
   if flag&4:_,n=J["matrix"](b,n)
   if flag&8:_,n=J["color_transform"](b,n)
   if flag&16:n+=2
   if flag&32:n=b.index(0,n)+1
   if flag&2 and not flag&1:filtered.discard(dep)
   if k==70 or flag&64:
    assert (f,k,dep) in {(420,70,27),(495,70,27),(773,70,27)}
    filtered.add(dep);k,b=26,bytes([flag&~64])+b[2:n]
  elif k==28:filtered.discard(W["u16"](b))
  if k==15 and f in wanted:
   assert b[2:]==bytes.fromhex(ENVELOPES.get(f,"00"));cues[f]=W["u16"](b)
  tags.append((k,b))
  if k==1:
   assert f not in wanted or not filtered
   f+=1
 assert f==1264 and cues=={f:i for c in CUES.values() for f,i in c.items()}
 states=J["tracked_frames"](tags,wanted);rows={};children={};leaves=set()
 for f,(label,slots) in states.items():
  visual=[];marks={}
  for depth,(sym,mat,name,color) in sorted(slots.items()):
   if name:
    assert name in ("AImain","bdmn","k1atm") and sym==(1170 if name=="AImain" else 1169)
    if name!="AImain":marks[name]=mat
    continue
   assert color==J["COLOR_IDENTITY"]
   visual.append([sym,mat])
   if sym not in children:
    if sym in NESTED:
     clip=g(39,sym);count=W["u16"](clip,2);assert count==NESTED[sym]
     anim=[]
     for lab,layer in J["tracked_frames"](W["tags"](clip,4),set(range(1,count+1))).values():
      assert lab is None and set(layer)=={1}
      leaf,cm,name,co=layer[1];assert name is None and co==J["COLOR_IDENTITY"]
      anim.append([leaf,cm])
    else:anim=[[sym,W["IDENTITY"]]]
    children[sym]=anim;leaves.update(leaf for leaf,_ in anim)
  assert visual
  rows[f]=[visual,marks.get("bdmn"),marks.get("k1atm")]
 assert [f for f in sorted(wanted) if rows[f][2]]==[152,153]
 assert rows[152][2]==rows[153][2]==(61576,0,0,44294,-307,-187)
 assert all(rows[f][1]==(26463,0,0,72356,-315,-416) for f in {1,*range(10,18),*range(26,37),*range(42,67)})
 assert rows[148][1]==(26463,0,0,72356,-23,-416)
 rasters={}
 with TemporaryDirectory() as tmp:
  t=Path(tmp);ids=",".join(map(str,sorted(leaves)))
  for fmt in ("png","svg"):T["ffdec"](jar,source,t/fmt,None,ids,"shape",fmt)
  for i in sorted(leaves):
   shape=[b for k,b in root if k in (2,22,32,83) and W["u16"](b)==i];assert len(shape)==1
   l,r,top,bot=W["rect"](shape[0],2)[0]
   assert T["translated_origin"](next((t/"svg").rglob(f"{i}.svg")))==(-l/20,-top/20)
   im=Image.open(next((t/"png").rglob(f"{i}.png"))).convert("RGBA");assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
   rasters[i]=(*im.size,im.tobytes(),None,(l,top))
 for group,frames in GROUPS.items():
  dest=out/("stock-ichigo-xuhua-half-"+group);dest.mkdir(parents=True)
  used={s for f in frames for s,_ in rows[f][0]};used_leaves={l for s in used for l,_ in children[s]};tiles={l:rasters[l] for l in sorted(used_leaves)}
  png,width,height,rects=W["build_atlas"](tiles);(dest/"actor.png").write_bytes(png)
  cells={l:[*rects[l],xy[0]/20,xy[1]/20] for l,(_,_,_,_,xy) in tiles.items()}
  faces={};audio={}
  if group=="motion":
   for role,field in (("small","url"),("big","big_url"),("bar","bar_url"),("win","win_url")):
    src=fighter.find("face").get(field);raw=(assets.parent/src).read_bytes();im=Image.open(io.BytesIO(raw));path=Path(src).name.replace("_","-");(dest/path).write_bytes(raw)
    faces[role]=dict(path=path,source=src,width=im.width,height=im.height,sha256=W["sha"](raw))
  for key,i in {**CUES[group],**(VOICES if group=="encounter" else {})}.items():audio[key]=sound(g,key,i,dest/f"sound-{i}.wav")
  m=dict(schema="ichigo-xuhua-half-"+group+"/v1",actor=1855,source=PIN,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},children={s:children[s] for s in sorted(used)},
         cells=cells,faces=faces,audio=audio,**({"voiceRoles":VOICE_ROLES} if group=="encounter" else {}),atlas=dict(path="actor.png",width=width,height=height,sha256=W["sha"](png)))
  b=(json.dumps(m,separators=(",",":"))+"\n").encode();(dest/"manifest.json").write_bytes(b);print(group,W["sha"](b),len(b),len(png),flush=True)
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for field in ("assets","jar","out"):p.add_argument(field,type=Path)
 a=p.parse_args();export(a.assets,a.jar,a.out)
