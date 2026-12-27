#!/usr/bin/env python3
"""F2/#642 万解S sources only; reuse signed bsface3 and the F4 opening's exact #613 WAV."""
import argparse,json,runpy,tempfile
from pathlib import Path
A=runpy.run_path(str(Path(__file__).with_name('export-stock-ichigo-ground-bisha.py')))
W,T,J=A['W'],A['T'],A['J']
def export(source,jar,out):
 raw=source.read_bytes();assert W['sha'](raw)==A['SOURCE'] and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
 root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i);outer=W['frame_states'](root,4)
 assert outer[1][1][1]==(642,A['OUTER'],'mc') and outer[3][1][1]==(1855,A['OUTER'],'mc')
 assert any(k==76 and b'\x0b\0bsface3\0' in v for k,v in root)
 tags=list(W['tags'](g(39,642),4));f=1;sounds=[]
 for k,v in tags:
  if k==1:f+=1
  if k==15 and 1101<=f<=1125:sounds.append((f,W['u16'](v),v[2:]))
 assert sounds==[(1103,613,b'\0')]
 f=1;sounds=[]
 for k,v in W['tags'](g(39,1855),4):
  if k==1:f+=1
  if k==15 and 1048<=f<=1100:sounds.append((f,W['u16'](v),v[2:]))
 assert sounds==[(1049,613,b'\0')] and W['sha'](g(14,613)[9:])=='4fe8e8eceabc62849bed270239ca3fc0e19af9a57d1d3545e603170409f6a01b'
 rows={};leaves=set()
 for f,(lab,slots) in J['tracked_frames'](tags,set(range(1101,1126))).items():
  assert lab==('万解S' if f==1101 else None) and set(slots)==({1,23} if f<1104 or f==1125 else {1,23,24})
  rows[f]=[]
  for d,(leaf,mat,name,color) in sorted(slots.items()):
   if d==1:assert name=='AImain';continue
   assert name is None and color==J['COLOR_IDENTITY'];leaves.add(leaf);rows[f].append([leaf,mat,f])
 assert leaves=={312,615,617,619,621,623,625,627,629,631,633,635,637,639};out.mkdir(parents=True,exist_ok=True)
 with tempfile.TemporaryDirectory() as temp:
  tmp=Path(temp);rasters=A['rasterize'](source,jar,g,leaves,tmp);T['ffdec'](jar,source,tmp/'face',None,'11','image','png')
  face=next((tmp/'face').rglob('*.png')).read_bytes();assert W['sha'](face)=='ce29e1fef1868870999f337f412608ce5cfddf01570ac43e6e89b3afa13e20d5'
 png,w,h,rects=W['build_atlas'](rasters);(out/'transform.png').write_bytes(png)
 m=dict(schema='ichigo-half-transform/v1',source=A['SOURCE'],outer={642:A['OUTER']},rows={642:rows},clips={},audio={},face=dict(path='../stock-ichigo-bankai-transform/face.png',size=len(face),sha256=W['sha'](face),symbol=11),
  atlas=dict(path='transform.png',width=w,height=h,size=len(png),sha256=W['sha'](png)),cells={i:[*rects[i],xy[0]/20,xy[1]/20] for i,(_,_,_,_,xy) in rasters.items()})
 data=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data);print(W['sha'](data),w,h,len(leaves))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for k in ['source','jar','out']:p.add_argument(k,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
