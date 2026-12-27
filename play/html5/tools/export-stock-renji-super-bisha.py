#!/usr/bin/env python3
"""Trace #696 true super bisha and rotated native attack markers."""
import argparse,json,math,runpy,subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
R=runpy.run_path(str(Path(__file__).with_name('export-stock-renji.py')))
W,T,J=R['W'],R['T'],R['J']
frames=set(range(798,1000));body=(20561,0,0,72356,-175,-416)
def export(source,jar,out):
 raw=source.read_bytes();assert W['sha'](raw)==R['SHA'] and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
 root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i)
 assert W['frame_states'](root,2)[1][1]=={1:(696,R['OUTER'],'mc')}
 tags=[];filtered=set();sounds={};f=1
 for k,b in W['tags'](g(39,696),4):
  if k in (26,70):
   flag=b[0];dep=W['u16'](b,1 if k==26 else 2);n=3 if k==26 else 4
   if flag&2:n+=2
   if flag&4:_,n=J['matrix'](b,n)
   if flag&8:_,n=J['color_transform'](b,n)
   if flag&16:n+=2
   if flag&32:n=b.index(0,n)+1
   if flag&2 and not flag&1:filtered.discard(dep)
   if k==70 or flag&64:
    filtered.add(dep);flag&=~64;k,b=26,bytes([flag])+b[(2 if k==70 else 1):n]
  if k==28:filtered.discard(W['u16'](b))
  if k in (15,89) and f in frames:assert k==15 and f not in sounds;sounds[f]=b.hex()
  tags.append((k,b))
  if k==1:
   assert f not in frames or not filtered
   f+=1
 assert sounds=={810:"bd0100",953:"f20100"}
 states=J['tracked_frames'](tags,frames);rows={};variants={};leaves=set()
 for f,(label,slots) in states.items():
  assert label==("超必杀" if f==798 else None)
  assert slots[1][0]==7 and slots[1][2]=="AImain"
  assert (slots.get(36)==(6,body,"bdmn",J["COLOR_IDENTITY"]))==(f<800)
  if f>=800:assert 36 not in slots
  hit=955<=f<=991
  layer=[]
  for dep,(sym,mat,name,color) in sorted(slots.items()):
   if name:continue
   mul,add=color
   assert color==J["COLOR_IDENTITY"] or f==982 and dep==22 and sym==542 and color==((0,0,0,256),(255,255,255,0))
   variant=(sym,mul[0],add[0]);key=variants.setdefault(variant,len(variants)+1)
   layer.append([key,mat,256]);leaves.add(sym)
  if hit:
   sym,mat,name,color=slots[24]
   assert sym==6 and name==("cbsatm" if f<=979 else "cbs2atm") and color==J["COLOR_IDENTITY"] and mat[0]==mat[3]==0
  else:assert not any(v[2] in ("cbsatm","cbs2atm") for v in slots.values())
  rows[f]=[layer,body if f<800 else None,slots[24][1] if hit else None]
 assert len(leaves)==81 and len(variants)==82
 rasters={}
 with TemporaryDirectory() as td:
  tmp=Path(td);ids=','.join(map(str,sorted(leaves)))
  for fmt in ('svg','png'):
   run=subprocess.run(['java','-Djava.awt.headless=true','-Xmx480m','-jar',str(jar),'-selectid',ids,'-zoom','1','-format','shape:'+fmt,'-export','shape',str(tmp/fmt),str(source)],capture_output=True,check=True,timeout=180)
   assert b'Export finished.' in run.stdout
  for i in sorted(leaves):
   l,r,t,b=W['rect'](g(2,i),2)[0]
   assert T['translated_origin'](next((tmp/'svg').rglob(f'{i}.svg')))==(-l/20,-t/20)
   im=Image.open(next((tmp/'png').rglob(f'{i}.png'))).convert('RGBA');assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
   for (sym,m,a),key in variants.items():
    if sym!=i:continue
    rgba=bytearray(im.tobytes())
    if (m,a)!=(256,0):
     for p in range(0,len(rgba),4):
      if rgba[p+3]:
       for c in range(3):rgba[p+c]=max(0,min(255,(rgba[p+c]*m)//256+a))
    rasters[key]=(*im.size,bytes(rgba),None,(l,t))
 png,w,h,rects=W['build_atlas'](rasters);out.mkdir(parents=True,exist_ok=True);(out/'actor.png').write_bytes(png)
 cells={i:[*rects[i],xy[0]/20,xy[1]/20] for i,(_,_,_,_,xy) in rasters.items()}
 audio={810:R['decode_sound'](g,445,out/'sound-445.wav'),953:R['decode_sound'](g,498,out/'sound-498.wav')}
 manifest=dict(schema='renji-super-bisha/v1',actor=696,source=R['SHA'],outer=R['OUTER'],rows=rows,children={i:[[i,W['IDENTITY']]] for i in sorted(rasters)},cells=cells,faces={},voices={},audio=audio,variants={key:v for v,key in variants.items()},atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
 data=(json.dumps(manifest,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data)
 print(W['sha'](data),len(data),w,h,len(png),audio)
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('jar',type=Path);p.add_argument('out',type=Path);a=p.parse_args();export(a.source,a.jar,a.out)
