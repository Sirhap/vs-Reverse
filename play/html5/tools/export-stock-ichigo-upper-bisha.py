#!/usr/bin/env python3
"""Exact F2#642 上必杀: source upper body + marker and six real overlay placements."""
import argparse,json,runpy,tempfile
from pathlib import Path
A=runpy.run_path(str(Path(__file__).with_name('export-stock-ichigo-ground-bisha.py')))
W,T,J=A['W'],A['T'],A['J']
def export(source,jar,out):
 raw=source.read_bytes();assert W['sha'](raw)==A['SOURCE'] and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
 root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i)
 assert W['frame_states'](root,2)[1][1]=={1:(642,A['OUTER'],'mc')}
 actor=list(W['tags'](g(39,642),4));leaves=set();rows={};bodies={};hit={};flash={};colors=J['COLOR_IDENTITY']
 f=1;cues={}
 for k,b in actor:
  if k==15 and 617<=f<=660:cues[f]=(W['u16'](b),b[2:].hex())
  if k==1:f+=1
 assert cues=={635:(329,'00'),636:(341,'02faa80000')}
 for f,(label,m) in J['tracked_frames'](actor,set(range(617,661))).items():
  assert label==('上必杀' if f==617 else None)
  expected={1,23}|({28} if f<619 else {37} if f>=632 else set())|({24} if 637<=f<=657 else set())|({35} if 637<=f<=650 else set())
  assert set(m)==expected and m[1][2]=='AImain' and m[23][3]==colors
  rows[f]=m[23][:2];leaves.add(m[23][0]);body=m.get(28,m.get(37))
  if body:assert body[0]==16 and body[2]=='bdmn';bodies[f]=body[1]
  if 24 in m:
   alpha=[213,171,128,85,43,0][f-652] if f>=652 else 256;assert m[24][0]==379 and m[24][3]==((256,256,256,alpha),(0,0,0,0));flash[f]=[m[24][1],alpha]
  if 35 in m:assert m[35][0]==16 and m[35][2]=='sbsatm';hit[f]=m[35][1]
 assert W['rect'](g(32,15),2)[0]==(0,1319,0,810) and W['frame_states'](W['tags'](g(39,16),4),1)[0][1]=={1:(15,W['IDENTITY'],None)}
 get=lambda id,n:J['tracked_frames'](W['tags'](g(39,id),4),set(range(1,n+1)))
 holder=get(379,1)[1][1];child=get(378,2);assert sorted(holder)==[1,2,4,6,8,10]
 overlay={}
 for f in (1,2):
  shape=child[f][1][1];assert shape[0]==377 and shape[3]==colors;layers=[]
  for d,(id,m,name,color) in sorted(holder.items()):
   assert id==(339 if d==1 else 378) and color[0]==(256,256,256,256 if d==1 else 205) and color[1]==(0,0,0,0)
   leaf=339 if d==1 else 377;leaves.add(leaf)
   layers.append([leaf,m,None if d==1 else shape[1],color[0][3]])
  overlay[f]=layers
 with tempfile.TemporaryDirectory() as temp:rasters=A['rasterize'](source,jar,g,leaves,Path(temp))
 png,w,h,rects=W['build_atlas'](rasters);out.mkdir(parents=True,exist_ok=True);(out/'upper.png').write_bytes(png)
 cells={i:[*rects[i],xy[0]/20,xy[1]/20] for i,(_,_,_,_,xy) in rasters.items()}
 data=(json.dumps(dict(schema='ichigo-upper-bisha/v1',source=A['SOURCE'],actor=642,outer=A['OUTER'],rows=rows,bodies=bodies,hit=hit,overlay=overlay,flash=flash,cells=cells,
  atlas=dict(path='upper.png',width=w,height=h,size=len(png),sha256=W['sha'](png))),separators=(',',':'))+'\n').encode()
 (out/'manifest.json').write_bytes(data);print(W['sha'](data),w,h,len(leaves))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for n in ['source','jar','out']:p.add_argument(n,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
