#!/usr/bin/env python3
"""Offline authentic ICE #765, special #48 and sound #13 from canonical effect.swf."""
import argparse,json,runpy,struct,tempfile,zlib
from pathlib import Path
from PIL import Image
N=runpy.run_path(str(Path(__file__).with_name("export-naruto-first-j-effects.py")))
T=runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
S=N["swf"];J=T["_SPRITES"]
SOUND=("ice-hit.wav",22050,32128,1671,0x2a,2,59,"d1213ea90e6281b2ae3355ef80880891e27c5957a531ba321bcc996734b76cd3")
FIRE_SOUND=("fire-hit.wav",22050,51350,1671,0x2a,2,94,"de25e13cf0fa75764774917d9c13624064d95951e9e5884713b61eedce352db4")
SHOCK_SOUND=("shock-hit.wav",22050,17792,1671,0x2a,2,36,"f35a5f0ca6104164f1ac6672777e47677f2fd365e5063402ddb486ed4f177bf1")
def export(effect,jar,out,preset="ice"):
 configs={
  "ice":(((765,"XG_ice",11),(48,"xg_ice_ing",26)),{5:"loop",6:"finish"},13,SOUND,"snd_hit_ice","bvn33-stock-rukia-ice/v1"),
  "fire":(((825,"XG_fire",23),(73,"xg_fire_ing",25)),{12:"loop",13:"finish"},15,FIRE_SOUND,"snd_hit_fire","bvn33-stock-rukia-fire/v1"),
  "shock":(((701,"XG_leidian",12),(131,"xg_dian_ing",21)),{6:"loop",7:"finish"},11,SHOCK_SOUND,"snd_hit_dian","bvn33-stock-shock/v1"),
 }
 symbols,loopLabels,soundId,sound,soundClass,schema=configs[preset];loopId=symbols[1][0]
 if out.exists() or out.resolve().is_relative_to(Path(__file__).resolve().parents[3]) or S.sha(jar.read_bytes())!=T["FFDEC_SHA"]:raise ValueError("private output / FFDec pin")
 raw,body,items=N["read_source"](effect,N["EFFECT_SHA"]);out.mkdir();assets={}
 for ident,name,count in symbols:
  if N["find_class"](items,ident)!=name:raise ValueError("ice symbol identity")
  sprite,start,end=S.definition(items,39,ident)
  if struct.unpack_from("<HH",sprite)!=(ident,count):raise ValueError("ice root length")
  f=1;state=None;rows=[];labels={}
  for k,p,*_ in S.tags(sprite,4):
   if k==26:
    flags=p[0]
    if S.u16(p,1)!=1:raise ValueError("ice layer")
    if flags in (6,7,14,15):state=bytes([flags&~1])+p[1:]
    elif flags==3:state=state[:3]+p[3:]+state[5:]
    elif flags==9:
     _,off=J["matrix"](state,5);state=bytes([state[0]|8])+state[1:off]+p[3:]
    else:raise ValueError("ice placement flags")
   elif k==28:state=None
   elif k==43:labels[f]=p.rstrip(b"\0").decode()
   elif k==1:rows.append(state);f+=1
   elif k not in (0,45):raise ValueError("unexpected ice timeline tags")
  if len(rows)!=count or labels!=(loopLabels if ident==loopId else {}):raise ValueError("ice frames/labels")
  unique=list(dict.fromkeys(x for x in rows[:-1] if x));cells=[];rasters=[]
  with tempfile.TemporaryDirectory() as d:
   root=Path(d)
   for i,row in enumerate(unique):
    bound=S.affine_bounds(items,[row]);x,y,w,h=bound;w,h=int(w),int(h)
    clip=struct.pack("<HH",ident,1)+S.raw_tag(26,row)+S.raw_tag(1)+S.raw_tag(0)
    data=body[:start]+S.raw_tag(39,clip)+body[end:];source=root/f"f{i}.swf";source.write_bytes(raw[:4]+struct.pack("<I",len(data)+8)+zlib.compress(data))
    target=root/f"f{i}";T["ffdec"](jar,source,target,f"{ident}:1",str(ident),"sprite","png")
    with Image.open(next(target.rglob("*.png"))) as image:
     if image.mode!="RGBA" or image.width not in (w,w+1) or image.height not in (h,h+1):raise ValueError("ice raster footprint")
     rasters.append(image.crop((0,0,w,h)))
    cells.append(dict(width=w,height=h,x=x,y=y))
  atlas=Image.new("RGBA",(max(c["width"] for c in cells)+2,sum(c["height"]+2 for c in cells)));sy=1
  for c,image in zip(cells,rasters):c.update(sx=1,sy=sy);atlas.paste(image,(1,sy));sy+=c["height"]+2
  png=out/f"{preset}-{ident}.png";atlas.save(png,compress_level=9)
  assets[str(ident)]=dict(symbol=ident,sourceFrames=count,labels=labels,file=png.name,width=atlas.width,height=atlas.height,sha256=S.sha(png.read_bytes()),cells=cells,cache=[unique.index(r) if r else None for r in rows[:-1]])
 if N["find_class"](items,soundId)!=soundClass:raise ValueError("ice sound")
 N["AUDIO"][soundId]=sound;cue=N["write_wave"](out,soundId,N["read_sound"](items,soundId),"ffmpeg")
 file=out/"manifest.json";file.write_text(json.dumps(dict(schema=schema,sourceSha256=N["EFFECT_SHA"],assets=assets,audio=cue),indent=2)+"\n")
 print(S.sha(file.read_bytes()))
if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__);p.add_argument("effect",type=Path);p.add_argument("jar",type=Path);p.add_argument("out",type=Path);p.add_argument("--preset",choices=("ice","fire","shock"),default="ice");a=p.parse_args();export(a.effect,a.jar,a.out,a.preset)
