#!/usr/bin/env python3
"""Offline original #952 ground J2/J3/J4 export (outer F3); source visible cells only."""
import argparse,json,runpy,struct,tempfile,zlib
from pathlib import Path
R=runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')))
A,W,T=R['AIR'],R['W'],R['TITLE'];J,B=A['J'],A['BASE']
need,sha,tag=W['require'],W['sha'],T['tag']
RANGES=((178,196),(212,231),(246,271))
HITS=((182,184,(69240,0,0,104974,-371,-1154)),(217,219,(50684,0,0,94271,64,-687)),(254,256,(40708,0,0,64174,153,-300)))
SOUNDS=[(182,'480000'),(213,'8f00080100000000914fb950'),(253,'8e0000'),(253,'8f00080100000000914fb950')]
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
   elif frame in want:raise ValueError('unknown slash placement')
  if k in (15,89) and frame in want:sounds.append((frame,d.hex()))
  if k==1:
   if frame in want:
    need(active is not None,'missing transformed slash')
    label,slots=states[frame];idx=next(i for i,(a,b) in enumerate(RANGES) if a<=frame<=b)
    a,b,mat=HITS[idx];hit=a<=frame<=b
    need(label==(f'砍{idx+2}' if frame==RANGES[idx][0] else None) and set(slots)==({1,23,24,28} if hit else {1,23,28}) and slots[28]==(510,B['BODY_MATRIX'],'bdmn',eq),'source root marker mismatch')
    need(not hit or slots[24]==(510,mat,f'k{idx+2}atm',eq),'source contact mismatch')
    need(W['u16'](active,3)==slots[23][0],'source visible child mismatch')
    records[frame]=active
   frame+=1
 need(sounds==SOUNDS,'source transformed swing placement')
 need(sha(W['definition'](root,14,72)[9:])=='369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826' and sha(W['definition'](root,14,142)[9:])=='c463629f9ea3e561dc330a91344e093fc7a78f1953f03997f6b6f52e27549da1' and sha(W['definition'](root,14,143)[9:])=='aa640383ff8f8cbe1cf42541a72e6825ffbd731531d7a307f536c7807b7a3302','original shared Definesound differs')
 unique=list(dict.fromkeys(records.values()));body=zlib.decompress(raw[8:]);at=W['rect'](body)[1]+4
 original=b''.join(tag(k,d) for k,d in W['tags'](body,at) if k)
 bank=b''.join(tag(39,A['sprite'](64001+i,[row])) for i,row in enumerate(unique))
 bank+=tag(39,R['film'](65201,list(range(64001,64001+len(unique)))))
 data=body[:at]+original+bank+tag(0)
 with tempfile.TemporaryDirectory() as tmp:
  tmp=Path(tmp);src=tmp/'chain.swf';src.write_bytes(raw[:4]+struct.pack('<I',8+len(data))+zlib.compress(data))
  images=R['raster'](jar,src,tmp/'bank',65201,len(unique))
 clips={};origins={}
 for i,((ox,oy),im) in enumerate(images):
  box=im.getbbox();pix=im.crop(box);clips[i]=(pix.width,pix.height,pix.tobytes(),None,(0,0));origins[i]=[round(box[0]-.55-ox,8),round(box[1]-23.7-oy,8)]
 png,w,h,rects=W['build_atlas'](clips);out.mkdir()
 m=dict(schema='bvn33-stock-rukia-shikai-chain/v1',source=sha(raw),outer=3,actor=952,sounds=SOUNDS,hits=HITS,sheet=[w,h,sha(png)],rows={f:unique.index(v)for f,v in records.items()},cells=[[i,*rects[i],*origins[i]] for i in range(len(unique))])
 text=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(text);(out/'chain.png').write_bytes(png);print(sha(text),w,h,len(png),len(unique))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for k in ('source','jar','out'):p.add_argument(k,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
