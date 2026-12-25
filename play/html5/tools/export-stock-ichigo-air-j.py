#!/usr/bin/env python3
"""Original Ichigo F2/#642 air J body source, with the F89 in-point on existing #73."""
import argparse,json,runpy,struct,subprocess
from pathlib import Path
J=runpy.run_path(str(Path(__file__).with_name('export-stock-first-j.py')))
SOURCE='8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2'
ROOT=(65536,0,0,65536,20,-479);MATRIX=(65536,0,0,65536,-1050,-1050)
FRAMES=(70,70,72,72,75,75,77,77,79,79,*((81,)*6))
BITS={70:(69,10,0),72:(71,-75,-50),75:(74,-35,-70),77:(76,5,15),79:(78,5,-65),81:(80,35,-200)}
MARKER=(48976,0,0,80168,1,-319);BODY=(19817,0,0,72356,-231,-406)
def export(source,out):
 raw=source.read_bytes();assert J['sha'](raw)==SOURCE;t=J['load_timeline'](raw);g=lambda k,i:J['definition'](t,k,i)
 assert J['frame_states'](t,2)[1][1]=={1:(642,ROOT,'mc')}
 sprite=list(J['tags'](g(39,642),4));states=J['tracked_frames'](sprite,set(range(87,103)));clips={}
 for sid,(bid,x,y) in BITS.items():
  sh=g(2,sid);box,p=J['rect'](sh,2);assert sh[p]==2 and sh[p+1]==65 and J['u16'](sh,p+2)==65535
  tr,p=J['matrix'](sh,p+4);assert tr==(1310720,0,0,1310720,0,0)
  assert sh[p]==65 and J['u16'](sh,p+1)==bid;tr,p=J['matrix'](sh,p+3);assert tr==(1310720,0,0,1310720,x,y) and sh[p]==0
  w,h,px=J['decode_bitmap'](g(36,bid));assert (w,h)==(135,130) and box==(x,x+w*20,y,y+h*20);clips[sid]=(w,h,px,bid,(x,y))
 for f,(label,sl) in states.items():
  assert label==('跳砍' if f==87 else None)
  assert sl[23]==(FRAMES[f-87],MATRIX,None,J['COLOR_IDENTITY']) and sl[28]==(16,BODY,'bdmn',J['COLOR_IDENTITY'])
  assert set(sl)==({1,23,28,24} if f in (91,92) else {1,23,28})
  if f in (91,92):assert sl[24]==(16,MARKER,'tkatm',J['COLOR_IDENTITY'])
 assert J['sha'](g(39,16))=='05aaecae5d47c0f28f545d90b80e6a936b0e23cf595ab373248bab5e490b26b6'
 f=1;cues={}
 for k,b in sprite:
  if k==15 and 87<=f<=102:cues[f]=(J['u16'](b),b[2:].hex())
  if k==1:f+=1
 assert cues=={89:(73,'02a6140000')}
 b=g(14,73);assert b[2]==46 and struct.unpack_from('<Ih',b,3)==(8064,0) and J['sha'](b[9:])=='369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826'
 pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=b[9:],capture_output=True,check=True).stdout;assert len(pcm)==16128
 png,w,h,rects=J['build_atlas'](clips);out.mkdir(parents=True,exist_ok=True);(out/'actor.png').write_bytes(png)
 audio=dict(path='../effects/ichigo-j-swing.wav',rate=44100,count=8064,inPoint=5286,played=2778,sha256='aea0cc09bcad43244dcbcaa9de1776fa149b653f30a98132b05781d72ac92b29',bytes=16172,pcmSha256=J['sha'](pcm),tailSha256=J['sha'](pcm[5286*2:]))
 data=dict(schema='ichigo-air-j/v1',source=SOURCE,actor=642,outer=ROOT,bodyMatrix=MATRIX,frames={f:[*rects[sid],(ROOT[4]+MATRIX[4]+BITS[sid][1])/20,(ROOT[5]+MATRIX[5]+BITS[sid][2])/20] for f,sid in enumerate(FRAMES,87)},marker=MARKER,body=BODY,atlas=dict(path='actor.png',width=w,height=h,sha256=J['sha'](png)),audio=audio)
 doc=(json.dumps(data,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(doc);print(J['sha'](doc),w,h)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);a=p.parse_args();export(a.source,a.output)
