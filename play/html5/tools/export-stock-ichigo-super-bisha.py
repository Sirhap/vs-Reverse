#!/usr/bin/env python3
"""Extract the original #642 超必杀: #431 beam assembly, #440 underlay, bsface2 and clipped voices."""
import argparse,io,json,runpy,struct,subprocess,tempfile,wave
from pathlib import Path
from PIL import Image
A=runpy.run_path(str(Path(__file__).with_name('export-stock-ichigo-ground-bisha.py')))
W,T,J=A['W'],A['T'],A['J']
def export(source,jar,out):
 raw=source.read_bytes();assert W['sha'](raw)==A['SOURCE'] and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
 root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i)
 assert W['frame_states'](root,2)[1][1]=={1:(642,A['OUTER'],'mc')} and any(k==76 and b'\x0c\0bsface2\0' in b for k,b in root)
 actor=list(W['tags'](g(39,642),4));f=1;cues={}
 for k,b in actor:
  if k==15 and 671<=f<728:cues[f]=(W['u16'](b),b[2:].hex())
  if k==1:f+=1
 assert cues=={675:(410,'0242790100'),695:(432,'02a4f30000')}
 m={n:{} for n in ['rows','bodies','hit','flash','underlay','overlay','audio']};leaves=set()
 for f,(lab,slots) in J['tracked_frames'](actor,set(range(671,728))).items():
  exp={1,23}|({37} if f<673 else {52} if f>=691 else set())|({50} if 695<=f<=716 else set())|({25} if 695<=f<=720 else set())|({24} if 701<=f<=712 else set())
  assert set(slots)==exp and lab==('超必杀' if f==671 else None) and slots[23][3]==J['COLOR_IDENTITY']
  m['rows'][f]=slots[23][:2];leaves.add(slots[23][0])
  for dep,k,name in [(37,'bodies','bdmn'),(52,'bodies','bdmn'),(50,'hit','cbsatm')]:
   if dep in slots:assert slots[dep][0]==16 and slots[dep][2]==name;m[k][f]=slots[dep][1]
  if 24 in slots:assert slots[24][0]==440 and slots[24][3]==J['COLOR_IDENTITY'];leaves.add(440);m['underlay'][f]=slots[24][:2]
  if 25 in slots:
   id,mat,name,col=slots[25];assert id==431 and name==None and col[1]==(0,0,0,0) and col[0][:3]==(256,256,256)
   m['flash'][f]=[mat,col[0][3]]
 get=lambda i,n:J['tracked_frames'](W['tags'](g(39,i),4),set(range(1,n+1)))
 holder=get(431,1)[1][1];child=get(378,2);alphas=[256,205,154,102,51,256,256,256,205,205,154,154,102,51,51]
 assert sorted(holder)==[1,2,3,4,5,6,8,10,12,14,16,18,20,22,24] and W['rect'](g(32,15),2)[0]==(0,1319,0,810)
 for f in [1,2]:
  layers=[]
  for index,(_,v) in enumerate(sorted(holder.items())):
   id,mat,name,col=v;assert id==(339 if index<5 else 378) and col==((256,256,256,alphas[index]),(0,0,0,0))
   sub=child[f][1][1];assert sub[0]==377;leaf=339 if id==339 else 377;leaves.add(leaf)
   layers.append([leaf,mat,sub[1] if id==378 else None,alphas[index]])
  m['overlay'][f]=layers
 out.mkdir(parents=True,exist_ok=True)
 with tempfile.TemporaryDirectory() as temp:
  tmp=Path(temp);rasters=A['rasterize'](source,jar,g,leaves,tmp);T['ffdec'](jar,source,tmp/'face',None,'12','image','png')
  face=next((tmp/'face').rglob('*.png')).read_bytes();assert Image.open(io.BytesIO(face)).size==(169,120);(out/'face.png').write_bytes(face)
  m['face']=dict(path='face.png',size=len(face),sha256=W['sha'](face),symbol=12)
 png,w,h,rects=W['build_atlas'](rasters);(out/'super.png').write_bytes(png);m['cells']={i:[*rects[i],xy[0]/20,xy[1]/20] for i,(_,_,_,_,xy) in rasters.items()}
 for i,n in [(410,48289),(432,31186)]:
  b=g(14,i);assert b[2]==42 and struct.unpack_from('<Ih',b,3)==(n,1633)
  pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=b[9:],capture_output=True,check=True).stdout
  data=pcm[3266:(1633+n)*2];assert len(data)==2*n;buf=io.BytesIO()
  with wave.open(buf,'wb') as v:v.setparams((1,2,22050,0,'NONE','not compressed'));v.writeframes(data)
  data=buf.getvalue();p=f'sound-{i}.wav';(out/p).write_bytes(data);m['audio'][i]=dict(path=p,size=len(data),samples=n,sha256=W['sha'](data))
 m.update(schema='ichigo-super-bisha/v1',source=A['SOURCE'],actor=642,outer=A['OUTER'],atlas=dict(path='super.png',width=w,height=h,size=len(png),sha256=W['sha'](png)))
 raw=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(raw);print(W['sha'](raw),w,h,len(leaves))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for n in ['source','jar','out']:p.add_argument(n,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
