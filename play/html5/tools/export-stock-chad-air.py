#!/usr/bin/env python3
"""Export source F2 #541 reachable air J, air U and floor-triggered follow-up."""
import argparse,json,math,runpy,subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
R=runpy.run_path(str(Path(__file__).with_name('export-stock-chad.py')))
W,T,J=R['W'],R['T'],R['J']
FRAMES=set(range(80,98))|set(range(108,147))
BODY_J=(18563,0,0,100630,-211,-740)
BODY_U=(25480,0,0,72356,-246,-416)
SPOTS={f:(name,m) for fs,name,m in [((86,87),'tkatm',(113340,0,0,149286,-209,-131)),(range(113,121),'tz1atm',(54990,0,0,79691,-346,-247)),(range(123,126),'tzatm',(131000,0,0,86107,-688,-558))] for f in fs}
CUES={82:'380000',83:'3900080100000000914fb950',112:'500000',113:'560000',122:'5d00080100000000453e6c3f'}
def export(source,jar,out):
 raw=source.read_bytes();assert W['sha'](raw)==R['SHA'] and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
 root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i)
 assert W['frame_states'](root,2)[1][1]=={1:(541,R['OUTER'],'mc')}
 assert W['frame_states'](W['tags'](g(39,4),4),1)[0][1]=={1:(3,W['IDENTITY'],None)}
 assert W['rect'](g(32,3),2)[0]==(0,1319,0,810)
 frames=[];f=1;filtered=set();sounds={}
 for k,b in W['tags'](g(39,541),4):
  if k in (26,70):
   flag=b[0];dep=W['u16'](b,1 if k==26 else 2);n=3 if k==26 else 4
   if flag&2:n+=2
   if flag&4:_,n=J['matrix'](b,n)
   if flag&8:_,n=J['color_transform'](b,n)
   if flag&16:n+=2
   if flag&32:n=b.index(0,n)+1
   if flag&2 and not flag&1:filtered.discard(dep)
   if k==70 or flag&64:
    filtered.add(dep)
    if flag&64:flag&=~64
    k,b=26,bytes([flag])+b[2:n] if k==70 else bytes([flag])+b[1:n]
  elif k==28:filtered.discard(W['u16'](b))
  if k in (15,89) and f in FRAMES:assert k==15 and f not in sounds;sounds[f]=b.hex()
  frames.append((k,b))
  if k==1:
   assert f not in FRAMES or not filtered
   f+=1
 assert sounds==CUES
 states=J['tracked_frames'](frames,FRAMES);children={};rows={};leaves=set()
 for f,(label,slots) in states.items():
  assert label=={80:'跳砍',108:'跳招',121:'跳招2'}.get(f)
  visuals=[];markers={}
  for sym,mat,name,color in [s for _,s in sorted(slots.items())]:
   assert color==J['COLOR_IDENTITY']
   if name:
    if name!='AImain':assert sym==4;markers[name]=mat
   else:
    visuals.append([sym,mat,256])
    if sym not in children:
     if sym==85:
      s=g(39,sym);assert W['u16'](s,2)==4;anim=[]
      for _,layer in J['tracked_frames'](W['tags'](s,4),set(range(1,5))).values():
       assert set(layer)=={1};leaf,cm,n,c=layer[1];assert n is None and c==J['COLOR_IDENTITY'];anim.append([leaf,cm])
     else:anim=[[sym,W['IDENTITY']]]
     children[sym]=anim;leaves.update(leaf for leaf,_ in anim)
  body=BODY_J if f<108 else BODY_U;spot=SPOTS.get(f)
  assert markers==dict(bdmn=body,**({spot[0]:spot[1]} if spot else {}))
  rows[f]=[visuals,body,spot[1] if spot else None]
 rasters={}
 with TemporaryDirectory() as td:
  tmp=Path(td);ids=','.join(map(str,sorted(leaves)))
  for fmt in ('svg','png'):
   p=subprocess.run(['java','-Djava.awt.headless=true','-Xmx480m','-jar',str(jar),'-selectid',ids,'-zoom','1','-format','shape:'+fmt,'-export','shape',str(tmp/fmt),str(source)],capture_output=True,check=True,timeout=180)
   assert b'Export finished.' in p.stdout
  for i in sorted(leaves):
   l,r,t,b=W['rect'](g(2,i),2)[0]
   assert T['translated_origin'](next((tmp/'svg').rglob(f'{i}.svg')))==(-l/20,-t/20)
   im=Image.open(next((tmp/'png').rglob(f'{i}.png'))).convert('RGBA')
   assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
   rasters[i]=(*im.size,im.tobytes(),None,(l,t))
 out.mkdir(parents=True,exist_ok=True);png,w,h,rects=W['build_atlas'](rasters);(out/'actor.png').write_bytes(png)
 def tint(raw):
  a=bytearray(raw)
  for i in range(0,len(a),4):
   if a[i+3]:a[i]=min(255,a[i]+100);a[i+2]=max(0,a[i+2]-100)
  return bytes(a)
 shadow,sw,sh,srects=W['build_atlas']({k:(iw,ih,tint(px),i,origin) for k,(iw,ih,px,i,origin) in rasters.items()})
 assert (sw,sh,srects)==(w,h,rects);(out/'shadow.png').write_bytes(shadow)
 audio={}
 for f,folder,sf,id in [(82,'j234',225,56),(83,'j234',2251,57),(112,'ground-u',320,80),(113,'ground-u',321,86)]:
  base=out.parent/('stock-chad-'+folder);src=json.loads((base/'manifest.json').read_bytes())['audio'][str(sf)]
  assert src['id']==id and W['sha']((base/src['path']).read_bytes())==src['sha256']
  audio[f]={**src,'path':'../stock-chad-'+folder+'/'+src['path']}
 audio[122]={**R['decode_sound'](g,93,out/'sound-93.wav'),'levels':[15941,16236]}
 cells={i:[*rects[i],xy[0]/20,xy[1]/20] for i,(_,_,_,_,xy) in rasters.items()}
 m=dict(schema='chad-air/v1',actor=541,source=R['SHA'],outer=R['OUTER'],rows=rows,children=children,cells=cells,faces={},voices={},audio=audio,
  atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)),shadow=dict(path='shadow.png',width=w,height=h,sha256=W['sha'](shadow),offset=[100,0,-100]))
 data=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data)
 print(W['sha'](data),len(data),w,h,len(png),len(shadow),flush=True)
if __name__=='__main__':
 p=argparse.ArgumentParser()
 for k in ('source','jar','out'):p.add_argument(k,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
