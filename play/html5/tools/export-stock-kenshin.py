#!/usr/bin/env python3
"""Signed Kenshin, kenshin.swf outer F2 #618; excludes Battousai #1411, from the provided original archive only."""
import argparse,io,json,math,runpy,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name("export-stock-walk.py")))
T=runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
J=T["_SPRITES"]
PIN="2dbcc860bc70c17b208eb560abbc0de9d83c2cff954e9110e592d1e87ef4a899"
OUTER=(65536,0,0,65582,-10,-469)
GROUPS={"motion":{1,*range(10,21),*range(43,68),*range(932,993)},
        "dash":set(range(27,38)),"j1":set(range(156,171)),
        "encounter":{*range(828,897),*range(912,923),*range(1012,1037),*range(1042,1063)}}
CUES={"motion":{"937-57":57,"937-572":572,965:443},"dash":{},"j1":{160:39},"encounter":{914:553,922:562,1024:617}}
VOICES={}
VOICE_ROLES={}
NESTED={408:4,417:11,83:10,12:12,17:4,30:4,542:8,569:4,615:28,616:6}
SOUND_INFO={"542-184":"08020000000094401e3d5682000000000000","386-39":"07bc020000881300000e00","316-263":"0ba61300000217010002000000000080008080fb000000000000",222:"0ac3e6000001000000006a4e195b",223:"08020000000094401e3d5682000000000000"}
ENVELOPES={741:"080100000000914fb950",298:"080100000000914fb950",234:"080100000000914fb950",198:"080100000000914fb950",914:"080100000000e433bd32",922:"0ab8240000010000000007535555"}
SUPER_BISHA=set(range(687,806))
SUPER_BISHA_CUES={734:57,741:154,746:263,"776-237":237,"776-154":154,801:443}
UPPER_BISHA=set(range(624,675))
UPPER_BISHA_CUES={642:434,645:443}
BISHA=set(range(520,616))
BISHA_CUES={"542-147":147,"542-184":184}
THROW2=set(range(488,505))
THROW2_CUES={493:147,494:399}
THROW1=set(range(471,484))
THROW1_CUES={475:147,476:399}
UPPER_U=set(range(444,466))
UPPER_U_CUES={448:237,449:60}
LOWER_U=set(range(376,439))
LOWER_U_CUES={"386-318":318,"386-39":39}
GROUND_U=set(range(316,356))
GROUND_U_CUES={"316-262":262,"316-263":263}
UP=set(range(274,309))
UP_CUES={287:237,289:39,298:154}
DOWN=set(range(221,260))
DOWN_CUES={222:181,223:184,234:154}
CHAIN={*range(174,192),*range(194,219)}
CHAIN_CUES={175:39,195:147,198:154}
AIR={*range(80,98),*range(105,127),*range(128,149)}
AIR_CUES={82:39,106:57,109:60,128:90}
AIR_TRIMS={746:"0264710100","542-147":"0120030000",448:"01d0070000",449:"01f00a0000",287:"0144160000",82:"02a6140000",106:"0138180000"}
AUDIO={
 434:(11025,15776,1661,"f2b9cdded21859bd3d28bee8918bc4bc58303e54a9df32fe5eb158ffa0ee2821",None),
 399:(11025,4130,1661,"9921dc3bed9749ee0833699fd3db2bab444be494483dd4cbe69ffd78de8a123b",None),
 318:(44100,23040,0,"0421cf3599e5f2c3c304ccfba463afc9b996b0fb0334f05785e7dde8dd0c9a1a",None),
 262:(44100,36864,0,"71e693ea197e7b18a3f7e67ae0ff31857ced44e5da8628826ac94d235cc959a4",None),
 263:(11025,23641,1661,"5935a52f83305eed052e987ce0bfd19b1efa262dd301826b71d33c87a9d24f12",None),
 237:(11025,5760,1633,"8b49046d927508f8127050c1deeb404e9966b9c5535b3d7db5f0bb6ad868014e",None),
 181:(11025,16128,0,"c815dfb052aac0b881222533af1e515e5fbce3bd19b99b26daac1cc298b163ca",None),
 184:(11025,9792,0,"f06b8d112d96c544b09bf2bbf898832592630e6529b800a33a2efa87a24b38a7","ff030c0000002b"),
 147:(11025,5111,1633,"81b48b38ec7b462b7fe09dcae9f4124b1141226612845b9b200177521f6f610a",None),
 154:(11025,4130,1661,"9921dc3bed9749ee0833699fd3db2bab444be494483dd4cbe69ffd78de8a123b",None),
 60:(11025,6345,1661,"e7ab12474157699cb0067a8b3fa65d8bf5d10e8be38f39282ee20e0c48a24e81",None),
 90:(11025,9216,0,"4a552c907c80aa453f5a1ceee3e446eed0d1bb6708fbe96fa1a7de649a368478",None),
 39:(44100,8064,0,"369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826",None),
 57:(11025,7488,1633,"d2f1a593b133de35ec12fecb8e4a4df27c39e5074f6c3cf9ed028b69198a8e88",None),
 572:(11025,11520,1661,"4f4fd618fdd1e465cea9dfa6efc90cd03c0cee15973614c012d4e45366b987dd",None),
 443:(11025,5184,0,"ed64f4bf8b24da5e39e2ccc05c1295528b618ecd4734372193b104e87ee87ef8",None),
 553:(11025,8064,0,"55a1a086b0289c2dae66749411e14c1e44fe39d1ac577bbf963aa9660db5e00d","ff030c00000026"),
 562:(22050,6336,0,"d585e51aa1f54eea0a0f57414835697e29fc83d5a3c3bb2d15f404cf03f0a4fb","3f0e0e00000001"),
 617:(44100,55296,0,"10f9c9ee3ce4a221e715bc09b107ae23a8aa2275b31d0586835bfe109343af89",None),
}
def sound(g,key,i,path):
 d=g(14,i);hz,n,seek,pin,trailer=AUDIO[i];mp3=d[9:]
 channels=2 if i in (443,181) else 1
 assert d[2]>>4==2 and (d[2]&1)==channels-1 and (5512,11025,22050,44100)[(d[2]>>2)&3]==hz
 assert struct.unpack_from("<Ih",d,3)==(n,seek) and W["sha"](mp3)==pin
 if trailer:
  end=bytes.fromhex(trailer);assert mp3.endswith(end);mp3=mp3[:-len(end)]
 pcm=subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=mp3,capture_output=True,check=True).stdout
 pcm=pcm[seek*channels*2:(seek+n)*channels*2];assert len(pcm)==n*channels*2
 with wave.open(str(path),"wb") as w:w.setparams((channels,2,hz,0,"NONE","not compressed"));w.writeframes(pcm)
 p=dict(path=path.name,id=i,hz=hz,count=n,channels=channels,sha256=W["sha"](path.read_bytes()),source=pin)
 if key in SOUND_INFO:
  t=bytes.fromhex(SOUND_INFO[key]);flags=t[0];o=1
  assert flags in (7,8,10,11)
  if flags&1:p["in44"]=struct.unpack_from("<I",t,o)[0];o+=4
  if flags&2:p["out44"]=struct.unpack_from("<I",t,o)[0];o+=4
  if flags&4:p["loopCount"]=struct.unpack_from("<H",t,o)[0];o+=2
  if flags&8:
   size=t[o];o+=1;p["envelopePoints"]=[list(struct.unpack_from("<IHH",t,o+8*j)) for j in range(size)];o+=8*size
  assert o==len(t)
 if key in AIR_TRIMS:
  tag=bytes.fromhex(AIR_TRIMS[key])
  p["in44" if tag[0]==1 else "out44"]=struct.unpack_from("<I",tag,1)[0]
 if key in ENVELOPES:
  tag=bytes.fromhex(ENVELOPES[key]);p["envelope"]=list(struct.unpack("<HH",tag[-4:]))
  if tag[0]&2:p["out44"]=struct.unpack_from("<I",tag,1)[0]
 return p

