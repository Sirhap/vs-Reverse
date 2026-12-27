#!/usr/bin/env python3
"""Stock neutral J+K: both original timelines, restored nested clips, portrait, two authored StartSounds."""
import argparse,io,json,runpy,struct,subprocess,tempfile,wave
from pathlib import Path
from PIL import Image
A=runpy.run_path(str(Path(__file__).with_name('export-stock-ichigo-ground-bisha.py')))
W,T,J=A['W'],A['T'],A['J']
def export(source,jar,out):
 raw=source.read_bytes();assert W['sha'](raw)==A['SOURCE'] and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
 root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i)
 actors=W['frame_states'](root,4);assert [r[1][1][0] for r in actors[1:]]==[642,1168,1855]
 assert any(k==76 and b'\x0b\0bsface3\0' in v for k,v in root)
 m=dict(schema='ichigo-bankai-transform/v1',source=A['SOURCE'],outer={},rows={},clips={},audio={});leaves=set()
 for id,n in [(612,4)]:
  b=g(39,id);assert W['u16'](b,2)==n
  steps=[]
  for _,(_,slots) in J['tracked_frames'](W['tags'](b,4),set(range(1,n+1))).items():
   assert set(slots)=={1};leaf,mat,name,color=slots[1];assert color==J['COLOR_IDENTITY'] and name is None
   steps.append((leaf,mat));leaves.add(leaf)
  m['clips'][id]=steps
 for outer,(id,first,last,cue) in enumerate([(642,1001,1091,(1009,601))],2):
  a=list(W['tags'](g(39,id),4));f=1;cues=[];labels={}
  for k,v in a:
   if k==43:labels[v.split(b'\0')[0].decode()]=f
   if k==15 and first<=f<=last:cues.append((f,W['u16'](v)));assert v[2:]==b'\0'
   if k==1:f+=1
  assert cues==[cue] and labels[('万解' if id==642 else '开场')]==first
  if id==642:assert labels['万解S']==1101 and '万解W' not in labels and '跳必杀' not in labels
  m['outer'][id]=actors[outer-1][1][1][1];m['rows'][id]={}
  prev={};ages={}
  for f,(_,slots) in J['tracked_frames'](a,set(range(first,last+1))).items():
   want=({1,23}|({24} if f>=1071 else set())) if id==642 else ({1,23}|({25} if f<=940 else set()))
   assert set(slots)==want
   row=[]
   for d,(leaf,mat,name,color) in sorted(slots.items()):
    if d==1:assert name=='AImain';continue
    assert color==J['COLOR_IDENTITY'] and name is None
    if prev.get(d)!=leaf:ages[d]=f
    if leaf not in m['clips']:leaves.add(leaf)
    row.append([leaf,mat,ages[d]]);prev[d]=leaf
   m['rows'][id][f]=row
 out.mkdir(parents=True,exist_ok=True)
 with tempfile.TemporaryDirectory() as temp:
  tmp=Path(temp);rasters=A['rasterize'](source,jar,g,leaves,tmp);T['ffdec'](jar,source,tmp/'face',None,'11','image','png')
  face=next((tmp/'face').rglob('*.png')).read_bytes();assert Image.open(io.BytesIO(face)).size==(169,120);(out/'face.png').write_bytes(face);m['face']=dict(path='face.png',size=len(face),sha256=W['sha'](face),symbol=11)
 png,w,h,rects=W['build_atlas'](rasters);(out/'transform.png').write_bytes(png)
 m['atlas']=dict(path='transform.png',width=w,height=h,size=len(png),sha256=W['sha'](png));m['cells']={i:[*rects[i],xy[0]/20,xy[1]/20] for i,(_,_,_,_,xy) in rasters.items()}
 for i,n in [(601,81489)]:
  b=g(14,i);assert b[2]==42 and struct.unpack_from('<Ih',b,3)==(n,1633)
  pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=b[9:],capture_output=True,check=True).stdout[3266:2*(1633+n)];assert len(pcm)==2*n
  buf=io.BytesIO()
  with wave.open(buf,'wb') as v:v.setparams((1,2,22050,0,'NONE','not compressed'));v.writeframes(pcm)
  b=buf.getvalue();p=f'sound-{i}.wav';(out/p).write_bytes(b);m['audio'][i]=dict(path=p,size=len(b),samples=n,sha256=W['sha'](b))
 data=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data);print(W['sha'](data),w,h,len(leaves))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for x in ['source','jar','out']:p.add_argument(x,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
