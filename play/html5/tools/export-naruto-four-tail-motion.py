#!/usr/bin/env python3
"""Ground idle/walk of naruto.swf outer F4, with its short original BDMN and six breathing shapes."""
import argparse,json,runpy
from pathlib import Path
HERE=Path(__file__).resolve().parent
S=runpy.run_path(str(HERE/'export-stock-first-j.py'));T=runpy.run_path(str(HERE/'export-stock-title-menu.py'))
def export(src,jar,out):
 raw=src.read_bytes();assert S['sha'](raw)==S['SOURCE']['naruto'][0] and S['sha'](jar.read_bytes())==T['FFDEC_SHA']
 root=S['load_timeline'](raw);get=lambda k,i:S['definition'](root,k,i)
 outer=(65536,0,0,65536,-15,-486);assert S['frame_states'](root,4)[3][1]=={1:(1858,outer,'mc')}
 assert S['rect'](get(32,8),2)[0]==(0,1319,0,810);assert S['frame_states'](S['tags'](get(39,9),4),1)[0][1]=={1:(8,S['IDENTITY'],None)}
 timeline=list(S['tags'](get(39,1858),4));wanted={1,*range(10,27),*range(940,948)};rows={};leaves=set();body=(30447,0,0,43076,-194,-22)
 for f,(l,slots) in S['tracked_frames'](timeline,wanted).items():
  depth=29 if f>=940 else 30
  assert l=={1:'站立',10:'走',940:'被打'}.get(f) and set(slots)=={1,23,depth} and slots[1][:3]==(1303,(65536,0,0,65536,10,9),'AImain') and slots[depth][:3]==(9,body,'bdmn')
  sid,m,name,c=slots[23];assert name is None and c==S['COLOR_IDENTITY'];rows[f]=[23,sid,*m]
  if f==1:assert sid==1316
  else:get(2,sid);leaves.add(sid)
 frame=1
 for k,b in timeline:
  assert k not in(15,89) or frame not in wanted;frame+=k==1
 b=get(39,1316);assert S['u16'](b,2)==18;child=[]
 for i,(l,slots) in S['tracked_frames'](S['tags'](b,4),set(range(1,19))).items():
  assert l is None and set(slots)=={1};sid,m,n,c=slots[1];assert n is None and c==S['COLOR_IDENTITY'] and m[:4]==S['IDENTITY'][:4];get(2,sid);leaves.add(sid);child.append([sid,*m])
 assert [rows[i][1] for i in range(940,948)]==[1785,1785,1787,1787,1789,1789,1789,1789]
 ctr=(HERE.parents[2]/'decompiled/main/scripts/net/play5d/game/bvn/fighter/ctrler/FighterMcCtrler.as').read_text();assert '_mc.goFrame("被打",true,7);' in ctr
 assert len(set(s[0] for s in child))==6
 png,size,cells,_=runpy.run_path(str(HERE/'naruto_bisha_art.py'))['art'](src,jar,leaves,get,S,T,None)
 m=dict(source=S['SOURCE']['naruto'][0],actor=1858,outer=outer,body=body,rows=rows,child=child,cells=cells,atlas=dict(width=size[0],height=size[1],sha256=S['sha'](png)),footsteps=[18,24],loop=26)
 out.mkdir(parents=True,exist_ok=True)
 for n,b in [('motion.png',png),('manifest.json',(json.dumps(m,separators=(',',':'))+'\n').encode())]:(out/n).write_bytes(b);print(n,len(b),S['sha'](b))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for n in ('src','jar','out'):p.add_argument(n,type=Path)
 a=p.parse_args();export(a.src,a.jar,a.out)
