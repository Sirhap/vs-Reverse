#!/usr/bin/env python3
"""Export the original Ichigo F2/#642 ground 砍技1 body and mirrored effect cels."""
import argparse,json,runpy,struct,subprocess,wave
from pathlib import Path
J=runpy.run_path(str(Path(__file__).with_name('export-stock-first-j.py')))
SOURCE='8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2'
ROOT=(65536,0,0,65536,20,-479)
BODY=(65536,0,0,65536,-1385,-625)
FX=((65536,0,0,65536,-843,-1593),(-65536,0,0,65536,897,-1593))
BODIES=(161,161,163,163,165,165,167,167,167,167,169,174,178,182,186,188,192,192,196,196,200,200,204,204,192,192,196,196,200,200,204,204,192,192,196,196,200,200,204,204,216)
EFFECTS=(171,176,180,184,184,190,190,194,194,198,198,202,202,206,206,208,208,210,210,212,212,214,214,214,214,214,214,214)
MARKERS={197:(40652,0,0,119532,-417,-936),198:(40652,0,0,119532,-417,-936),201:(177990,0,0,119532,-1743,-936),202:(177990,0,0,119532,-1743,-936)}
def export(source,out):
 raw=source.read_bytes();assert J['sha'](raw)==SOURCE
 t=J['load_timeline'](raw);g=lambda k,i:J['definition'](t,k,i)
 assert J['frame_states'](t,2)[1][1]=={1:(642,ROOT,'mc')}
 sprite=list(J['tags'](g(39,642),4));states=J['tracked_frames'](sprite,set(range(186,227)));clips={};layers={}
 for sid in set(BODIES+EFFECTS):
  sh=g(2,sid);box,pos=J['rect'](sh,2);assert box==(0,2220,0,1140) if sid in BODIES else box==(0,3100,0,2240)
  assert sh[pos]==1 and sh[pos+1]==65 and J['u16'](sh,pos+2)==sid-1
  mat,pos=J['matrix'](sh,pos+4);assert mat==(1310720,0,0,1310720,0,0) and sh[pos]==0
  w,h,px=J['decode_bitmap'](g(36,sid-1));assert (w,h)==((111,57) if sid in BODIES else (155,112))
  clips[sid]=(w,h,px,sid-1,(0,0))
 for f,(label,slots) in states.items():
  assert label==('砍技1' if f==186 else None)
  body=BODIES[f-186];assert slots[23]==(body,BODY,None,J['COLOR_IDENTITY'])
  assert slots[28]==(16,(19817,0,0,72356,-231,-406),'bdmn',J['COLOR_IDENTITY'])
  seen=[(dep,*x[:2]) for dep,x in sorted(slots.items()) if dep not in (1,28) and x[2]!='kj1atm'];expected=[(23,body,BODY)]
  if 196<=f<=221:
   fx=EFFECTS[f-196];dep=26 if f in MARKERS else 24
   expected += [(dep,fx,FX[0]),(dep+1,fx,FX[1])]
  assert seen==expected,(f,seen,expected)
  if f in MARKERS:assert slots[24]==(16,MARKERS[f],'kj1atm',J['COLOR_IDENTITY'])
  assert len(slots)==len(expected)+2+(f in MARKERS)
  layers[f]=seen
 png,w,h,rects=J['build_atlas'](clips);out.mkdir(parents=True,exist_ok=True);(out/'actor.png').write_bytes(png)
 cues={};f=1
 for k,b in sprite:
  if k==15 and 186<=f<=226:cues[f]=(J['u16'](b),b[2:].hex())
  if k==1:f+=1
 assert cues=={195:(84,'03d00700006c6b0000'),196:(172,'080100000000453e6c3f')}
 audio={}
 for sid,rate,start,end,expected,seek in [(84,22050,1000,13750,15868,1633),(172,11025,0,9216,9216,0)]:
  b=g(14,sid);count,offset=struct.unpack_from('<Ih',b,3);assert count==expected and offset==seek and (b[2]>>4)==2
  mp3=b[9:]
  if sid==172:
   # Sixteen exact MPEG2.5 Layer III frames; source has an original seven-byte non-frame tail.
   assert len(mp3)==1671 and mp3[-7:]==bytes.fromhex('ff030c000000ca') and all(mp3[i:i+4]==bytes.fromhex('ffe320c0') for i in range(0,1664,104))
   mp3=mp3[:1664]
  pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=mp3,capture_output=True,check=True).stdout
  assert len(pcm)>=(seek+end)*2,(sid,len(pcm))
  path=out/f'sound-{sid}.wav'
  with wave.open(str(path),'wb') as wv:
   wv.setparams((1,2,rate,0,'NONE','not compressed'));wv.writeframes(pcm[(seek+start)*2:(seek+end)*2])
  audio[sid]=dict(path=path.name,sourceSamples=count,start=start,end=end,count=end-start,rate=rate,sha256=J['sha'](path.read_bytes()),bytes=path.stat().st_size)
 audio[172]['levels']=[0x3e45,0x3f6c]
 data=dict(schema='ichigo-down-j/v1',source=SOURCE,actor=642,outer=ROOT,bodyMatrix=BODY,effectMatrices=FX,frames={f:[[sid,*rects[sid],(ROOT[4]+m[4])/20,(ROOT[5]+m[5])/20,m[0]//65536] for _dep,sid,m in ls] for f,ls in layers.items()},markers=MARKERS,
   atlas=dict(path='actor.png',width=w,height=h,sha256=J['sha'](png)),audio=audio)
 doc=(json.dumps(data,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(doc);print(J['sha'](doc),w,h)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);a=p.parse_args();export(a.source,a.output)
