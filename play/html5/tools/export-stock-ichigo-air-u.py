#!/usr/bin/env python3
"""Original #642 air U raw actor and detached #107 slanted down marker."""
import argparse,json,runpy,struct,subprocess,wave
from pathlib import Path
J=runpy.run_path(str(Path(__file__).with_name('export-stock-first-j.py')))
SOURCE='8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2';ROOT=(65536,0,0,65536,20,-479);MATRIX=(65536,0,0,65536,-1435,-1655)
FRAMES=(83,83,86,86,89,89,91,93,109,111,111,113,113,115,115,117,117)
MARKER=(45114,46531,-46531,45114,633,673)
BITS={83:(82,0,0),86:(85,-80,-35),89:(88,-10,-15),91:(90,30,20),93:(92,90,100),109:(108,150,140),111:(110,180,205),113:(112,145,130),115:(114,145,-30),117:(116,200,-295)}
CLIPS={
93:('06248ea3f4ebb7933faee116775de304b8edfb6bf8c990aeb5e8cbf4227434b5',(110,2315,120,3280),'M103.35 61.5 Q103.5 84.15 108.0 105.5 108.6 107.9 108.1 109.8 106.7 114.75 102.4 117.2 L94.4 122.15 91.0 124.5 69.0 124.5 Q66.95 126.55 64.05 126.9 59.8 127.5 56.05 129.55 51.7 132.05 48.0 135.5 L47.0 151.5 Q57.1 158.55 68.05 164.0 L5.5 164.0 5.5 6.0 115.75 6.0 Q103.15 31.9 103.35 61.5'),
109:('2c415af99e428e8219a010e9793456adfe71f23fd7089bb68dcfe9ac1af2671f',(170,2036,160,3320),'M98.0 90.5 Q89.35 129.35 44.2 138.5 34.2 140.5 27.0 147.5 27.5 157.65 30.7 166.0 L8.5 166.0 8.5 8.0 101.8 8.0 100.0 87.5 98.0 90.5'),
111:('b061f4efabda60b61b7e7439b5df89e6ca2c863bcd6eeb8f8fd7f5a85dbb8fc4',(200,4160,225,2431),'M208.0 100.55 L84.55 100.55 84.55 121.55 10.0 121.55 10.0 11.25 208.0 11.25 208.0 100.55')}
def export(source,out):
 raw=source.read_bytes();assert J['sha'](raw)==SOURCE;t=J['load_timeline'](raw);g=lambda k,i:J['definition'](t,k,i)
 assert J['frame_states'](t,2)[1][1]=={1:(642,ROOT,'mc')} and J['sha'](g(39,107))=='8789edeb469498d9db53ad3bf23300e996d72782dd05e2e532bbb7f5ae95ef81'
 sprite=list(J['tags'](g(39,642),4));states=J['tracked_frames'](sprite,set(range(103,120)));clips={}
 for sid,(bid,x,y) in BITS.items():
  sh=g(2,sid);box,p=J['rect'](sh,2);null=sid not in (83,93,109,111);assert sh[p]==1+null;p+=1
  if null:
   assert sh[p]==65 and J['u16'](sh,p+1)==65535;trans,p=J['matrix'](sh,p+3);assert trans==(1310720,0,0,1310720,0,0)
  assert sh[p]==(64 if sid in CLIPS else 65) and J['u16'](sh,p+1)==bid;tr,p=J['matrix'](sh,p+3);assert tr==(1310720,0,0,1310720,x,y) and sh[p]==0
  w,h,px=J['decode_bitmap'](g(36,bid));assert (w,h)==(200,160)
  if sid in CLIPS:assert J['sha'](sh)==CLIPS[sid][0] and box==CLIPS[sid][1]
  else:assert box==(x,x+w*20,y,y+h*20)
  clips[sid]=(w,h,px,bid,(x,y))
 for f,(label,sl) in states.items():
  assert label==('跳招' if f==103 else None);assert sl[23]==(FRAMES[f-103],MATRIX,None,J['COLOR_IDENTITY'])
  assert sl[28]==(16,(19817,0,0,72356,-231,-406),'bdmn',J['COLOR_IDENTITY'])
  assert set(sl)==({1,23,28,24} if 110<=f<=114 else {1,23,28})
  if 110<=f<=114:assert sl[24]==(107,MARKER,'tzatm',J['COLOR_IDENTITY'])
 png,w,h,rects=J['build_atlas'](clips);out.mkdir(parents=True,exist_ok=True);(out/'actor.png').write_bytes(png)
 cues={};f=1
 for k,b in sprite:
  if k==15 and 103<=f<=119:cues[f]=(J['u16'](b),b[2:].hex())
  if k==1:f+=1
 assert cues=={104:(84,'00'),106:(87,'00')}
 audio={}
 for sid,count in [(84,15868),(87,12691)]:
  b=g(14,sid);samples,seek=struct.unpack_from('<Ih',b,3);assert samples==count and seek==1633 and b[2]==42
  pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=b[9:],capture_output=True,check=True).stdout;assert len(pcm)>=(seek+count)*2
  file=out/f'sound-{sid}.wav'
  with wave.open(str(file),'wb') as wv:wv.setparams((1,2,22050,0,'NONE','not compressed'));wv.writeframes(pcm[seek*2:(seek+count)*2])
  data=file.read_bytes();audio[sid]=dict(path=file.name,count=count,rate=22050,sha256=J['sha'](data),bytes=len(data))
 data=dict(schema='ichigo-air-u/v1',source=SOURCE,actor=642,outer=ROOT,bodyMatrix=MATRIX,frames={f:[sid,*rects[sid],(ROOT[4]+MATRIX[4])/20,(ROOT[5]+MATRIX[5])/20,BITS[sid][1]/20,BITS[sid][2]/20] for f,sid in enumerate(FRAMES,103)},clips={s:v[2] for s,v in CLIPS.items()},marker=MARKER,bullet=107,atlas=dict(path='actor.png',width=w,height=h,sha256=J['sha'](png)),audio=audio)
 doc=(json.dumps(data,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(doc);print(J['sha'](doc),w,h)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);a=p.parse_args();export(a.source,a.output)
