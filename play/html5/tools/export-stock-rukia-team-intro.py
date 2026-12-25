#!/usr/bin/env python3
"""Recover the independently selected F2/F3 Rukia opening cels and actual cues."""
import argparse,io,json,math,runpy,struct,subprocess,tempfile,wave
from pathlib import Path
from PIL import Image
V=runpy.run_path(str(Path(__file__).with_name("export-stock-winner-actors.py")))
J=V["_j"]; S=runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))["_SPRITES"]
sha=V["sha"]; PIN="2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a"
OUTER=(65536,0,0,65536,-11,-474)
FORMS={"rukia":(2,499,6,936,997,()),"rukia_shijie":(3,952,500,1035,1096,((1037,"4a0103c07d0000f7f80100"),(1037,"8b0200")))}
AUDIO={330:(22050,107893,1633,"1189d62be7f6b7c967f212ce713e4d7f5a05cb84946b4c0d9625152c73136095"),651:(11025,13205,1633,"3544681f9ef0a8e38bcd655be8bcf10f5b47c96d70257665ddd2cd6dd22b64d9")}
def export(swf,jar,out):
 raw=swf.read_bytes();assert sha(raw)==PIN and sha(jar.read_bytes())==V["FFDEC_SHA"]
 root=J["load_timeline"](raw);get=lambda k,n:J["definition"](root,k,n)
 forms={};bounds={}
 for name,(rf,actor,ai,first,idle,expected) in FORMS.items():
  assert J["frame_states"](root,rf)[rf-1][1]=={1:(actor,OUTER,"mc")}
  tags=[];f=1;filtered=set();cues=[]
  for k,b in J["tags"](get(39,actor),4):
   if k in (26,70):
    flag=b[0];depth=J["u16"](b,1 if k==26 else 2);at=3 if k==26 else 4
    if flag&2:at+=2
    if flag&4:_,at=S["matrix"](b,at)
    if flag&8:_,at=S["color_transform"](b,at)
    if flag&16:at+=2
    if flag&32:at=b.index(0,at)+1
    if flag&2 and not flag&1:filtered.discard(depth)
    if k==70 or flag&64:
     filtered.add(depth)
     if flag&64:flag&=~64
     k,b=26,bytes([flag])+b[2:at] if k==70 else bytes([flag])+b[1:at]
   elif k==28:filtered.discard(J["u16"](b))
   if first<=f<idle and k in (15,18,19,45,89):
    assert k==15;cues.append((f,b.hex()))
   tags.append((k,b))
   if k==1:
    assert f not in range(first,idle) or not filtered
    f+=1
  assert tuple(cues)==expected
  frames={}
  for f,(label,slots) in S["tracked_frames"](tags,set(range(first,idle))).items():
   assert label==("开场" if f==first else None) and slots.pop(1)==(ai,(65536,0,0,65536,10,9),"AImain",V["COLOR_ID"])
   assert set(slots)==({23,24} if name=="rukia_shijie" and f<1051 else {23})
   rows=[]
   for depth,(sym,matrix,nam,col) in sorted(slots.items()):
    assert not nam and col==V["COLOR_ID"] and matrix[1:3]==(0,0)
    bounds[sym]=J["rect"](get(2,sym),2)[0];rows.append([sym,*matrix])
   frames[f]=rows
  forms[name]={"root":rf,"actor":actor,"first":first,"idle":idle,"frames":frames,"cues":{}}
  for frame,data in cues:
   b=bytes.fromhex(data);i=J["u16"](b);opts=b[2];assert opts in (0,3)
   # Preserve the original timing in 44.1 kHz units, including an odd endpoint.
   forms[name]["cues"].setdefault(frame,[]).append([i,*struct.unpack_from("<II",b,3)] if opts else [i,0,None])
  # AImain declares a zero-sample stream header but contains no audio data.
  assert [(kind,b.hex()) for kind,b in J["tags"](get(39,ai),4) if kind in (15,18,19,45,89)]==[(45,"2b000000")]
 assert len(forms["rukia"]["frames"])==len(forms["rukia_shijie"]["frames"])==61
 leaves={}
 with tempfile.TemporaryDirectory() as td:
  d=Path(td);pngs=V["render_shapes"](jar,swf,bounds,d/"png","png");svgs=V["render_shapes"](jar,swf,bounds,d/"svg","svg")
  for sid,box in bounds.items():
   V["checked_svg"](svgs[sid],box);l,r,t,b=box
   im=Image.open(pngs[sid]).convert("RGBA");assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20)) and im.getchannel("A").getbbox()
   leaves[sid]=(*im.size,im.tobytes(),None,(l,t))
 png,w,h,coords=J["build_atlas"](leaves);out.mkdir()
 (out/"actor.png").write_bytes(png)
 cells={s:[*coords[s],leaves[s][-1][0]/20,leaves[s][-1][1]/20,sha(leaves[s][2])] for s in bounds}
 audio={}
 for sid,(hz,n,seek,pin) in AUDIO.items():
  raw=get(14,sid);assert raw[2]>>4==2 and (5512,11025,22050,44100)[raw[2]>>2&3]==hz and raw[2]&1==0 and struct.unpack_from("<Ih",raw,3)==(n,seek) and sha(raw[9:])==pin
  pcm=subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=raw[9:],capture_output=True,check=True).stdout[seek*2:(seek+n)*2]
  assert len(pcm)==n*2
  f=io.BytesIO()
  with wave.open(f,"wb") as wav:wav.setparams((1,2,hz,0,"NONE","not compressed"));wav.writeframes(pcm)
  b=f.getvalue();file=f"sound-{sid}.wav";(out/file).write_bytes(b);audio[sid]={"path":file,"rate":hz,"count":n,"bytes":len(b),"sha256":sha(b),"source":pin}
 m={"schema":"bvn33-rukia-team-intro/v1","source":PIN,"outer":OUTER,"forms":forms,"cells":cells,"audio":audio,"atlas":[w,h,len(png),sha(png)]}
 b=(json.dumps(m,ensure_ascii=False,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(b);print(sha(b),w,h,len(png),len(cells),{k:v["cues"] for k,v in forms.items()})
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for n in ("swf","jar","out"):p.add_argument(n,type=Path)
 a=p.parse_args();export(a.swf.resolve(),a.jar.resolve(),a.out)
