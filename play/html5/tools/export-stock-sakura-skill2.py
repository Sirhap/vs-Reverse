#!/usr/bin/env python3
"""Verify and extract exact Sakura W+J timeline and missing original action effect."""
import argparse,json,runpy,zipfile,struct,subprocess,wave,io
from pathlib import Path
S=runpy.run_path(str(Path(__file__).with_name('export-stock-sakura-base.py')));W,J=S['W'],S['J'];A=runpy.run_path(str(Path(__file__).with_name('export-sakura-arcade-actor.py')))
def export(source,out):
 assert W['sha'](source.read_bytes())=='ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14'
 with zipfile.ZipFile(source) as z:raw=z.read('assets/fighter/sakura.swf')
 assert W['sha'](raw)==S['SOURCE'];r=W['load_timeline'](raw);assert W['frame_states'](r,2)[1][1]=={1:(629,S['STAGE'],'mc')}
 actor=W['definition'](r,39,629);assert W['u16'](actor,2)==1156
 ai=W['definition'](r,39,5);ai_layers=W['frame_states'](W['tags'](ai,4),2)[1][1]
 named={n:matrix for code,matrix,n in ai_layers.values() if code==4}
 assert named['tzmian']==(147975,68,-127,280802,7,61) and named['tkanmian']==(38909,0,0,85880,-169,-462)
 assert 'kbsmian' not in named and 'absmian' in named

 tags=list(W['tags'](actor,4));d=A['source_frames'](tags,set(range(309,348)));clips={};rows=[];mark=lambda m:S['stage_rect'](S['bounds'](m,0,0,1319/20,810/20))
 hits={315:('kj21',(59651,0,0,44072,-218,-416)),323:('kj21',(59651,0,0,51418,-108,-516)),329:('kj2',(41574,0,0,94899,-96,-690))}
 for f in range(309,347):
  label,layers=d[f];cid=193+2*((f-309)//2) if f<329 else 213 if f<335 else 215 if f<342 else 217+2*((f-342)//2)
  hit=next(((on,v)for on,v in hits.items()if f in (on,on+1)),None);body=f<329 or f>=336;ci=J['COLOR_IDENTITY']
  expected={1:(5,(65536,0,0,65536,10,9),'AImain',ci),23:(cid,(65536,0,0,65536,-311,-1459),None,ci),**({29 if f<329 else 33:(14,S['MARKER'],'bdmn',ci)}if body else{}),**({24:(14,hit[1][1],hit[1][0]+'atm',ci)}if hit else{})}
  assert dict(layers)==expected;assert label==('砍技2' if f==309 else None)
  if cid not in clips:clips[cid]=S['cut'](r,cid)
  w,h,p,bid,off=clips[cid];rows.append(dict(frame=f,shape=cid,bitmap=bid,rgba=W['sha'](p),dest=S['stage_rect'](S['bounds'](layers[23][1],*off,w,h)),body=body,hit=hit[0] if hit else None))
 assert d[347][0] is None
 f=1;events=[]
 for kind,p in tags:
  if kind==1:f+=1
  elif 309<=f<347 and kind in (15,89):events.append((f,kind,W['u16'](p,0)))
 assert events==[(315,15,45),(323,15,45),(329,15,58),(329,15,137)]
 sound=W['definition'](r,14,58);payload=sound[9:]
 assert sound[2]==0x2f and struct.unpack_from('<Ih',sound,3)==(18432,0) and W['sha'](payload)=='9c198743f34081730cac316f21efaab6aa9e6c6dfc9e574327f58f63c898f3a9'
 pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-map','0:a:0','-f','s16le','-c:a','pcm_s16le','pipe:1'],input=payload,capture_output=True,check=True).stdout
 assert len(pcm)==2*2*18432
 wbuf=io.BytesIO()
 with wave.open(wbuf,'wb') as v:v.setparams((2,2,44100,0,'NONE','not compressed'));v.writeframes(pcm)
 wav=wbuf.getvalue();assert W['sha'](wav)=='daa3c26f501f67b1a6d390106b8a82c2b8ecf0a2b99ba04c5d9712a6bcb65404'
 png,w,h,crops=W['build_atlas'](clips)
 for row in rows:row['src']=crops[row['shape']]
 m=dict(schema='bvn33-sakura-skill2/v1',source=S['SOURCE'],actor=629,outer=S['STAGE'],body=mark(S['MARKER']),attack={str(k):dict(id=v[0],matrix=v[1],rect=mark(v[1])) for k,v in hits.items()},markerShape=13,markerClip=14,image=dict(file='skill2.png',width=w,height=h,sha256=W['sha'](png)),cells=rows,sounds={'45':{'path':'../stock-sakura-j1/swing.wav','sha256':'aea0cc09bcad43244dcbcaa9de1776fa149b653f30a98132b05781d72ac92b29','bytes':16172,'frames':8064,'rate':44100,'channels':1},'58':{'path':'sound-58.wav','sha256':'daa3c26f501f67b1a6d390106b8a82c2b8ecf0a2b99ba04c5d9712a6bcb65404','bytes':73772,'frames':18432,'rate':44100,'channels':2},'137':{'path':'../naruto-zhao3/sound-115.wav','sha256':'b0ae8e315606e0503414e9f6d7e9932617b1c1b1040112d04b9e4edd2c743469','bytes':16566,'frames':8261,'rate':22050,'channels':1}},cues={'315':[45],'323':[45],'329':[58,137]})
 data=(json.dumps(m,ensure_ascii=False,separators=(',',':'))+'\n').encode();assert W['sha'](data)=='d4ade538ec400698a81073c16db46c0e8bdc134397a0bdc2614aff15ff320f79'
 out.mkdir(parents=True,exist_ok=True);(out/'skill2.png').write_bytes(png);(out/'sound-58.wav').write_bytes(wav);(out/'manifest.json').write_bytes(data)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);a=p.parse_args();export(a.source,a.output)
