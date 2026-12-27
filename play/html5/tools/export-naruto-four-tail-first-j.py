#!/usr/bin/env python3
"""Extract the first three four-tail cuts with their separate original claw streaks."""
import argparse,json,re,runpy,wave
from pathlib import Path
HERE=Path(__file__).resolve().parent
S=runpy.run_path(str(HERE/'export-stock-first-j.py'));T=runpy.run_path(str(HERE/'export-stock-title-menu.py'))
def export(src,jar,out):
 assert S['sha'](src.read_bytes())==S['SOURCE']['naruto'][0] and S['sha'](jar.read_bytes())==T['FFDEC_SHA']
 root=S['load_timeline'](src.read_bytes());get=lambda k,i:S['definition'](root,k,i)
 outer=(65536,0,0,65536,-15,-486);assert S['frame_states'](root,4)[3][1]=={1:(1858,outer,'mc')}
 assert S['rect'](get(32,8),2)[0]==(0,1319,0,810) and S['frame_states'](S['tags'](get(39,9),4),1)[0][1]=={1:(8,S['IDENTITY'],None)}
 t=list(S['tags'](get(39,1858),4));rows={};leaves=set()
 for f,(label,slots) in S['tracked_frames'](t,set(range(130,144))|set(range(149,167))|set(range(169,192))).items():
  assert label=={130:'砍1',149:'砍2',169:'砍3'}.get(f) and slots[1][:3]==(1303,(65536,0,0,65536,10,9),'AImain')
  body=slots[30];assert body[0]==9 and body[2]=='bdmn';layers=[];hit=None;hit_id=None
  for depth,(sid,mat,name,col) in sorted(slots.items()):
   if depth in (1,30):continue
   assert col==S['COLOR_IDENTITY']
   if name is not None:assert depth==24 and sid==9 and name in ('k1atm','k2atm');hit=mat;hit_id=name[:-3]
   else:assert depth in (23,24,26);get(2,sid);layers.append([depth,sid,*mat]);leaves.add(sid)
  assert hit_id==("k1" if 132<=f<=135 or 155<=f<=156 else "k2" if 174<=f<=176 else None) and len(layers)==(2 if 132<=f<=137 or 155<=f<=160 else 1)
  rows[f]=dict(layers=layers,body=body[1],hit=hit,id=hit_id)
 assert len(leaves)==26;frame=1;cues=[]
 for k,b in t:
  if (130<=frame<=143 or 149<=frame<=166 or 169<=frame<=191) and k in (15,89):cues.append((frame,k,b.hex()))
  frame+=k==1
 assert cues==[(132,15,'3a0000'),(153,15,'3a0000'),(171,15,'7300080100000000914fb950')]
 scripts=HERE.parents[2]/'decompiled/fighters/naruto/scripts/naruto_fla'
 cb={int(f):re.sub(r'\s+','',v).replace('parent.$mc_ctrler.','') for f,v in re.findall(r'internal function frame(\d+)\(\) : \*\s*\{(.*?)\n      \}',(scripts/'四尾全动作_30.as').read_text(),re.S) if 130<=int(f)<=192}
 assert cb=={132:'movePercent(0.3,0);dampingPercent(0.03,0);',136:'setAttack("砍2");setBisha();setZhao1();',144:'idle();',152:'movePercent(0.5,0);dampingPercent(0.05,0);',161:'setAttack("砍3");setBisha();setZhao1();',164:'endAct();',167:'idle();',173:'movePercent(1.3,0);dampingPercent(0.1,0);',179:'setBishaSUPER();setSkill2();setZhao2();setAttack("砍4");',185:'endAct();',192:'idle();'}
 main=(scripts/'MainTimeline.as').read_text().split('internal function frame4()')[1];vo=json.loads(re.search(r'this.defineAction\("k1",(\{[^}]+\})\);',main)[1]);assert vo==dict(power=25,hitType=1,hitx=2,hity=0,hurtTime=400,hurtType=0,isBreakDef=False)
 sound=HERE.parent/'assets/effects/naruto-j-swing.wav';pin=S['sha'](sound.read_bytes());assert pin=='aea0cc09bcad43244dcbcaa9de1776fa149b653f30a98132b05781d72ac92b29'
 with wave.open(str(sound)) as w:assert (w.getframerate(),w.getnframes(),w.getnchannels())==(44100,8064,1)
 vo2=json.loads(re.search(r'this.defineAction\("k2",(\{[^}]+\})\);',main)[1]);assert vo2==dict(power=50,hitType=3,hitx=10,hity=0,hurtTime=600,hurtType=0,isBreakDef=False)
 cue=HERE.parent/'assets/naruto-zhao3/sound-115.wav';pin2=S['sha'](cue.read_bytes());assert pin2=='b0ae8e315606e0503414e9f6d7e9932617b1c1b1040112d04b9e4edd2c743469'
 with wave.open(str(cue)) as w:assert (w.getframerate(),w.getnframes(),w.getnchannels())==(22050,8261,1)
 png,size,cells,_=runpy.run_path(str(HERE/'naruto_bisha_art.py'))['art'](src,jar,leaves,get,S,T,None)
 m=dict(actor=1858,outer=outer,source=S['SOURCE']['naruto'][0],rows=rows,cells=cells,vo=dict(k1=vo,k2=vo2),callbacks=cb,audio={58:dict(file='../effects/naruto-j-swing.wav',sha256=pin,samples=8064,rate=44100,channels=1),115:dict(file="../naruto-zhao3/sound-115.wav",sha256=pin2,samples=8261,rate=22050,channels=1,envelope=[[0,20369,20665]])},atlas=dict(width=size[0],height=size[1],sha256=S['sha'](png)))
 out.mkdir(parents=True,exist_ok=True)
 for n,b in [('move.png',png),('manifest.json',(json.dumps(m,separators=(',',':'),ensure_ascii=False)+'\n').encode())]:(out/n).write_bytes(b);print(n,len(b),S['sha'](b))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for n in ('src','jar','out'):p.add_argument(n,type=Path)
 a=p.parse_args();export(a.src,a.jar,a.out)
