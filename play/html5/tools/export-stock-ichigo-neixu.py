#!/usr/bin/env python3
"""Signed Inner-Hollow Ichigo, ichigo_zero.swf outer F3 #729, from the provided original archive only."""
import argparse,io,json,math,runpy,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name("export-stock-walk.py")))
T=runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
J=T["_SPRITES"]
PIN="1da57adae151a84a3f3bfc839c4944a5e1f02e505e0c61b480076ce9a1bfb0e9"
OUTER=(65536,0,0,65536,20,-479)
GROUPS={"motion":{1,*range(10,26),*range(48,73),*range(1121,1186)},
        "dash":set(range(28,42)),"j1":set(range(174,191)),
        "encounter":{*range(1014,1092),*range(1101,1112),*range(1201,1224),*range(1231,1252)}}
CUES={"motion":{1130:130,1132:710,"1132-ordinary":2},"dash":{},"j1":{178:48},"encounter":{1101:239,1111:249,1207:719}}
VOICES={"voice-5":5,"voice-4":4,"voice-3":3}
VOICE_ROLES={"hurt":["voice-5","voice-4"],"hurtFly":["voice-4"],"die":["voice-3"]}
NESTED={277:12,287:16,295:6,298:3,544:8,709:53,724:6}
ENVELOPES={1101:"080100000000e433bd32",1111:"0ab8240000010000000007535555"}
AUDIO={
 2:(22050,41766,1633,"c16a61298da439c8be4b64bb39bdafa525ba61a80db9863635ad1c224095f6af",None),
 3:(22050,70905,1633,"a76aed56af113dc1fea5267ca05b3f434aa731a0504ea407f23ece102c59440a",None),
 4:(22050,11635,1633,"fadcb35612bb6b0df5c29029c4645d80c0cc2a5576666bccb124abee512b594c",None),
 5:(22050,15868,1633,"e18db7f254b3e40b71085a38a7310864f133206a7c8703b75e3a2ff020696793",None),
 48:(44100,8064,0,"369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826",None),
 130:(22050,8261,1633,"aa640383ff8f8cbe1cf42541a72e6825ffbd731531d7a307f536c7807b7a3302",None),
 710:(22050,29372,1633,"4fe8e8eceabc62849bed270239ca3fc0e19af9a57d1d3545e603170409f6a01b",None),
 719:(22050,46250,1669,"657631657b57ff2eff678a402ae5d321c062cdfb7ec32af5f9ea937254f94fed",None),
 239:(11025,8064,0,"55a1a086b0289c2dae66749411e14c1e44fe39d1ac577bbf963aa9660db5e00d","ff030c00000026"),
 249:(22050,6336,0,"d585e51aa1f54eea0a0f57414835697e29fc83d5a3c3bb2d15f404cf03f0a4fb","3f0e0e00000001"),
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
 source=assets/"fighter/ichigo_zero.swf";raw=source.read_bytes()
 assert W["sha"](raw)==PIN and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 cfg=(assets/"config/fighter.xml").read_bytes();assert W["sha"](cfg)=="b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624"
 fighter=ET.fromstring(cfg).find("./fighter[@id='ichigo_neixu']")
 assert fighter.find("file").attrib==dict(url="assets/fighter/ichigo_zero.swf",startFrame="2")
 assert fighter.find("bgm").attrib==dict(url="assets/bgm/ichigo.mp3",rate="100")
 root=W["load_timeline"](raw);g=lambda k,i:W["definition"](root,k,i)
 assert W["frame_states"](root,4)==[(None,{}),(None,{1:(270,OUTER,"mc")}),(None,{1:(729,OUTER,"mc")}),(None,{1:(1055,(65536,0,0,65536,-10,-486),"mc")})]
 assert W["frame_states"](W["tags"](g(39,15),4),1)[0][1]=={1:(14,W["IDENTITY"],None)}
 assert W["rect"](g(32,14),2)[0]==(0,1319,0,810)
 assert any(k==76 and b'\x02\0kcsound\0' in b for k,b in root)
 wanted=set.union(*GROUPS.values());cues={};tags=[];f=1;filtered=set()
 for k,b in W["tags"](g(39,729),4):
  if k in (26,70):
   flag=b[0];dep=W["u16"](b,1 if k==26 else 2);n=3 if k==26 else 4
   if flag&2:n+=2
   if flag&4:_,n=J["matrix"](b,n)
   if flag&8:_,n=J["color_transform"](b,n)
   if flag&16:n+=2
   if flag&32:n=b.index(0,n)+1
   if flag&2 and not flag&1:filtered.discard(dep)
   if k==70 or flag&64:
    assert (f,k,dep) in {(1132,70,23),(1132,70,26),(1269,70,25)} and b[1]==2 and b[n:]==bytes([4])
    k,b=26,bytes([flag])+b[2:n]
  elif k==28:filtered.discard(W["u16"](b))
  if k==15 and f in wanted:
   assert b[2:]==bytes.fromhex(ENVELOPES.get(f,"00"));cues[f]=W["u16"](b)
  tags.append((k,b))
  if k==1:
   assert f not in wanted or not filtered
   f+=1
 assert f==1373 and cues=={f:i for c in CUES.values() for f,i in c.items() if isinstance(f,int)}
 states=J["tracked_frames"](tags,wanted);rows={};children={};leaves=set()
 for f,(label,slots) in states.items():
  visual=[];marks={}
  for depth,(sym,mat,name,color) in sorted(slots.items()):
   if name:
    assert name in ("AImain","bdmn","k1atm","air")
    if name=="AImain":assert sym in (16,271)
    elif name=="air":assert sym==647 and f>=1132
    else:assert sym==15;marks[name]=mat
    continue
   assert color==J["COLOR_IDENTITY"]
   visual.append([sym,mat])
   if sym not in children:
    if sym in NESTED:
     clip=g(39,sym);count=W["u16"](clip,2);assert count==NESTED[sym]
     anim=[]
     for lab,layer in J["tracked_frames"](W["tags"](clip,4),set(range(1,count+1))).values():
      assert (lab is None and set(layer)=={1}) or sym==709 and lab=="stop" and not layer
      if not layer:anim.append(None);continue
      leaf,cm,name,co=layer[1];assert name is None and co==J["COLOR_IDENTITY"]
      anim.append([leaf,cm])
    else:anim=[[sym,W["IDENTITY"]]]
    children[sym]=anim;leaves.update(c[0] for c in anim if c is not None)
  assert visual
  rows[f]=[visual,marks.get("bdmn"),marks.get("k1atm")]
 assert [f for f in sorted(wanted) if rows[f][2]]==[177,178]
 assert rows[177][2]==rows[178][2]==(76715,0,0,72126,-230,-378)
 assert all(rows[f][1]==(26463,0,0,72356,-315,-416) for f in {1,*range(10,26),*range(28,42),*range(48,73),*range(174,191)})
 assert rows[1014][1]==rows[1038][1]==(26472,0,0,72356,-215,-416)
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
  dest=out/("stock-ichigo-neixu-"+group);dest.mkdir(parents=True)
  used={s for f in frames for s,_ in rows[f][0]};used_leaves={c[0] for s in used for c in children[s] if c is not None};tiles={l:rasters[l] for l in sorted(used_leaves)}
  png,width,height,rects=W["build_atlas"](tiles);(dest/"actor.png").write_bytes(png)
  cells={l:[*rects[l],xy[0]/20,xy[1]/20] for l,(_,_,_,_,xy) in tiles.items()}
  faces={};audio={}
  if group=="motion":
   for role,field in (("small","url"),("big","big_url"),("bar","bar_url"),("win","win_url")):
    src=fighter.find("face").get(field);raw=(assets.parent/src).read_bytes();im=Image.open(io.BytesIO(raw));path=Path(src).name.replace("_","-");(dest/path).write_bytes(raw)
    faces[role]=dict(path=path,source=src,width=im.width,height=im.height,sha256=W["sha"](raw))
  for key,i in {**CUES[group],**(VOICES if group=="encounter" else {})}.items():audio[key]=sound(g,key,i,dest/f"sound-{i}.wav")
  m=dict(schema="ichigo-neixu-"+group+"/v1",actor=729,source=PIN,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},children={s:children[s] for s in sorted(used)},
         cells=cells,faces=faces,audio=audio,**({"voiceRoles":VOICE_ROLES} if group=="encounter" else {}),atlas=dict(path="actor.png",width=width,height=height,sha256=W["sha"](png)))
  b=(json.dumps(m,separators=(",",":"))+"\n").encode();(dest/"manifest.json").write_bytes(b);print(group,W["sha"](b),len(b),len(png),flush=True)
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for field in ("assets","jar","out"):p.add_argument(field,type=Path)
 a=p.parse_args();export(a.assets,a.jar,a.out)
