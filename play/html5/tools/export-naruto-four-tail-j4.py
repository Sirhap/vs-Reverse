#!/usr/bin/env python3
"""Original F4 fourth cut parent and detached named shou child (#1460)."""
import argparse,json,re,runpy,struct,subprocess,wave,io
from pathlib import Path
HERE=Path(__file__).resolve().parent
S=runpy.run_path(str(HERE/'export-stock-first-j.py'));T=runpy.run_path(str(HERE/'export-stock-title-menu.py'))
def export(src,jar,out):
 raw=src.read_bytes();assert S['sha'](raw)==S['SOURCE']['naruto'][0] and S['sha'](jar.read_bytes())==T['FFDEC_SHA']
 root=S['load_timeline'](raw);get=lambda k,i:S['definition'](root,k,i)
 outer=(65536,0,0,65536,-15,-486);assert S['frame_states'](root,4)[3][1]=={1:(1858,outer,'mc')}
 rows={};child={};leaves=set();shapes={1449:22};body=(30447,0,0,43076,-194,-22);spawn=(65536,0,0,65536,1195,-839)
 t=list(S['tags'](get(39,1858),4))
 for n,(l,sl) in S['tracked_frames'](t,set(range(200,234))).items():
  assert l==('砍4' if n==200 else None) and sl[1][:3]==(1303,(65536,0,0,65536,10,9),'AImain') and sl[30][:3]==(9,body,'bdmn')
  paint=[]
  for d,(sid,m,name,c) in sorted(sl.items()):
   if d in (1,30):continue
   assert c==S['COLOR_IDENTITY']
   if name is not None:assert d==25 and sid==1460 and name=='shou' and m==spawn and 208<=n<=221
   else:assert d in (23,24);get(2,sid);leaves.add(sid);paint.append([d,sid,*m])
  assert (25 in sl)==(208<=n<=221)
  rows[n]=paint
 rawChild=get(39,1460);assert S['u16'](rawChild,2)==17
 for n,(l,sl) in S['tracked_frames'](S['tags'](rawChild,4),set(range(1,18))).items():
  assert l is None;paint=[];marker=None
  for d,(sid,m,name,c) in sorted(sl.items()):
   assert c==S['COLOR_IDENTITY']
   if name:assert sid==9 and d==4 and name=='k3atm';marker=m
   else:get(shapes.get(sid,2),sid);leaves.add(sid);paint.append([d,sid,*m])
  assert bool(marker)==(n<=3) and bool(paint)==(n<=12)
  child[n]=dict(layers=paint,hit=marker)
 assert len(leaves)==18
 f=1;cues=[]
 for k,b in t:
  if 200<=f<234 and k in (15,89):cues.append((f,k,b.hex()))
  f+=k==1
 assert cues==[(201,15,'9905080100000000453e6c3f')]
 scripts=HERE.parents[2]/'decompiled/fighters/naruto/scripts/naruto_fla'
 callbacks={int(f):re.sub(r'\s+','',v).replace('parent.$mc_ctrler.','') for f,v in re.findall(r'internal function frame(\d+)\(\) : \*\s*\{(.*?)\n      \}',(scripts/'四尾全动作_30.as').read_text(),re.S) if 200<=int(f)<=234}
 assert callbacks=={200:'movePercent(0.5,0);dampingPercent(0.05,0);',208:'addAttacker("shou",{"x":{"moveToTarget":true,"offset":0},"y":{"moveToTarget":false,"offset":0},"applyG":false});',222:'setBishaUP();setZhao3();setDash();',229:'endAct();',234:'idle();'}
 form=(scripts/'MainTimeline.as').read_text().split('internal function frame4()')[1];vo=json.loads(re.search(r'this.defineAction\("k3",(\{[^}]+\})\);',form)[1]);assert vo==dict(power=80,hitType=6,hitx=-7,hity=-7,hurtTime=600,hurtType=0,isBreakDef=False)
 b=get(14,1433);assert (b[2],*struct.unpack_from('<Ih',b,3))==(0x26,9216,0) and b.endswith(bytes.fromhex('ff030c000000ca'))
 pcm=subprocess.run(['ffmpeg','-nostdin','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=b[9:-7],capture_output=True,check=True).stdout;assert len(pcm)==18432
 buf=io.BytesIO()
 with wave.open(buf,'wb') as w:w.setparams((1,2,11025,9216,'NONE','not compressed'));w.writeframes(pcm)
 audio=buf.getvalue()
 png,size,cells,_=runpy.run_path(str(HERE/'naruto_bisha_art.py'))['art'](src,jar,leaves,get,S,T,None,shapes,(1024,2048))
 m=dict(source=S['SOURCE']['naruto'][0],actor=1858,detached=1460,outer=outer,body=body,spawn=spawn,rows=rows,child=child,cells=cells,vo=vo,callbacks=callbacks,atlas=dict(width=size[0],height=size[1],sha256=S['sha'](png)),audio={1433:dict(file='sound-1433.wav',sha256=S['sha'](audio),samples=9216,channels=1,rate=11025,envelope=[[0,15941,16236]])})
 out.mkdir(parents=True,exist_ok=True)
 for n,b in [('move.png',png),('manifest.json',(json.dumps(m,separators=(',',':'),ensure_ascii=False)+'\n').encode()),('sound-1433.wav',audio)]:(out/n).write_bytes(b);print(n,len(b),S['sha'](b))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for n in ('src','jar','out'):p.add_argument(n,type=Path)
 a=p.parse_args();export(a.src,a.jar,a.out)
