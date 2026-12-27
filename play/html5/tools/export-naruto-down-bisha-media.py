#!/usr/bin/env python3
"""#737/581 original painted depths including the two independent nested clips."""
import argparse,json,runpy
from pathlib import Path
HERE=Path(__file__).resolve().parent
S=runpy.run_path(str(HERE/"export-stock-first-j.py"));T=runpy.run_path(str(HERE/"export-stock-title-menu.py"))
def export(src,jar,out):
 raw=src.read_bytes();assert S["sha"](raw)==S["SOURCE"]["naruto"][0] and S["sha"](jar.read_bytes())==T["FFDEC_SHA"]
 root=S["load_timeline"](raw);get=lambda k,n:S["definition"](root,k,n)
 kinds={int.from_bytes(b[:2],"little"):k for k,b in root if k in (2,22,32,39)}
 rows={};nested={};leaves=set();sounds={}
 for sym,lo,hi in [(737,841,1008),(581,1,39),(578,1,2),(592,1,10)]:
  tags=list(S["tags"](get(39,sym),4));rows[sym]={};n=1;local=[]
  for k,d in tags:
   if lo<=n<=hi and k in (15,89):local.append((n,d.hex()))
   n+=k==1
  assert local==([(867,"980000"),(907,"4b0008020000000094401e3d5682000000000000"),(963,"8301080100000000ab4a934d"),(991,"c90101cc100000")] if sym==737 else [])
  for n,(label,ls) in S["tracked_frames"](tags,set(range(lo,hi+1))).items():
   paint=[]
   for dep,(sid,m,name,color) in sorted(ls.items()):
    if name:
     assert name in ("AImain","bdmn","cbs1atm","cbs2atm","cbs3atm","cbs4atm","cbsatm","lxw");continue
    mult,add=color;assert tuple(mult[:3])==(256,256,256) and tuple(add)==(0,0,0,0) and 0<mult[3]<=256
    if kinds[sid]==39:assert (sid,dep)==(578,24) and 963<=n<=992 or (sid,dep)==(592,23) and 993<=n<=1008
    else:assert kinds[sid] in (2,22);leaves.add(sid)
    paint.append([dep,sid,*m,mult[3]])
   if sym in (578,592):
    assert len(paint)==1 and tuple(paint[0][2:])==(*S["IDENTITY"],256);nested.setdefault(sym,[]).append(paint[0][1])
   else:
    assert bool(paint)!=((sym,n)==(737,917));rows[sym][n]=paint
 del rows[578],rows[592]
 files={}
 for id,folder,rate,num,ch in [(152,'naruto-down-j',22050,18432,2),(75,'naruto-down-j',11025,9792,1),(387,'naruto-throw2',22050,24192,1),(457,'naruto-ground-bisha',11025,11520,1)]:
  peer=out.parent/folder;pcm=f'sound-{id}.wav';old=json.loads((peer/'manifest.json').read_text())['audio'][str(id)]
  assert old['file']==pcm and old['sha256']==S['sha']((peer/pcm).read_bytes()) and (old['rate'],old['samples'],old['channels'])==(rate,num,ch)
  files[id]=dict(file='../'+folder+'/'+pcm,sha256=old['sha256'],rate=rate,samples=num,channels=ch)
 files[75]['envelope']=[[0,16532,15646],[33366,0,0]];files[387]['envelope']=[[0,19115,19859]];files[457]['inPoint44']=4300
 png,(aw,ah),cells,portrait=runpy.run_path(str(HERE/"naruto_bisha_art.py"))["art"](src,jar,leaves,lambda k,i:get(kinds[i],i),S,T,6)
 assert (out.parent/'naruto-ground-bisha'/'bsface2.png').read_bytes()==portrait
 m=dict(actor=737,child=581,rows=rows,nested=nested,cells=cells,audio=files,frameSounds={867:152,907:75,963:387,991:457},face=dict(file='../naruto-ground-bisha/bsface2.png',sha256=S['sha'](portrait)),atlas=dict(width=aw,height=ah,sha256=S['sha'](png)))
 for name,b in [('media.json',(json.dumps(m,ensure_ascii=False,separators=(',',':'))+'\n').encode()),('move.png',png)]:
  (out/name).write_bytes(b);print(name,len(b),S['sha'](b))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);[p.add_argument(k,type=Path) for k in ['src','jar','out']];a=p.parse_args();export(a.src,a.jar,a.out)
