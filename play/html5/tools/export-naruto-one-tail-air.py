#!/usr/bin/env python3
"""Audit and export original #1302 Air J and U only, including actor-specific marker/motion/audio."""
import argparse,pathlib,runpy,io,json,math,re,tempfile,wave
from PIL import Image
P=pathlib.Path(__file__).resolve().parents[1]
S=runpy.run_path(str(P/'tools/export-stock-first-j.py')); T=runpy.run_path(str(P/'tools/export-stock-title-menu.py'))
args=argparse.ArgumentParser(description=__doc__)
for name in ('src','jar','out'):args.add_argument('--'+name,type=pathlib.Path,required=True)
a=args.parse_args();src,jar=a.src,a.jar
raw=src.read_bytes();assert S['sha'](raw)==S['SOURCE']['naruto'][0] and S['sha'](jar.read_bytes())==T['FFDEC_SHA']
root=S['load_timeline'](raw);get=lambda k,i:S['definition'](root,k,i)
outer=(65536,0,0,65536,-15,-486);body=(39537,0,0,43076,-378,-22)
assert S['frame_states'](root,3)[2][1]=={1:(1302,outer,'mc')}
assert S['rect'](get(32,8),2)[0]==(0,1319,0,810)
assert S['frame_states'](S['tags'](get(39,9),4),1)[0][1]=={1:(8,S['IDENTITY'],None)}
tags=list(S['tags'](get(39,1302),4))
scripts=P.parents[1]/'decompiled/fighters/naruto/scripts/naruto_fla'
script=(scripts/'鸣人九尾全动作_19.as').read_text()
form=(scripts/'MainTimeline.as').read_text().split('internal function frame3()')[1].split('internal function frame4()')[0]
for group,first,last,hid,labels,events,callbacks,rawVO in [
 ('j',90,100,'tk',{90:'跳砍'},[(92,15,'3a0002a6140000')],{90:'setAirMove(true);',97:'setSkillAIR("跳招");',101:'idle();'},(60,2,3,6,300,0,False)),
 ('u',106,125,'tz',{106:'跳招',114:'跳招loop'},[(108,15,'540000'),(109,15,'4b0008020000000094401e3d5682000000000000')],{106:'move(-2,-2);',112:'movePercent(2,1);setTouchFloor("落地",true);shadow(255,0,0);',125:'loop("跳招loop");'},(80,3,3,5,400,0,False))
]:
 rows={};leaves=set()
 for f,(label,slots) in S['tracked_frames'](tags,set(range(first,last+1))).items():
  assert label==labels.get(f) and slots[1][:3]==(738,(65536,0,0,65536,10,9),'AImain') and slots[27][:3]==(9,body,'bdmn')
  sid,m,name,col=slots[23];h=slots.get(24)
  expected=((43114,0,0,72816,504,-11) if f in (94,95) else (47556,0,0,67960,85,319) if f==96 else None) if group=='j' else (50103,0,0,49915,-294,9) if f>=112 else None
  assert m[:4]==S['IDENTITY'][:4] and col==S['COLOR_IDENTITY'] and name is None and set(slots)==({1,23,27,24} if expected else {1,23,27})
  assert (h[:3] if h else None)==((9,expected,hid+'atm') if expected else None)
  leaves.add(sid);rows[f]={'layers':[[23,sid,*m]],'hit':expected}
 assert len(leaves)==(6 if group=='j' else 5)
 n=1;arr=[]
 for k,b in tags:
  if first<=n<=last and k in (15,89):arr.append((n,k,b.hex()))
  n+=k==1
 assert arr==events
 actual={int(n):re.sub(r'\s+','',c).replace('parent.$mc_ctrler.','').replace('parent.$effect_ctrler.','') for n,c in re.findall(r'internal function frame(\d+)\(\) : \*\s*\{([^}]*)\}',script) if first<=int(n)<=(101 if group=='j' else last)}
 assert actual==callbacks
 vo=json.loads(re.search(r'this.defineAction\("'+hid+r'",(\{[^}]+\})\);',form)[1]);assert tuple(vo.values())==rawVO
 specs=[(58,'../effects/naruto-j-swing.wav','aea0cc09bcad43244dcbcaa9de1776fa149b653f30a98132b05781d72ac92b29',44100,8064,1,{'outPoint44':5286})] if group=='j' else [(84,'../naruto-zhao3/sound-84.wav','0fb6103693d1be1de0a7b806204c97c83ff27bdd7766a91be6ceba0f66bc07a3',22050,8064,2,{}),(75,'../naruto-down-j/sound-75.wav','fbb65b486a24f8b920fdc9c5f037c86137780ccab0ad14711137ad71f9fd5f32',11025,9792,1,{'envelope':[[0,16532,15646],[33366,0,0]]})]
 audio={}
 for i,name,pin,rate,count,ch,extra in specs:
  data=(P/'assets/naruto-one-tail-i'/name).resolve().read_bytes();assert S['sha'](data)==pin
  with wave.open(io.BytesIO(data)) as w:assert (w.getframerate(),w.getnframes(),w.getnchannels())==(rate,count,ch)
  audio[i]=dict(file=name,sha256=pin,rate=rate,samples=count,channels=ch,**extra)
 with tempfile.TemporaryDirectory() as temp:
  tmp=pathlib.Path(temp);ids=','.join(map(str,sorted(leaves)))
  for fmt in ('png','svg'):T['ffdec'](jar,src,tmp/fmt,None,ids,'shape',fmt)
  cells={};x=y=h=0;sheet=Image.new('RGBA',(512,512))
  for sid in sorted(leaves):
   (l,r,t,b),_=S['rect'](get(2,sid),2)
   assert T['translated_origin'](next((tmp/'svg').rglob(f'{sid}.svg')))==(-l/20,-t/20)
   im=Image.open(next((tmp/'png').rglob(f'{sid}.png'))).convert('RGBA');assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
   box=im.getbbox();im=im.crop(box)
   if x+im.width+2>sheet.width:x=0;y+=h;h=0
   cells[sid]=[x+1,y+1,*im.size,l/20+box[0],t/20+box[1],S['sha'](im.tobytes())];sheet.paste(im,(x+1,y+1));x+=im.width+2;h=max(h,im.height+2)
  assert y+h<=512;sheet=sheet.crop((0,0,512,y+h));buf=io.BytesIO();sheet.save(buf,'PNG',compress_level=9)
 png=buf.getvalue();manifest=dict(actor=1302,source=S['SOURCE']['naruto'][0],outer=outer,body=body,rows=rows,cells=cells,callbacks=callbacks,vo=vo,audio=audio,atlas=dict(width=sheet.width,height=sheet.height,sha256=S['sha'](png)))
 out=a.out/f'naruto-one-tail-air-{group}';out.mkdir(parents=True,exist_ok=True);m=(json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+'\n').encode()
 for name,data in [('manifest.json',m),('move.png',png)]:
  (out/name).write_bytes(data);print(group,name,S['sha'](data),len(data),flush=True)