def export(assets,jar,out,air_only=False,chain_only=False,down_only=False,up_only=False,ground_u_only=False,lower_u_only=False,upper_u_only=False,throw1_only=False,throw2_only=False,bisha_only=False,upper_bisha_only=False,super_bisha_only=False):
 groups={"super-bisha":SUPER_BISHA} if super_bisha_only else {"upper-bisha":UPPER_BISHA} if upper_bisha_only else {"bisha":BISHA} if bisha_only else {"throw2":THROW2} if throw2_only else {"throw1":THROW1} if throw1_only else {"up-u":UPPER_U} if upper_u_only else {"down-u":LOWER_U} if lower_u_only else {"ground-u":GROUND_U} if ground_u_only else {"up-j":UP} if up_only else {"down-j":DOWN} if down_only else {"chain":CHAIN} if chain_only else {"air":AIR} if air_only else GROUPS
 sounds={"super-bisha":SUPER_BISHA_CUES} if super_bisha_only else {"upper-bisha":UPPER_BISHA_CUES} if upper_bisha_only else {"bisha":BISHA_CUES} if bisha_only else {"throw2":THROW2_CUES} if throw2_only else {"throw1":THROW1_CUES} if throw1_only else {"up-u":UPPER_U_CUES} if upper_u_only else {"down-u":LOWER_U_CUES} if lower_u_only else {"ground-u":GROUND_U_CUES} if ground_u_only else {"up-j":UP_CUES} if up_only else {"down-j":DOWN_CUES} if down_only else {"chain":CHAIN_CUES} if chain_only else {"air":AIR_CUES} if air_only else CUES
 source=assets/"fighter/kenshin.swf";raw=source.read_bytes()
 assert W["sha"](raw)==PIN and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 cfg=(assets/"config/fighter.xml").read_bytes();assert W["sha"](cfg)=="b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624"
 fighter=ET.fromstring(cfg).find("./fighter[@id='kenshin']")
 assert fighter.find("file").attrib==dict(url="assets/fighter/kenshin.swf",startFrame="1")
 assert fighter.find("bgm").attrib==dict(url="assets/bgm/bleachboss.mp3",rate="100")
 root=W["load_timeline"](raw);g=lambda k,i:W["definition"](root,k,i)
 assert W["frame_states"](root,3)==[(None,{}),(None,{1:(618,OUTER,"mc")}),(None,{1:(1411,OUTER,"mc")})]
 assert W["frame_states"](W["tags"](g(39,2),4),1)[0][1]=={1:(1,W["IDENTITY"],None)}
 assert W["rect"](g(32,1),2)[0]==(0,1319,0,810)
 assert not any(k==76 and b"snd_hurt" in b for k,b in root)
 wanted=set.union(*groups.values());cues={};tags=[];f=1;filtered=set()
 for k,b in W["tags"](g(39,618),4):
  if k in (26,70):
   flag=b[0];dep=W["u16"](b,1 if k==26 else 2);n=3 if k==26 else 4
   if flag&2:n+=2
   if flag&4:_,n=J["matrix"](b,n)
   if flag&8:_,n=J["color_transform"](b,n)
   if flag&16:n+=2
   if flag&32:n=b.index(0,n)+1
   if flag&2 and not flag&1:filtered.discard(dep)
   if k==70 or flag&64:
    assert (f,k,dep)==(555,70,26) and b[1]==2 and b[n:]==bytes([4])
    k,b=26,bytes([flag])+b[2:n]
  elif k==28:filtered.discard(W["u16"](b))
  if k==15 and f in wanted:
   i=W["u16"](b);key=f"{f}-{i}" if f in (316,386,542,776,937) else f
   assert b[2:]==bytes.fromhex(SOUND_INFO.get(key,ENVELOPES.get(key,AIR_TRIMS.get(key,"00"))));cues[key]=i
  tags.append((k,b))
  if k==1:
   assert f not in wanted or not filtered
   f+=1
 assert f==1109 and cues=={f:i for c in sounds.values() for f,i in c.items()}
 states=J["tracked_frames"](tags,wanted);rows={};children={};leaves=set()
 for f,(label,slots) in states.items():
  visual=[];marks={}
  for depth,(sym,mat,name,color) in sorted(slots.items()):
   if name:
    assert name in ("AImain","bdmn","k1atm","k2atm","k3atm","kj10atm","kj1atm","kj21atm","kj2atm","zh1atm","zh2atm","zh3atm","tkatm","tzatm","sh1atm","sh12atm","sh2atm","sh22atm","bs10atm","bsatm","bs1atm","sbsatm","cbs1atm","cbs2atm","cbsatm")
    if name=="AImain":assert sym==3
    else:assert sym==2;marks[name]=mat
    continue
   if sym==458:
    assert color==((256,256,256,0),(0,0,0,0)) and (936<=f<=1062 or super_bisha_only and 741<=f<=777);continue
   if up_only and sym in (239,243):
    assert f in (289,290,291) and color==((0,0,0,256),(255,255,255,0))
   elif super_bisha_only and (f,sym) in ((776,510),(777,514),(778,466),(779,517)):
    assert color==((256,256,256,205),(0,0,0,0))
   else:assert color==J["COLOR_IDENTITY"]
   visual.append([sym,mat,205/256] if super_bisha_only and color[0][3]==205 else [sym,mat])
   if sym not in children:
    if sym in NESTED:
     clip=g(39,sym);count=W["u16"](clip,2);assert count==NESTED[sym]
     anim=[]
     for lab,layer in J["tracked_frames"](W["tags"](clip,4),set(range(1,count+1))).values():
      if sym==417 and not layer:
       assert len(anim)>=6 and lab==("stop" if len(anim)==6 else None);anim.append(None);continue
      assert lab is None and set(layer)=={1}
      leaf,cm,name,co=layer[1];assert name is None and co==J["COLOR_IDENTITY"]
      anim.append([leaf,cm])
    else:anim=[[sym,W["IDENTITY"]]]
    children[sym]=anim;leaves.update(c[0] for c in anim if c is not None)
  assert bool(visual)==(f not in (29,30,31)),f
  if super_bisha_only:rows[f]=[visual,marks.get("bdmn"),marks.get("cbs1atm") or marks.get("cbs2atm") or marks.get("cbsatm")];continue
  if upper_bisha_only:rows[f]=[visual,marks.get("bdmn"),marks.get("sbsatm")];continue
  if bisha_only:rows[f]=[visual,marks.get("bdmn"),marks.get("bsatm") or marks.get("bs1atm"),marks.get("bs10atm")];continue
  if throw2_only:rows[f]=[visual,marks.get("bdmn"),marks.get("sh2atm") or marks.get("sh22atm")];continue
  if throw1_only:rows[f]=[visual,marks.get("bdmn"),marks.get("sh1atm") or marks.get("sh12atm")];continue
  if upper_u_only:rows[f]=[visual,marks.get("bdmn"),marks.get("zh3atm")];continue
  if lower_u_only:rows[f]=[visual,marks.get("bdmn"),marks.get("zh2atm")];continue
  if ground_u_only:rows[f]=[visual,marks.get("bdmn"),marks.get("zh1atm")];continue
  if up_only:rows[f]=[visual,marks.get("bdmn"),marks.get("kj21atm") or marks.get("kj2atm")];continue
  if down_only:rows[f]=[visual,marks.get("bdmn"),marks.get("kj1atm"),marks.get("kj10atm")];continue
  rows[f]=[visual,marks.get("bdmn"),marks.get("tkatm" if f<105 else "tzatm") if air_only else marks.get("k2atm" if f<194 else "k3atm") if chain_only else marks.get("k1atm")]
 if super_bisha_only:
  assert all(rows[f][1]==(None if f<779 else (23976,0,0,67456,-146,-365)) for f in SUPER_BISHA)
  assert {f:rows[f][2] for f in SUPER_BISHA if rows[f][2]}=={**dict.fromkeys((741,742),(0,-57479,125302,0,30,380)),**dict.fromkeys(range(744,770),(0,-213551,355934,0,-1839,1475)),**dict.fromkeys((776,777),(0,-205704,396644,0,-2276,1573))}
  assert not any(k==76 and b"bsface1" in b for k,b in root)
 elif upper_bisha_only:
  assert all(rows[f][1]==(None if f<639 else (25940,0,0,67456,-46,-385)) for f in UPPER_BISHA)
  assert {f:rows[f][2] for f in UPPER_BISHA if rows[f][2]}==dict.fromkeys((644,645),(0,-42988,1585510,0,-10321,401))
  assert not any(k==76 and b"bsface1" in b for k,b in root)
 elif bisha_only:
  assert all(rows[f][1]==((28406,0,0,72356,-365,-416) if f<523 else None if f<542 else (26443,0,0,67456,-105,-385)) for f in BISHA)
  assert {f:rows[f][3] for f in BISHA if rows[f][3]}==dict.fromkeys(range(542,555),(91835,0,0,104908,-758,-739))
  assert {f:rows[f][2] for f in BISHA if rows[f][2]}==dict.fromkeys([f for start in range(558,599,5) for f in (start,start+1)],(198732,0,0,104827,-3988,-808))
  assert not any(k==76 and b"bsface1" in b for k,b in root)
 elif throw2_only:
  assert all(rows[f][1]==(26463,0,0,72356,105,-416) for f in THROW2)
  assert {f:rows[f][2] for f in THROW2 if rows[f][2]}=={**dict.fromkeys((489,490),(27488,0,0,69363,240,-458)),**dict.fromkeys((495,496),(39952,0,0,92090,291,-759))}
 elif throw1_only:
  assert all(rows[f][1]==(26463,0,0,72356,105,-416) for f in THROW1)
  assert {f:rows[f][2] for f in THROW1 if rows[f][2]}=={**dict.fromkeys((472,473),(28737,0,0,62277,202,-396)),**dict.fromkeys((477,478),(63745,0,0,47068,-94,-368))}
 elif upper_u_only:
  assert all(rows[f][1]==(26463,0,0,72356,-295 if f<450 else 105,-416) for f in UPPER_U)
  assert {f:rows[f][2] for f in UPPER_U if rows[f][2]}==dict.fromkeys(range(452,455),(40039,0,0,92544,228,-719))
 elif lower_u_only:
  assert all(rows[f][1]==(26463,0,0,72356,-295,-416) for f in LOWER_U)
  assert {f:rows[f][2] for f in LOWER_U if rows[f][2]}==dict.fromkeys(range(386,425),(211446,0,0,176630,-38,-1357))
 elif ground_u_only:
  assert all(rows[f][1]==(26463,0,0,72356,205 if f<353 else -295,-416) for f in GROUND_U)
  assert {f:rows[f][2] for f in GROUND_U if rows[f][2]}=={f:(90495,0,0,154559,x,-1324) for first,x in ((324,598),(327,2038),(330,3818),(333,6058)) for f in range(first,first+3)}
 elif up_only:
  assert all(rows[f][1]==(26463,0,0,72356,-295,-416) for f in UP)
  assert {f:rows[f][2] for f in UP if rows[f][2]}=={**dict.fromkeys((289,290),(56883,0,0,97204,300,-709)),**dict.fromkeys((298,299),(52688,0,0,71599,1,-415))}
 elif down_only:
  assert all(rows[f][1]==(26463,0,0,72356,-315 if f<223 else 305,-416) for f in DOWN)
  assert {f:rows[f][3] for f in DOWN if rows[f][3]}==dict.fromkeys(range(223,235),(95952,0,0,80640,-336,-497))
  assert {f:rows[f][2] for f in DOWN if rows[f][2]}=={**dict.fromkeys((235,236),(95952,0,0,80640,-336,-497)),**dict.fromkeys(range(237,245),(71920,0,0,213248,810,-2096))}
 elif chain_only:
  assert all(rows[f][1]==(26463,0,0,72356,-315,-416) for f in CHAIN)
  assert {f:rows[f][2] for f in CHAIN if rows[f][2]}=={**dict.fromkeys((176,177),(73292,0,0,27146,-110,-236)),**dict.fromkeys((197,198),(81526,0,0,173272,-470,-1462))}
 elif air_only:
  assert all(rows[f][1]==(26463,0,0,72356,-315,-416) for f in AIR)
  assert {f:rows[f][2] for f in AIR if rows[f][2]}=={
   **dict.fromkeys(range(83,90),(80688,0,0,133860,-692,-713)),
   **dict.fromkeys(range(110,127),(43052,0,0,62992,-129,-564)),
   **dict.fromkeys((128,129),(139400,0,0,110519,-348,-856))}
 else:
  assert [f for f in sorted(wanted) if rows[f][2]]==[158,159]
  assert rows[158][2]==rows[159][2]==(44876,0,0,31066,-14,-277)
  assert all(rows[f][1]==(26463,0,0,72356,-315,-416) for f in {1,*range(10,21),*range(43,68),*range(156,171),828,845})
  assert all(rows[f][1] is None for f in range(27,34))
 rasters={}
 with TemporaryDirectory() as tmp:
  t=Path(tmp);ids=",".join(map(str,sorted(leaves)))
  for fmt in ("png","svg"):T["ffdec"](jar,source,t/fmt,None,ids,"shape",fmt)
  for i in sorted(leaves):
   shape=[b for k,b in root if k in (2,22,32,83) and W["u16"](b)==i];assert len(shape)==1
   l,r,top,bot=W["rect"](shape[0],2)[0]
   assert T["translated_origin"](next((t/"svg").rglob(f"{i}.svg")))==(-l/20,-top/20)
   im=Image.open(next((t/"png").rglob(f"{i}.png"))).convert("RGBA");assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
   pixels=im.tobytes()
   if up_only and i in (239,243):
    tinted=bytearray(pixels)
    for k in range(0,len(tinted),4):tinted[k:k+3]=b"\xff\xff\xff" if tinted[k+3] else b"\0\0\0"
    pixels=bytes(tinted)
   rasters[i]=(*im.size,pixels,None,(l,top))
 for group,frames in groups.items():
  dest=out/("stock-kenshin-"+group);dest.mkdir(parents=True)
  used={layer[0] for f in frames for layer in rows[f][0]};used_leaves={c[0] for s in used for c in children[s] if c is not None};tiles={l:rasters[l] for l in sorted(used_leaves)}
  png,width,height,rects=W["build_atlas"](tiles);(dest/"actor.png").write_bytes(png)
  cells={l:[*rects[l],xy[0]/20,xy[1]/20] for l,(_,_,_,_,xy) in tiles.items()}
  faces={};audio={}
  if group=="motion":
   for role,field in (("small","url"),("big","big_url"),("bar","bar_url"),("win","win_url")):
    src=fighter.find("face").get(field);raw=(assets.parent/src).read_bytes();im=Image.open(io.BytesIO(raw));path=Path(src).name.replace("_","-");(dest/path).write_bytes(raw)
    faces[role]=dict(path=path,source=src,width=im.width,height=im.height,sha256=W["sha"](raw))
  for key,i in {**sounds[group],**(VOICES if group=="encounter" else {})}.items():audio[key]=sound(g,key,i,dest/f"sound-{i}.wav")
  m=dict(schema="kenshin-"+group+"/v1",actor=618,source=PIN,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},children={s:children[s] for s in sorted(used)},
         cells=cells,faces=faces,audio=audio,**({"voiceRoles":VOICE_ROLES} if group=="encounter" else {}),**({"blends":{"417":"screen"},"faceSource":None} if group=="bisha" else {"faceSource":None} if group in ("upper-bisha","super-bisha") else {}),atlas=dict(path="actor.png",width=width,height=height,sha256=W["sha"](png)))
  b=(json.dumps(m,separators=(",",":"))+"\n").encode();(dest/"manifest.json").write_bytes(b);print(group,W["sha"](b),len(b),len(png),flush=True)
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for field in ("assets","jar","out"):p.add_argument(field,type=Path)
 mode=p.add_mutually_exclusive_group();mode.add_argument("--air-only",action="store_true");mode.add_argument("--chain-only",action="store_true");mode.add_argument("--down-only",action="store_true");mode.add_argument("--up-only",action="store_true");mode.add_argument("--ground-u-only",action="store_true");mode.add_argument("--lower-u-only",action="store_true");mode.add_argument("--upper-u-only",action="store_true");mode.add_argument("--throw1-only",action="store_true");mode.add_argument("--throw2-only",action="store_true");mode.add_argument("--bisha-only",action="store_true");mode.add_argument("--upper-bisha-only",action="store_true");mode.add_argument("--super-bisha-only",action="store_true")
 a=p.parse_args();export(a.assets,a.jar,a.out,a.air_only,a.chain_only,a.down_only,a.up_only,a.ground_u_only,a.lower_u_only,a.upper_u_only,a.throw1_only,a.throw2_only,a.bisha_only,a.upper_bisha_only,a.super_bisha_only)
