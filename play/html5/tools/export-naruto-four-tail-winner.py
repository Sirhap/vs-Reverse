#!/usr/bin/env python3
"""Original retained four-tail victory #1858 F1116–1138, no authored sound on these root/child cels."""
import argparse,json,runpy,re
from pathlib import Path
HERE=Path(__file__).resolve().parent
S=runpy.run_path(str(HERE/'export-stock-first-j.py'));T=runpy.run_path(str(HERE/'export-stock-title-menu.py'))
def export(src,jar,out):
 raw=src.read_bytes();assert S['sha'](raw)==S['SOURCE']['naruto'][0] and S['sha'](jar.read_bytes())==T['FFDEC_SHA']
 root=S['load_timeline'](raw);get=lambda k,i:S['definition'](root,k,i);outer=(65536,0,0,65536,-15,-486);assert S['frame_states'](root,4)[3][1]=={1:(1858,outer,'mc')}
 rows={};child={};leaves=set();shapes={i:22 for i in (1834,1836,1837,1838)}
 t=list(S['tags'](get(39,1858),4));n=1;labels=[]
 for f,(l,sl) in S['tracked_frames'](t,set(range(1,1176))).items():
  if l:labels.append(l)
  if 1116<=f<=1138:
   assert l==('胜利' if f==1116 else None)
   assert sl[1][:3]==(1303,(65536,0,0,65536,10,9),'AImain') and len(sl)==2
   d=next(k for k in sl if k!=1);sid,m,name,c=sl[d];assert name is None and c==S['COLOR_IDENTITY']
   if f==1138:assert sid==1841
   else:get(shapes.get(sid,2),sid);leaves.add(sid)
   rows[f]=[d,sid,*m]
 assert '万解' not in labels
 q=get(39,1841);assert S['u16'](q,2)==22
 for f,(l,sl) in S['tracked_frames'](S['tags'](q,4),set(range(1,23))).items():
  assert l is None and len(sl)==1
  sid,m,name,c=sl[1];assert sid in (1839,1840) and m==S['IDENTITY'] and name is None and c==S['COLOR_IDENTITY'];get(2,sid);leaves.add(sid);child[f]=sid
 assert len(leaves)==10
 for k,b in t:
  if 1116<=n<=1138:assert k not in (15,89)
  n+=k==1
 assert all(k not in (15,89) for k,b in S['tags'](q,4))
 code=(HERE.parents[2]/'decompiled/fighters/naruto/scripts/naruto_fla/四尾全动作_30.as').read_text();assert re.search(r'internal function frame1138\(\) : \*\s*\{\s*parent\.\$mc_ctrler\.stop\(\);',code)
 png,size,cells,_=runpy.run_path(str(HERE/'naruto_bisha_art.py'))['art'](src,jar,leaves,get,S,T,None,shapes)
 m=dict(source=S['SOURCE']['naruto'][0],actor=1858,outer=outer,rows=rows,child=child,cells=cells,atlas=dict(width=size[0],height=size[1],sha256=S['sha'](png)))
 out.mkdir(parents=True,exist_ok=True)
 for n,b in [('move.png',png),('manifest.json',(json.dumps(m,separators=(',',':'))+'\n').encode())]:(out/n).write_bytes(b);print(n,len(b),S['sha'](b))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for n in ('src','jar','out'):p.add_argument(n,type=Path)
 a=p.parse_args();export(a.src,a.jar,a.out)
