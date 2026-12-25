#!/usr/bin/env python3
"""Extract the original Ichigo F2/#642 ground J3. Only supplied ZIP source."""
import argparse,json,runpy,struct,subprocess,wave
from pathlib import Path
J=runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
SOURCE="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"
ROOT=(65536,0,0,65536,20,-479)
MATRIX=(65536,0,0,65536,-1385,-1465)
FRAMES=dict(enumerate((143,145,148,148,151,151,153,153,155,155,155,155,155,155,157,157,159,159,159,159),164))
MARKERS={167:(51508,0,0,104516,206,-958),168:(95928,0,0,156128,-921,-1434),169:(95928,0,0,156128,-921,-1434)}
def export(source,out):
 raw=source.read_bytes();assert J['sha'](raw)==SOURCE
 t=J['load_timeline'](raw);g=lambda k,i:J['definition'](t,k,i)
 assert J['frame_states'](t,2)[1][1]=={1:(642,ROOT,"mc")}
 sprite=list(J['tags'](g(39,642),4));states=J['tracked_frames'](sprite,set(FRAMES));clips={}
 for sid in set(FRAMES.values()):
  sh=g(2,sid);box,pos=J['rect'](sh,2);assert box==(0,2500,0,1980)
  assert sh[pos]==1 and sh[pos+1]==65 and J['u16'](sh,pos+2)==sid-1
  mat,pos=J['matrix'](sh,pos+4);assert mat==(1310720,0,0,1310720,0,0) and sh[pos]==0
  w,h,px=J['decode_bitmap'](g(36,sid-1));assert (w,h)==(125,99)
  clips[sid]=(w,h,px,sid-1,(0,0))
 for f,(label,slots) in states.items():
  assert label==("砍3" if f==164 else None)
  assert slots[23]==(FRAMES[f],MATRIX,None,J['COLOR_IDENTITY'])
  assert slots[28]==(16,(19817,0,0,72356,-231,-406),"bdmn",J['COLOR_IDENTITY'])
  assert set(slots)==({1,23,28,24} if f in MARKERS else {1,23,28})
  if f in MARKERS:assert slots[24]==(16,MARKERS[f],"k3atm",J['COLOR_IDENTITY'])
 png,w,h,rects=J['build_atlas'](clips);out.mkdir(parents=True,exist_ok=True);(out/'actor.png').write_bytes(png)
 f=1;cues={}
 for k,b in sprite:
  if k==15 and f in FRAMES:cues[f]=(J['u16'](b),b[2:].hex())
  if k==1:f+=1
 assert cues=={165:(146,"02509c0000"),166:(149,"080100000000914fb950")}
 b=g(14,146);count,seek=struct.unpack_from('<Ih',b,3);assert count==20008 and (b[2]>>2)&3==2 and 40016==count*2
 b=g(14,149);count,seek=struct.unpack_from('<Ih',b,3);assert count==8261 and seek==1633 and b[2]==42
 pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=b[9:],capture_output=True,check=True).stdout
 assert len(pcm)>=(seek+count)*2
 path=out/'sound-149.wav'
 with wave.open(str(path),'wb') as wv:
  wv.setparams((1,2,22050,0,'NONE','not compressed'));wv.writeframes(pcm[seek*2:(seek+count)*2])
 data=dict(schema='ichigo-third-j/v1',source=SOURCE,actor=642,outer=ROOT,rootMatrix=MATRIX,frames={fr:[*rects[sid],(ROOT[4]+MATRIX[4])/20,(ROOT[5]+MATRIX[5])/20] for fr,sid in FRAMES.items()},markers=MARKERS,
   atlas=dict(path='actor.png',width=w,height=h,sha256=J['sha'](png)),audio=dict(path=path.name,id=149,count=count,rate=22050,levels=[0x4f91,0x50b9],sha256=J['sha'](path.read_bytes()),bytes=path.stat().st_size),
   skippedCue=dict(frame=165,id=146,inPoint44=40016,sourceSamples=20008,rate=22050))
 doc=(json.dumps(data,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(doc);print(J['sha'](doc),w,h)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);a=p.parse_args();export(a.source,a.output)
