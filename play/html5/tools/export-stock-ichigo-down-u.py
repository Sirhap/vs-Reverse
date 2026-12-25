#!/usr/bin/env python3
"""Export the original Ichigo F2/#642 ground 招2/招21 body, checker, slash and original PCM."""
import argparse,io,json,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from PIL import Image
J=runpy.run_path(str(Path(__file__).with_name('export-stock-first-j.py')))
SOURCE='8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2'
ROOT=(65536,0,0,65536,20,-479);BODY1=(65536,0,0,65536,-770,-1303);BODY2=(65536,0,0,65536,-1376,-1468)
FX1=(45119,0,0,45119,-1401,-91);FX2=(45119,0,0,45119,-1681,-21);FX3=(32007,0,0,45119,-478,-91)
BODIES=(287,287,*((28,)*11),145,145,148,148,148,151,151,153,153,*((155,)*10),157,157,157)
EFFECTS=( *((289,)*13),292,294,294,296,296,298 )
MARKERS={**{f:('zh20atm',(79422,0,0,196598,-474,-1951)) for f in range(308,319)},**{f:('zh2atm',(142454,0,0,196598,-460,-2011)) for f in range(321,324)}}
BITS={28:(27,-176,885),145:(144,0,0),148:(147,0,0),151:(150,0,0),153:(152,0,0),155:(154,0,0),157:(156,0,0),287:(286,-123,760),289:(288,-479,-425),292:(291,-499,-2731),294:(293,1261,-2765),296:(295,371,-2720),298:(297,331,-2790)}
def export(source,out):
 raw=source.read_bytes();assert J['sha'](raw)==SOURCE;t=J['load_timeline'](raw);g=lambda k,i:J['definition'](t,k,i)
 assert J['frame_states'](t,2)[1][1]=={1:(642,ROOT,'mc')}
 sprite=list(J['tags'](g(39,642),4));states=J['tracked_frames'](sprite,set(range(306,341)));clips={};layers={}
 for sid,(bid,x,y) in BITS.items():
  sh=g(2,sid);box,p=J['rect'](sh,2);null=sid==28 or sid>=287;assert sh[p]==1+null;p+=1
  if null:
   assert sh[p]==65 and J['u16'](sh,p+1)==65535;trans,p=J['matrix'](sh,p+3);assert trans==(1310720,0,0,1310720,0,0)
  assert sh[p]==65 and J['u16'](sh,p+1)==bid;trans,p=J['matrix'](sh,p+3);assert trans==(1310720,0,0,1310720,x,y) and sh[p]==0
  if sid in EFFECTS:
   data=g(35,bid);n=struct.unpack_from('<I',data,2)[0];jpeg=data[6:6+n];assert jpeg[:2]==b'\xff\xd8' and jpeg[-2:]==b'\xff\xd9'
   im=Image.open(io.BytesIO(jpeg));assert im.mode=='RGB';w,h=im.size;alpha=zlib.decompress(data[6+n:]);assert len(alpha)==w*h and set(alpha)<={0,255}
   im.putalpha(Image.frombytes('L',(w,h),alpha));px=im.tobytes()
  else:w,h,px=J['decode_bitmap'](g(36,bid))
  assert box==(x,x+w*20,y,y+h*20);clips[sid]=(w,h,px,bid,(x,y))
 for f,(label,slots) in states.items():
  assert label=={306:'招2',320:'招21'}.get(f)
  body=BODIES[f-306];matrix=BODY1 if f<=318 else BODY2;assert slots[23]==(body,matrix,None,J['COLOR_IDENTITY'])
  assert slots[28]==(16,(19817,0,0,72356,-231,-406),'bdmn',J['COLOR_IDENTITY'])
  seen=[(dep,*z[:2]) for dep,z in sorted(slots.items()) if dep not in(1,28) and z[2] is None];expected=[(23,body,matrix)]
  if 308<=f<=326:expected.append((26 if f<=323 else 24,EFFECTS[f-308],FX1 if f<=318 else FX2 if f<=320 else FX3))
  assert seen==expected,(f,seen,expected)
  if f in MARKERS:
   name,matrix=MARKERS[f];assert slots[24]==(16,matrix,name,J['COLOR_IDENTITY'])
  assert len(slots)==len(expected)+2+(f in MARKERS);layers[f]=seen
 png,w,h,rects=J['build_atlas'](clips);out.mkdir(parents=True,exist_ok=True);(out/'actor.png').write_bytes(png)
 cues={};f=1
 for k,b in sprite:
  if k==15 and 306<=f<=340:cues[f]=(J['u16'](b),b[2:].hex())
  if k==1:f+=1
 assert cues=={307:(146,'02509c0000'),320:(290,'00')}
 b=g(14,146);assert struct.unpack_from('<Ih',b,3)==(20008,1633) and 40016==20008*2
 b=g(14,290);count,seek=struct.unpack_from('<Ih',b,3);assert (count,seek)==(8261,1633) and b[2]==42
 pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=b[9:],capture_output=True,check=True).stdout;assert len(pcm)>=(seek+count)*2
 path=out/'sound-290.wav'
 with wave.open(str(path),'wb') as wv:
  wv.setparams((1,2,22050,0,'NONE','not compressed'));wv.writeframes(pcm[seek*2:(seek+count)*2])
 audio=dict(path=path.name,count=count,rate=22050,sha256=J['sha'](path.read_bytes()),bytes=path.stat().st_size)
 data=dict(schema='ichigo-down-u/v1',source=SOURCE,actor=642,outer=ROOT,bodyMatrices=[BODY1,BODY2],effectMatrices=[FX1,FX2,FX3],frames={f:[[sid,*rects[sid],(ROOT[4]+m[4]+m[0]/65536*BITS[sid][1])/20,(ROOT[5]+m[5]+m[3]/65536*BITS[sid][2])/20,m[0]/65536,m[3]/65536] for _dep,sid,m in ls] for f,ls in layers.items()},markers=MARKERS,atlas=dict(path='actor.png',width=w,height=h,sha256=J['sha'](png)),audio=audio,
  skippedCue=dict(frame=307,id=146,inPoint44=40016,sourceSamples=20008))
 doc=(json.dumps(data,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(doc);print(J['sha'](doc),w,h)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);a=p.parse_args();export(a.source,a.output)
