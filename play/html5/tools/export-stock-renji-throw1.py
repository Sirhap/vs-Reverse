#!/usr/bin/env python3
"""Prove both original #696 throws; reuse only identical signed J3 or W+J layers and native waveforms."""
import argparse,json,runpy
from pathlib import Path
R=runpy.run_path(str(Path(__file__).with_name('export-stock-renji.py')))
W,J=R['W'],R['J']
def export(source,out,kind=1):
 raw=source.read_bytes();assert W['sha'](raw)==R['SHA']
 root=W['load_timeline'](raw);assert W['frame_states'](root,2)[1][1]=={1:(696,R['OUTER'],'mc')}
 g=lambda k,i:W['definition'](root,k,i);tags=list(W['tags'](g(39,696),4));first=kind==1; start,end=(423,434) if first else (450,468)
 selected=set(range(start,end+1));refs={173,189} if first else {251,253,255,267,269,271}; active={424,425,429,430} if first else {451,452,457,458}
 states=J['tracked_frames'](tags,refs|selected);body=(20561,0,0,72356,-175,-416)
 cues={};f=1
 for k,b in tags:
  if k in (15,89) and (f in selected or f in [175,176]):assert k==15;cues.setdefault(f,[]).append(b.hex())
  if k==1:f+=1
 assert cues==({175:['700000'],176:['4900080100000000914fb950'],428:['700000','4900080100000000914fb950']} if first else {175:['700000'],176:['4900080100000000914fb950'],456:['700000'],457:['4900080100000000914fb950']})
 assert W['rect'](g(32,5),2)[0]==(0,1319,0,810);assert W['frame_states'](W['tags'](g(39,6),4),1)[0][1]=={1:(5,W['IDENTITY'],None)}
 rows=[]
 for f in sorted(selected):
  label,d=states[f]
  ref=(189 if f<428 else 173) if first else (251 if f<457 else 253 if f<459 else 255 if f<461 else 267 if f<463 else 269 if f<465 else 271);refd=states[ref][1]
  assert label==('摔'+str(kind) if f==start else None)
  assert set(d)==({1,21,22,36} if f in active else {1,21,36})
  assert all(d[k]==refd[k] for k in (1,21,36))
  assert d[21][0]=={189:126,173:109,251:183,253:186,255:189,267:217,269:219,271:221}[ref] and d[21][3]==J['COLOR_IDENTITY']
  assert d[36]==refd[36]==(6,body,'bdmn',J['COLOR_IDENTITY'])
  hit=None
  if 22 in d:
   sym,m,name,color=d[22];assert sym==6 and color==J['COLOR_IDENTITY']
   expected=(('sh2atm',(29600,0,0,35355,140,-202)) if f<428 else ('sh12atm',(29600,0,0,35355,60,-202))) if first else (('sh2atm',(51373,0,0,35355,42,38)) if f<457 else ('sh22atm',(69660,0,0,72708,44,-416)))
   assert (name,m)==expected
   # True #6 shape->actor->outer transform. Outer y uses 65582, not 65536.
   x=(R['OUTER'][4]+m[4])/20;y=(R['OUTER'][5]+R['OUTER'][3]*m[5]/65536)/20
   hit=[name[:-3],x,y,1319*m[0]/65536/20,810*m[3]/65536*R['OUTER'][3]/65536/20]
  rows.append([ref,hit])
 m=dict(schema=f'renji-throw{kind}/v1',source=R['SHA'],symbol=696,start=start,returnFrame=end,rows=rows,cues={'428':[175,176]} if first else {'456':[175],'457':[176]})
 out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(m,separators=(',',':'))+'\n')
 print(W['sha'](out.read_bytes()),out.stat().st_size)
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('out',type=Path);p.add_argument('--throw2',action='store_true');a=p.parse_args();export(a.source,a.out,2 if a.throw2 else 1)
