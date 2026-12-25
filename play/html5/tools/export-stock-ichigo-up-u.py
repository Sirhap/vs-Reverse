#!/usr/bin/env python3
"""Original #642 W+U 招3 actor source, clipped bitmap shape and #107 detached marker transform."""
import argparse,io,json,math,runpy,struct,subprocess,wave,zlib
from pathlib import Path
J=runpy.run_path(str(Path(__file__).with_name('export-stock-first-j.py')))
SOURCE='8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2';ROOT=(65536,0,0,65536,20,-479);MATRIX=(65536,0,0,65536,-1070,-2310)
FRAMES=(300,302,304,306,306,308,308,310,310,312,312,314,314,314,*((316,)*9))
MARKER=(36420,-53915,-53915,-36420,1105,-1302)
# Exact FFDec 26.6 shape310.svg untransformed path; pinned raw shape tag removes any guesswork.
CLIP='M88.8 90.65 Q93.45 94.65 98.4 97.4 110.9 104.4 126.55 103.25 L156.5 101.45 156.5 140.0 0.5 140.0 0.5 62.45 34.0 66.0 Q45.3 66.55 55.55 70.65 73.9 77.95 88.8 90.65'
BITS={300:(299,0,0),302:(301,0,0),304:(303,0,0),306:(305,5,0),308:(307,462,900),310:(309,-10,0),312:(311,-10,0),314:(313,-10,0),316:(315,-10,0)}
def wav_bytes(pcm,rate):
 out=io.BytesIO()
 with wave.open(out,'wb') as wv:
  wv.setparams((1,2,rate,0,'NONE','not compressed'));wv.writeframes(pcm)
 return out.getvalue()
def export(source,out):
 raw=source.read_bytes();assert J['sha'](raw)==SOURCE;t=J['load_timeline'](raw);g=lambda k,i:J['definition'](t,k,i)
 assert J['frame_states'](t,2)[1][1]=={1:(642,ROOT,'mc')};assert J['sha'](g(2,310))=='8f6516c837991ea1821df0caf85bdd5c9760d829dfdf3c1279910887686231ee' and J['sha'](g(39,107))=='8789edeb469498d9db53ad3bf23300e996d72782dd05e2e532bbb7f5ae95ef81'
 sprite=list(J['tags'](g(39,642),4));states=J['tracked_frames'](sprite,set(range(368,391)));clips={}
 for sid,(bid,x,y) in BITS.items():
  sh=g(2,sid);box,p=J['rect'](sh,2);null=sid not in (300,302,304,310);assert sh[p]==1+null;p+=1
  if null:
   assert sh[p]==65 and J['u16'](sh,p+1)==65535;trans,p=J['matrix'](sh,p+3);assert trans==(1310720,0,0,1310720,0,0)
  assert sh[p]==(64 if sid==310 else 65) and J['u16'](sh,p+1)==bid;tr,p=J['matrix'](sh,p+3);assert tr==(1310720,0,0,1310720,x,y) and sh[p]==0
  b=g(36,bid)
  if b[2]==5:
   assert sid==308;w,h=J['u16'](b,3),J['u16'](b,5);argb=zlib.decompress(b[7:]);assert len(argb)==w*h*4 and set(argb[0::4])<={0,255}
   rgba=bytearray(w*h*4);rgba[0::4]=argb[1::4];rgba[1::4]=argb[2::4];rgba[2::4]=argb[3::4];rgba[3::4]=argb[0::4];px=bytes(rgba)
  else:w,h,px=J['decode_bitmap'](b)
  assert box==((10,3130,1249,2800) if sid==310 else (x,x+w*20,y,y+h*20));clips[sid]=(w,h,px,bid,(x,y))
 for f,(label,sl) in states.items():
  assert label==('招3' if f==368 else None);assert sl[23]==(FRAMES[f-368],MATRIX,None,J['COLOR_IDENTITY'])
  assert sl[28]==(16,(19817,0,0,72356,-231,-406),'bdmn',J['COLOR_IDENTITY'])
  assert set(sl)==({1,23,28,24} if 375<=f<=382 else {1,23,28})
  if 375<=f<=382:assert sl[24]==(107,MARKER,'zh3atm',J['COLOR_IDENTITY'])
 png,w,h,rects=J['build_atlas'](clips);out.mkdir(parents=True,exist_ok=True);(out/'actor.png').write_bytes(png)
 cues={};f=1
 for k,b in sprite:
  if k==15 and 368<=f<=390:cues[f]=(J['u16'](b),b[2:].hex())
  if k==1:f+=1
 assert cues=={372:(84,'03d00700006c6b0000'),373:(87,'01f00a0000')}
 audio={}
 for sid,start,end,count,path in [(84,1000,13750,15868,'../stock-ichigo-down-j/sound-84.wav'),(87,1400,12691,12691,'../stock-ichigo-ground-u/87.wav')]:
  b=g(14,sid);samples,seek=struct.unpack_from('<Ih',b,3);assert samples==count and seek==1633 and b[2]==42
  pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=b[9:],capture_output=True,check=True).stdout;assert len(pcm)>=(seek+end)*2
  data=wav_bytes(pcm[(seek+start)*2:(seek+end)*2],22050);audio[sid]=dict(path=path,count=end-start,rate=22050,sha256=J['sha'](data),bytes=len(data))
  assert audio[sid]['sha256']=={84:'2b49c5befa94b451983cbd5f037c8b4f41c199d8cba49a8763280444d719223b',87:'9f6dcd62d315028b4e558977da98f9ef6214505b474fe3de069b331b8fefc674'}[sid]
 data=dict(schema='ichigo-up-u/v1',source=SOURCE,actor=642,outer=ROOT,bodyMatrix=MATRIX,frames={f:[sid,*rects[sid],(ROOT[4]+MATRIX[4])/20,(ROOT[5]+MATRIX[5])/20,BITS[sid][1]/20,BITS[sid][2]/20] for f,sid in enumerate(FRAMES,368)},clip310=CLIP,marker=MARKER,bullet=107,atlas=dict(path='actor.png',width=w,height=h,sha256=J['sha'](png)),audio=audio)
 doc=(json.dumps(data,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(doc);print(J['sha'](doc),w,h)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);a=p.parse_args();export(a.source,a.output)
