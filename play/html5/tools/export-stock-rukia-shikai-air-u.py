#!/usr/bin/env python3
"""Offline original #952 aerial U export (outer F3); source visible cells only."""
import argparse,json,runpy,struct,tempfile,zlib,subprocess,io,wave
from pathlib import Path
R=runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')))
A,W,T=R['AIR'],R['W'],R['TITLE'];J,B=A['J'],A['BASE']
need,sha,tag=W['require'],W['sha'],T['tag']
RANGES=((111,137),)
HITS=((122,126,(46340,46340,-46340,46340,1215,-908)),)
SOUNDS=[(113,'2e0200'),(121,'330200')]
def export(source,jar,out):
 raw=source.read_bytes();need(sha(raw)==B['SOURCE_SHA'] and sha(jar.read_bytes())==T['FFDEC_SHA'],'wrong source')
 need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'private export')
 root=W['load_timeline'](raw);eq=J['COLOR_IDENTITY'];need(J['tracked_frames'](root,{3})[3][1]=={1:(952,B['OUTER'],'mc',eq)},'wrong outer F3')
 t=list(W['tags'](W['definition'](root,39,952),4));want={f for a,b in RANGES for f in range(a,b+1)};states=J['tracked_frames'](t,want)
 frame=1;records={};sounds=[];active=None
 for k,d in t:
  if k==26 and W['u16'](d,1)==23:
   if d[0] in (6,7):active=b'\x06'+d[1:]
   elif d[0]==3 and active:active=active[:3]+d[3:5]+active[5:]
   elif frame in want:raise ValueError('unknown air U placement')
  if k in (15,89) and frame in want:sounds.append((frame,d.hex()))
  if k==1:
   if frame in want:
    need(active is not None,'missing transformed air U')
    label,slots=states[frame];idx=next(i for i,(a,b) in enumerate(RANGES) if a<=frame<=b)
    a,b,mat=HITS[idx];hit=a<=frame<=b
    need(label==('跳招' if frame==RANGES[idx][0] else None) and set(slots)==({1,23,24,28} if hit else {1,23,28}) and slots[28]==(510,B['BODY_MATRIX'],'bdmn',eq),f'source root marker mismatch {frame} {label} {slots}')
    need(not hit or slots[24]==(586,mat,'tzatm',eq),'source air projectile marker mismatch')
    need(W['u16'](active,3)==slots[23][0],'source visible child mismatch')
    records[frame]=active
   frame+=1
 need(sounds==SOUNDS,'source transformed U placement')
 need(sha(W['definition'](root,14,558)[9:])=='e6eb31fb4203cdbdb8c9bd5e0cc45256cc4031c585e21f62a0b8f31cf041c9e0','shared original U sound')
 d=W['definition'](root,14,563);need(d[2]==0x26 and struct.unpack_from('<Ih',d,3)==(10816,1633) and sha(d[9:])=='5b21a8b808fd4dd56141effdbe5c8feec2e62183fb4d6d70845ef1ae98c0fef5','original air full second sound')
 pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','-c:a','pcm_s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
 need(len(pcm)==13824*2,'original full U sample count');bio=io.BytesIO()
 with wave.open(bio,'wb') as wav:wav.setparams((1,2,11025,0,'NONE','not compressed'));wav.writeframes(pcm[1633*2:(1633+10816)*2])
 sound=bio.getvalue()
 unique=list(dict.fromkeys(records.values()));body=zlib.decompress(raw[8:]);at=W['rect'](body)[1]+4
 original=b''.join(tag(k,d) for k,d in W['tags'](body,at) if k)
 bank=b''.join(tag(39,A['sprite'](64001+i,[row])) for i,row in enumerate(unique))
 bank+=tag(39,R['film'](65201,list(range(64001,64001+len(unique)))))
 data=body[:at]+original+bank+tag(0)
 with tempfile.TemporaryDirectory() as tmp:
  tmp=Path(tmp);src=tmp/'air-u.swf';src.write_bytes(raw[:4]+struct.pack('<I',8+len(data))+zlib.compress(data))
  images=R['raster'](jar,src,tmp/'bank',65201,len(unique))
 clips={};origins={}
 for i,((ox,oy),im) in enumerate(images):
  box=im.getbbox();pix=im.crop(box);clips[i]=(pix.width,pix.height,pix.tobytes(),None,(0,0));origins[i]=[round(box[0]-.55-ox,8),round(box[1]-23.7-oy,8)]
 png,w,h,rects=W['build_atlas'](clips);out.mkdir()
 m=dict(schema='bvn33-stock-rukia-shikai-air-u/v1',source=sha(raw),outer=3,actor=952,sounds=SOUNDS,hits=HITS,sheet=[w,h,sha(png)],rows={f:unique.index(v)for f,v in records.items()},cells=[[i,*rects[i],*origins[i]] for i in range(len(unique))],audio={'id':563,'samples':10816,'sha256':sha(sound),'bytes':len(sound)})
 text=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(text);(out/'air-u.png').write_bytes(png);(out/'air-u-563.wav').write_bytes(sound);print(sha(text),w,h,len(png),len(unique))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for k in ('source','jar','out'):p.add_argument(k,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
