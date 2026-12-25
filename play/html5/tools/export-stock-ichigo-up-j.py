#!/usr/bin/env python3
"""Export the original Ichigo F2/#642 ground 砍技2 frame/layer/source PCM."""
import argparse,json,runpy,struct,subprocess,wave
from pathlib import Path
J=runpy.run_path(str(Path(__file__).with_name('export-stock-first-j.py')))
SOURCE='8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2'
ROOT=(65536,0,0,65536,20,-479);BODY=(65536,0,0,65536,-1275,-1125)
FX1=(70864,0,0,30628,-1830,-1700);FX2=(65536,0,0,65536,-1715,-4320)
BODIES=(218,220,223,225,225,227,227,232,232,236,236,240,240,244,244,248,248,252,252,252,256,256,256,258,258,260,260)
EFFECTS=(229,229,234,234,238,238,242,242,246,246,250,250,254)
MARKERS={**{f:('kj21atm',(124910,0,0,67343,-1342,-902)) for f in range(243,249)},**{f:('kj2atm',(150791,0,0,243654,-1591,-2531)) for f in range(249,253)}}
def export(source,out):
 raw=source.read_bytes();assert J['sha'](raw)==SOURCE;t=J['load_timeline'](raw);g=lambda k,i:J['definition'](t,k,i)
 assert J['frame_states'](t,2)[1][1]=={1:(642,ROOT,'mc')}
 sprite=list(J['tags'](g(39,642),4));states=J['tracked_frames'](sprite,set(range(238,265)));clips={};layers={}
 for sid in set(BODIES+EFFECTS):
  sh=g(2,sid);box,pos=J['rect'](sh,2);expected=(114,82) if sid in BODIES else (144,246);assert box==(0,expected[0]*20,0,expected[1]*20)
  assert sh[pos]==1 and sh[pos+1]==65 and J['u16'](sh,pos+2)==sid-1
  mat,pos=J['matrix'](sh,pos+4);assert mat==(1310720,0,0,1310720,0,0) and sh[pos]==0
  w,h,px=J['decode_bitmap'](g(36,sid-1));assert (w,h)==expected;clips[sid]=(w,h,px,sid-1,(0,0))
 for f,(label,slots) in states.items():
  assert label==('砍技2' if f==238 else None)
  body=BODIES[f-238];assert slots[23]==(body,BODY,None,J['COLOR_IDENTITY'])
  assert slots[28]==(16,(19817,0,0,72356,-231,-406),'bdmn',J['COLOR_IDENTITY'])
  seen=[(dep,*x[:2]) for dep,x in sorted(slots.items()) if dep not in(1,28) and x[2] is None];expected=[(23,body,BODY)]
  if 244<=f<=256:expected.append((26 if f<254 else 24,EFFECTS[f-244],FX1 if f<=248 else FX2))
  assert seen==expected,(f,seen,expected)
  if f in MARKERS:
   name,matrix=MARKERS[f];assert slots[24]==(16,matrix,name,J['COLOR_IDENTITY'])
  assert len(slots)==len(expected)+2+(f in MARKERS)
  layers[f]=seen
 png,w,h,rects=J['build_atlas'](clips);out.mkdir(parents=True,exist_ok=True);(out/'actor.png').write_bytes(png)
 cues={};f=1
 for k,b in sprite:
  if k==15 and 238<=f<=264:cues[f]=(J['u16'](b),b[2:].hex())
  if k==1:f+=1
 assert cues=={239:(221,'00'),244:(230,'00')}
 audio={}
 for sid,count in [(221,31744),(230,23040)]:
  b=g(14,sid);frames,seek=struct.unpack_from('<Ih',b,3);assert frames==count and seek==1633 and b[2]==42
  pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=b[9:],capture_output=True,check=True).stdout
  assert len(pcm)>=(seek+count)*2
  path=out/f'sound-{sid}.wav'
  with wave.open(str(path),'wb') as wv:
   wv.setparams((1,2,22050,0,'NONE','not compressed'));wv.writeframes(pcm[seek*2:(seek+count)*2])
  audio[sid]=dict(path=path.name,count=count,rate=22050,sha256=J['sha'](path.read_bytes()),bytes=path.stat().st_size)
 data=dict(schema='ichigo-up-j/v1',source=SOURCE,actor=642,outer=ROOT,bodyMatrix=BODY,effectMatrices=[FX1,FX2],frames={f:[[sid,*rects[sid],(ROOT[4]+m[4])/20,(ROOT[5]+m[5])/20,m[0]/65536,m[3]/65536] for _dep,sid,m in ls] for f,ls in layers.items()},markers=MARKERS,atlas=dict(path='actor.png',width=w,height=h,sha256=J['sha'](png)),audio=audio)
 doc=(json.dumps(data,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(doc);print(J['sha'](doc),w,h)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);a=p.parse_args();export(a.source,a.output)
