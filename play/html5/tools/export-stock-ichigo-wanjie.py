#!/usr/bin/env python3
"""Signed Bankai Ichigo, outer F3 #1168, from the provided original archive only."""
import argparse,io,json,math,runpy,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name("export-stock-walk.py")))
T=runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
J=T["_SPRITES"]
PIN="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"
OUTER=(65536,0,0,65536,-10,-486)
GROUPS={"motion":{1,*range(10,18),*range(55,86),*range(912,970)},
        "dash":set(range(35,50)),"j1":set(range(145,157)),"j2":set(range(162,180)),"j3":set(range(182,201)),"down-j":set(range(204,232)),"up-j":set(range(238,260)),"air-j":set(range(94,105)),"air-u":set(range(110,139)),"down-u":set(range(347,373)),"up-u":set(range(427,453)),"ground-u":{*range(274,309),*range(318,338)},"ground-bisha":set(range(532,581)),"throw":{*range(460,476),*range(489,515)},"upper-bisha":set(range(601,686)),"super-bisha":set(range(696,778)),"full-transform":set(range(1060,1077)),
        "encounter":{*range(802,899),*range(989,1012),*range(1029,1056)}}
CUES={"motion":{938:1134},"dash":{},"j1":{149:703},"j2":{166:703},"j3":{183:761,184:319},"down-j":{212:791,213:794},"up-j":{239:817,253:319},"air-j":{96:703},"air-u":{111:716,123:721,127:728,"127-side":319},"down-u":{349:761,353:867},"up-u":{428:761,434:882},"ground-u":{276:716,294:794,295:319,323:794,324:319},"ground-bisha":{551:794,552:924},"throw":{465:794,"465-side":319,495:761,496:867},"upper-bisha":{615:320,**{f:937 for f in (616,623,627,631,635,639,644,649,655,660,665)}},"super-bisha":{722:1028,725:1031},"full-transform":{},"encounter":{840:1071,888:1086,898:721,994:1141}}
VOICES={"voice-3":3,"voice-2":2,"voice-4":4}
VOICE_ROLES={"hurt":["voice-3"],"hurtFly":["voice-2"],"die":["voice-4"]}
NESTED={1016:6,923:4,826:6,782:1,653:12,692:4,1070:10,1132:36,1133:4}
ENVELOPES={465:"03d00700006c6b0000","465-side":"080100000000914fb950",495:"02509c0000",551:"03d00700006c6b0000",552:"022aab0000",276:"08020000000094401e3d5682000000000000",295:"080100000000914fb950",324:"080100000000914fb950",428:"02509c0000",434:"0200990000",349:"02509c0000",111:"08020000000094401e3d5682000000000000",123:"0ab8240000010000000007535555","127-side":"080100000000914fb950",96:"02a6140000",253:"080100000000914fb950",212:"080100000000453e6c3f",213:"03d00700006c6b0000",183:"02509c0000",184:"080100000000914fb950",888:"080100000000e433bd32",898:"0ab8240000010000000007535555"}
AUDIO={
 1028:(22050,27445,1633,"33663433449231f23399cb2f342411ede82b3c9be341e1589af0caaf75188e36",None),
 1031:(22050,31505,1633,"f07ea735d630593048f8f026231e90adb7cd24df22e4153406c07b943edcba9c",None),
  882:(22050,19584,1633,"e71842f85b405befdc485bbbbbe7c115b54ab668acdbcfbe14360471d2808882",None),
  867:(22050,21946,1633,"277ef6d164ee3315c53180b4e90201b710dcb505173d4413cb6aeea06590458c",None),
  2:(22050,11635,1633,"fadcb35612bb6b0df5c29029c4645d80c0cc2a5576666bccb124abee512b594c",None),
  3:(22050,15868,1633,"e18db7f254b3e40b71085a38a7310864f133206a7c8703b75e3a2ff020696793",None),
  4:(22050,70905,1633,"a76aed56af113dc1fea5267ca05b3f434aa731a0504ea407f23ece102c59440a",None),
  728:(22050,17518,1633,"c55830c67dd6f8946ec3d2f9c8ee2578034bcc29d1aaf20f069f0277c8dda1a7",None),
  817:(22050,31744,1633,"7dde172fb55fd9d860311781372447b3e474749e13b752bb2e4e10aac0a2cf31",None),
  703:(44100,8064,0,"369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826",None),
  1071:(22050,11635,1633,"fadcb35612bb6b0df5c29029c4645d80c0cc2a5576666bccb124abee512b594c",None),
  1086:(11025,8064,0,"55a1a086b0289c2dae66749411e14c1e44fe39d1ac577bbf963aa9660db5e00d","ff030c00000026"),
  721:(22050,6336,0,"d585e51aa1f54eea0a0f57414835697e29fc83d5a3c3bb2d15f404cf03f0a4fb","3f0e0e00000001"),
  1134:(22050,34919,1633,"55eee31962eb30014f75914d90ac0160b7f9f0b0390b3a4de967ee6157c470b9",None),
  1141:(22050,58204,1633,"8ee0c0ea26204751e7313ba4ab42aa7431ebd240806eb3e09add58ff82cbf8f5",None),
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
  tag=bytes.fromhex(ENVELOPES[key])
  if tag[0]&8:p["envelope"]=list(struct.unpack("<HH",tag[-4:]))
  if tag[0]&2:p["out44"]=struct.unpack_from("<I",tag,1)[0]
 return p

def export(assets,jar,out):
 source=assets/"fighter/ichigo.swf";raw=source.read_bytes()
 assert W["sha"](raw)==PIN and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 cfg=(assets/"config/fighter.xml").read_bytes();assert W["sha"](cfg)=="b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624"
 fighter=ET.fromstring(cfg).find("./fighter[@id='ichigo_wanjie']")
 assert fighter.find("file").attrib==dict(url="assets/fighter/ichigo.swf",startFrame="2")
 assert fighter.find("bgm").attrib==dict(url="assets/bgm/ichigo.mp3",rate="100")
 root=W["load_timeline"](raw);g=lambda k,i:W["definition"](root,k,i)
 assert W["frame_states"](root,5)==[(None,{}),(None,{1:(642,(65536,0,0,65536,20,-479),"mc")}),(None,{1:(1168,OUTER,"mc")}),(None,{1:(1855,(65536,0,0,65536,20,-479),"mc")}),(None,{1:(2310,(65536,0,0,65536,-10,-485),"mc")})]
 assert all(W["frame_states"](W["tags"](g(39,i),4),1)[0][1]=={1:(15,W["IDENTITY"],None)} for i in (16,643))
 assert W["frame_states"](W["tags"](g(39,1027),4),1)[0][1]=={1:(1026,W["IDENTITY"],None)} and W["rect"](g(32,1026),2)[0]==(0,1319,0,810)
 assert W["rect"](g(32,15),2)[0]==(0,1319,0,810)
 assert any(k==76 and b'\x04\0snd_die\0\x03\0snd_hurt2\0\x02\0snd_hurt1\0' in b for k,b in root)
 wanted=set.union(*GROUPS.values());cues={};tags=[];f=1;filtered=set()
 for k,b in W["tags"](g(39,1168),4):
  if k in (26,70):
   flag=b[0];dep=W["u16"](b,1 if k==26 else 2);n=3 if k==26 else 4
   if flag&2:n+=2
   if flag&4:_,n=J["matrix"](b,n)
   if flag&8:_,n=J["color_transform"](b,n)
   if flag&16:n+=2
   if flag&32:n=b.index(0,n)+1
   if flag&2 and not flag&1:filtered.discard(dep)
   if k==70 or flag&64:
    raise AssertionError((f,k,dep,"unexpected source filter"))
  elif k==28:filtered.discard(W["u16"](b))
  if k==15 and f in wanted:
   key=f"{f}-side" if f in (127,465) and f in cues else f
   assert key not in cues and b[2:]==bytes.fromhex(ENVELOPES.get(key,"00"));cues[key]=W["u16"](b)
  tags.append((k,b))
  if k==1:
   assert f not in wanted or not filtered
   f+=1
 assert f==1084 and cues=={f:i for c in CUES.values() for f,i in c.items()}
 states=J["tracked_frames"](tags,wanted);rows={};children={};leaves=set();black=set();blue=set();uncolored=set()
 for f,(label,slots) in states.items():
  visual=[];marks={}
  for depth,(sym,mat,name,color) in sorted(slots.items()):
   if name:
    assert name in ("AImain","bdmn","k1atm","k2atm","k3atm","kj1atm","kj21atm","kj2atm","tkatm","tzatm","zh2atm","zh3atm","zh10atm","zh1atm","bsatm","sh1atm","sh12atm","sh2atm","sh22atm","sbsatm","sbs2atm","cbsatm") and sym==(644 if name=="AImain" else 16 if name.startswith("sh") else 1027 if name=="cbsatm" else 643)
    if name!="AImain":marks[name]=mat
    continue
   if 215<=f<=225 and depth==23:
    assert color==((256,256,256,256),(-202,-185,0,0));blue.add(sym)
   elif 753<=f<=757 and depth==24 and sym==1025:
    assert color==((256,256,256,[205,154,102,51,0][f-753]),(0,0,0,0));uncolored.add(sym)
   elif color!=J["COLOR_IDENTITY"]:
    assert (184<=f<=190 and depth==24 or 434<=f<=440 and depth==23) and color==((0,0,0,256),(0,0,0,0));black.add(sym)
   else:uncolored.add(sym)
   visual.append([sym,mat,color[0][3]] if 753<=f<=757 and depth==24 and sym==1025 else [sym,mat])
   if sym not in children:
    if sym==1025:
     clip=g(39,sym);assert W["u16"](clip,2)==4
     anim=[]
     for index,(lab,layer) in enumerate(J["tracked_frames"](W["tags"](clip,4),set(range(1,5))).values()):
      assert lab is None and set(layer)==({1,2,3,4,10} if index<2 else {1,2,3,4,12})
      assert all(n is None and color==J["COLOR_IDENTITY"] for leaf,cm,n,color in layer.values())
      anim.append([[leaf,cm] for depth,(leaf,cm,_,_) in sorted(layer.items())])
     children[sym]=anim;leaves.update(leaf for frame in anim for leaf,cm in frame)
     continue
    if sym in NESTED:
     clip=g(39,sym);count=W["u16"](clip,2);assert count==NESTED[sym]
     anim=[]
     for lab,layer in J["tracked_frames"](W["tags"](clip,4),set(range(1,count+1))).values():
      assert lab is None and set(layer)=={1}
      leaf,cm,name,co=layer[1];assert name is None and co==J["COLOR_IDENTITY"]
      if sym==923 and leaf==920:
       # Source #920 is a static one-frame wrapper around #919 at identity;
       # keep its parent matrix rather than exporting it as a fabricated shape.
       assert W["u16"](g(39,920),2)==1 and W["frame_states"](W["tags"](g(39,920),4),1)[0][1]=={1:(919,W["IDENTITY"],None)}
       leaf=919
      anim.append([leaf,cm])
    else:anim=[[sym,W["IDENTITY"]]]
    children[sym]=anim;leaves.update(leaf for leaf,_ in anim)
  assert visual or 618<=f<=620
  rows[f]=[visual,marks.get("bdmn"),marks.get("k1atm") or marks.get("k2atm") or marks.get("k3atm") or marks.get("kj1atm") or marks.get("kj21atm") or marks.get("kj2atm") or marks.get("tkatm") or marks.get("tzatm") or marks.get("zh2atm") or marks.get("zh3atm") or marks.get("zh1atm") or marks.get("bsatm") or marks.get("sh1atm") or marks.get("sh12atm") or marks.get("sh2atm") or marks.get("sh22atm") or marks.get("sbsatm") or marks.get("sbs2atm") or marks.get("cbsatm")]
  if f in GROUPS["ground-u"]:rows[f].append(marks.get("zh10atm"))
 assert [f for f in sorted(wanted) if rows[f][2]]==[97,98,127,128,129,148,149,166,167,168,169,*range(184,190),216,217,218,*range(241,248),253,254,294,295,323,324,354,355,*range(434,438),461,462,466,467,490,491,496,497,498,*range(551,558),*range(622,672),*range(722,753)] and rows[149][2]==(61904,0,0,38343,-332,-137)
 assert all(rows[f][1]==(22743,0,0,90400,-206,-593) for f in {1,*range(10,18),*range(45,50),*range(55,86),*range(145,157),*range(162,180),*range(182,201)})
 assert all(rows[f][1] is None for f in range(35,45))
 assert all(rows[f][1]==(27927,0,0,67456,-185,-385) for f in range(802,839))
 assert all(rows[f][1] is None for f in {*range(839,899),*range(912,970),*range(989,1012),*range(1029,1056)})
 assert rows[912][0][0][0]==1132 and rows[912][0][1][0]==1133 and rows[941][0]==rows[969][0]
 assert rows[1011][0][0][0]==1132 and rows[1055][0]==rows[1051][0]
 assert black=={765,767,771,773,775,777,779} and not black&uncolored
 assert blue=={796,800,804,808,812,814} and not blue&(uncolored|black)
 rasters={}
 with TemporaryDirectory() as tmp:
  t=Path(tmp);ids=",".join(map(str,sorted(leaves)))
  for fmt in ("png","svg"):T["ffdec"](jar,source,t/fmt,None,ids,"shape",fmt)
  for i in sorted(leaves):
   shape=[b for k,b in root if k in (2,22,32,83) and W["u16"](b)==i];assert len(shape)==1
   l,r,top,bot=W["rect"](shape[0],2)[0]
   assert T["translated_origin"](next((t/"svg").rglob(f"{i}.svg")))==(-l/20,-top/20)
   im=Image.open(next((t/"png").rglob(f"{i}.png"))).convert("RGBA");assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
   if i in black:
    a=im.getchannel("A");im=Image.new("RGBA",im.size);im.putalpha(a)
   elif i in blue:
    r,gc,b,a=im.split();im=Image.merge("RGBA",(r.point(lambda n:max(0,n-202)),gc.point(lambda n:max(0,n-185)),b,a))
   rasters[i]=(*im.size,im.tobytes(),None,(l,top))
 for group,frames in GROUPS.items():
  dest=out/("stock-ichigo-wanjie-"+group);dest.mkdir(parents=True)
  used={layer[0] for f in frames for layer in rows[f][0]};used_leaves={l for s in used for l,_ in (sum(children[s],[]) if s==1025 else children[s])};tiles={l:rasters[l] for l in sorted(used_leaves)}
  png,width,height,rects=W["build_atlas"](tiles);(dest/"actor.png").write_bytes(png)
  cells={l:[*rects[l],xy[0]/20,xy[1]/20] for l,(_,_,_,_,xy) in tiles.items()}
  faces={};audio={}
  if group=="motion":
   for role,field in (("small","url"),("big","big_url"),("bar","bar_url"),("win","win_url")):
    src=fighter.find("face").get(field);raw=(assets.parent/src).read_bytes();im=Image.open(io.BytesIO(raw));path=Path(src).name.replace("_","-");(dest/path).write_bytes(raw)
    faces[role]=dict(path=path,source=src,width=im.width,height=im.height,sha256=W["sha"](raw))
  if group=="super-bisha":
   assert any(k==76 and b"\x0a\x00bsface4\0" in b for k,b in root)
   with TemporaryDirectory() as t:
    t=Path(t);T["ffdec"](jar,assets/"fighter/ichigo.swf",t,None,"10","image","png");portrait=next(t.rglob("*.png")).read_bytes()
   path=dest/"face.png";path.write_bytes(portrait);im=Image.open(io.BytesIO(portrait));faces["bisha"]=dict(path=path.name,source="bsface4",width=im.width,height=im.height,sha256=W["sha"](portrait))
  if group in ("ground-bisha","upper-bisha"):
   # F3 defineBishaFace("一户1",bsface1) references the same original #14
   # bitmap used in F2, not a portrait regenerated from the current actor.
   symbol,name,faceDir=(14,"bsface1","stock-ichigo-ground-bisha") if group=="ground-bisha" else (12,"bsface2","stock-ichigo-super-bisha")
   assert any(k==76 and struct.pack("<H",symbol)+name.encode()+b"\0" in b for k,b in root)
   with TemporaryDirectory() as t:
    t=Path(t);T["ffdec"](jar,assets/"fighter/ichigo.swf",t,None,str(symbol),"image","png")
    portrait=next(t.rglob("*.png")).read_bytes()
   existing=Path(__file__).resolve().parent.parent/"assets"/faceDir/"face.png"
   assert portrait==existing.read_bytes()
   im=Image.open(io.BytesIO(portrait));faces["bisha"]=dict(path="../"+faceDir+"/face.png",source=name,width=im.width,height=im.height,sha256=W["sha"](portrait))
  for key,i in {**CUES[group],**(VOICES if group=="encounter" else {})}.items():
   if group in ("air-u","ground-u") and i in (716,721):
    if i==716:
     src="f06b8d112d96c544b09bf2bbf898832592630e6529b800a33a2efa87a24b38a7";pin="fbb65b486a24f8b920fdc9c5f037c86137780ccab0ad14711137ad71f9fd5f32";path="../stock-naruto-xianren-motion/sound-163.wav"
     tag=bytes.fromhex(ENVELOPES[key]);assert list(struct.unpack_from("<IHHIHH",tag,2))==[0,16532,15646,33366,0,0]
     cue=dict(path=path,id=i,hz=11025,count=9792,source=src,sha256=pin,points=[[0,16532,15646],[33366,0,0]])
    else:
     src=AUDIO[721][3];pin="6a38263036be7eaad41a42925036c6d1a8a7f719c7c29be619b5ff47968970ce";path="../stock-ichigo-wanjie-encounter/sound-721.wav";assert ENVELOPES[123]==ENVELOPES[898]
     cue=dict(path=path,id=i,hz=22050,count=6336,source=src,sha256=pin,envelope=[21255,21845],out44=9400)
    assert W["sha"](g(14,i)[9:])==src and W["sha"]((Path(__file__).resolve().parent.parent/"assets"/"stock-ichigo-wanjie-j1"/path).read_bytes())==pin
    audio[key]=cue
   elif group=="air-j":
    path="../stock-ichigo-wanjie-j1/sound-703.wav";assert key==96 and i==703 and W["sha"](g(14,i)[9:])==AUDIO[703][3]
    base=out/"stock-ichigo-wanjie-j1"/"sound-703.wav";audio[key]=dict(path=path,id=i,hz=44100,count=8064,source=AUDIO[703][3],sha256=W["sha"](base.read_bytes()),out44=struct.unpack_from("<I",bytes.fromhex(ENVELOPES[key]),1)[0])
   elif group=="upper-bisha":
    if i==320:
     path="../stock-ichigo-ground-bisha/sound-320.wav";src="959e9551193f57ac2b25eadddb9de4905d0114ae997dd525c3138a37e253ac55";pin="703f01cff50efe6e1138166346cb1d3dbfd0604ab9136c7e7199e7aaeaca60cb";hz,count=22050,12647
    else:
     assert i==937;path="../stock-naruto-xianren-motion/sound-163.wav";src="f06b8d112d96c544b09bf2bbf898832592630e6529b800a33a2efa87a24b38a7";pin="fbb65b486a24f8b920fdc9c5f037c86137780ccab0ad14711137ad71f9fd5f32";hz,count=11025,9792
    assert W["sha"](g(14,i)[9:])==src and W["sha"]((Path(__file__).resolve().parent.parent/"assets"/"stock-ichigo-wanjie-j1"/path).read_bytes())==pin
    audio[key]=dict(path=path,id=i,hz=hz,count=count,source=src,sha256=pin)
   elif group=="throw" and i==794:
    path="../stock-ichigo-throw/throw-84.wav";src="7f3b0025e3414c37255052ce803cfc301478061dc5707b916d93dda5749c0b14";pin="2b49c5befa94b451983cbd5f037c8b4f41c199d8cba49a8763280444d719223b"
    assert key==465 and ENVELOPES[key]==ENVELOPES[213] and W["sha"](g(14,i)[9:])==src and W["sha"]((Path(__file__).resolve().parent.parent/"assets"/"stock-ichigo-wanjie-j1"/path).read_bytes())==pin
    audio[key]=dict(path=path,id=i,hz=22050,count=12750,source=src,sha256=pin)
   elif group=="throw" and i==867:
    path="../stock-ichigo-wanjie-down-u/sound-867.wav";src=AUDIO[867][3];base=out/"stock-ichigo-wanjie-down-u"/"sound-867.wav";pin=W["sha"](base.read_bytes());assert W["sha"](g(14,i)[9:])==src
    audio[key]=dict(path=path,id=i,hz=22050,count=21946,source=src,sha256=pin)
   elif group=="ground-bisha":
    shared=Path(__file__).resolve().parent.parent/"assets"
    if i==794:
     path="../stock-ichigo-throw/throw-84.wav";src="7f3b0025e3414c37255052ce803cfc301478061dc5707b916d93dda5749c0b14";pin="2b49c5befa94b451983cbd5f037c8b4f41c199d8cba49a8763280444d719223b"
     assert key==551 and ENVELOPES[key]==ENVELOPES[213] and struct.unpack_from("<Ih",g(14,i),3)==(15868,1633)
     cue=dict(path=path,id=i,hz=22050,count=12750,source=src,sha256=pin)
    else:
     assert i==924 and key==552 and struct.unpack_from("<Ih",g(14,i),3)==(21909,1633)
     path="../stock-ichigo-wanjie-down-u/sound-867.wav";src=AUDIO[867][3]
     base=shared/"stock-ichigo-wanjie-j1"/path;pin=W["sha"](base.read_bytes())
     assert pin==json.loads((shared/"stock-ichigo-wanjie-down-u/manifest.json").read_text())["audio"]["353"]["sha256"]
     full=subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=g(14,i)[9:],capture_output=True,check=True).stdout
     with wave.open(str(base)) as w:assert w.getnframes()==21946 and full[1633*2:(1633+21909)*2]==w.readframes(21909)
     cue=dict(path=path,id=i,hz=22050,count=21946,source=src,sha256=pin,out44=43818)
    assert W["sha"](g(14,i)[9:])==src and W["sha"]((shared/"stock-ichigo-wanjie-j1"/path).read_bytes())==pin
    audio[key]=cue
   elif group=="ground-u" and i==794:
    path="../stock-ichigo-ground-u/84.wav";src="7f3b0025e3414c37255052ce803cfc301478061dc5707b916d93dda5749c0b14";pin="8dae9a318848d96f404f49368e10985e45ab0ae6e69b84fa175aea61dcba6adc"
    assert W["sha"](g(14,i)[9:])==src and W["sha"]((Path(__file__).resolve().parent.parent/"assets"/"stock-ichigo-wanjie-j1"/path).read_bytes())==pin
    audio[key]=dict(path=path,id=i,hz=22050,count=15868,source=src,sha256=pin)
   elif group=="down-j":
    if i==791:
     path="../stock-sasuke-xz-air-u/sound-102.wav";src="4a552c907c80aa453f5a1ceee3e446eed0d1bb6708fbe96fa1a7de649a368478";pin="ab1e997b9a70c61d86e8fa4afa98547dca487b77a113fa6b7c7e3734224e29cf"
     cue=dict(path=path,id=i,hz=11025,count=9216,source=src,sha256=pin,envelope=list(struct.unpack("<HH",bytes.fromhex(ENVELOPES[key])[-4:])))
    else:
     assert i==794 and bytes.fromhex(ENVELOPES[key])==struct.pack("<BII",3,2000,27500)
     path="../stock-ichigo-throw/throw-84.wav";src="7f3b0025e3414c37255052ce803cfc301478061dc5707b916d93dda5749c0b14";pin="2b49c5befa94b451983cbd5f037c8b4f41c199d8cba49a8763280444d719223b"
     cue=dict(path=path,id=i,hz=22050,count=12750,source=src,sha256=pin)
    assert W["sha"](g(14,i)[9:])==src and W["sha"]((Path(__file__).resolve().parent.parent/"assets"/"stock-ichigo-wanjie-j1"/path).read_bytes())==pin
    audio[key]=cue
   elif group in ("j3","throw") or group in ("up-j","air-u","ground-u") and i==319 or group in ("down-u","up-u") and i==761:
    # Both encoded sounds are identical to existing throw exports. #761, however,
    # requests an earlier 44.1kHz out point than #146; never play the spare eight samples.
    path,hz,n,ch,source,pin=({
      761:("../stock-ichigo-throw2/throw-146.wav",22050,20008,1,"920390f8e0b217d84100d6152294f5f179fc2de22354a908bf8492a45f4ceb68","6cc426d5aa6f9487aec2d1a6b746b496a495458d7bc1ca55330bfe6d0c8e5fd0"),
      319:("../stock-ichigo-throw/throw-319.wav",22050,8261,2,"af08a0aa1dd77821b4d0b649ee1206e6600126d1be6be565236a729fb1dde4c3","65798624d74db9584936336baba60b0827e1a780857c4d95f9189808a96df4b1")})[i]
    shared=Path(__file__).resolve().parent.parent/"assets"/"stock-ichigo-wanjie-j1"/path
    assert W["sha"](g(14,i)[9:])==source and W["sha"](shared.read_bytes())==pin
    audio[key]=dict(path=path,id=i,hz=hz,count=n,channels=ch,source=source,sha256=pin,**({"out44":40000} if i==761 else {}))
   elif group=="j2":
    # Same original 703 with the identical StartSound INFO as grounded J1; share the signed WAV.
    base=out/"stock-ichigo-wanjie-j1"/"sound-703.wav";assert key==166 and i==703 and base.is_file()
    audio[key]={**sound(g,key,i,base),"path":"../stock-ichigo-wanjie-j1/sound-703.wav"}
   else:audio[key]=sound(g,key,i,dest/f"sound-{i}.wav")
  m=dict(schema="ichigo-wanjie-"+group+"/v1",actor=1168,source=PIN,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},children={s:children[s] for s in sorted(used)},
         cells=cells,faces=faces,audio=audio,**({"voiceRoles":VOICE_ROLES} if group=="encounter" else {}),atlas=dict(path="actor.png",width=width,height=height,sha256=W["sha"](png)))
  b=(json.dumps(m,separators=(",",":"))+"\n").encode();(dest/"manifest.json").write_bytes(b);print(group,W["sha"](b),len(b),len(png),flush=True)
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for field in ("assets","jar","out"):p.add_argument(field,type=Path)
 a=p.parse_args();export(a.assets,a.jar,a.out)
