#!/usr/bin/env python3
"""Canonical #952 up J layers, true invisible/bodyless interval and source two-hit markers."""
import argparse,json,runpy,struct,tempfile,zlib,subprocess,io,wave
from pathlib import Path
R=runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')))
A,W,T=R['AIR'],R['W'],R['TITLE'];J,B=A['J'],A['BASE']
need,sha,tag=W['require'],W['sha'],T['tag']
def export(source,jar,out):
 raw=source.read_bytes();need(sha(raw)==B['SOURCE_SHA'] and sha(jar.read_bytes())==T['FFDEC_SHA'],'wrong source')
 need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'private export')
 root=W['load_timeline'](raw);eq=J['COLOR_IDENTITY'];need(J['tracked_frames'](root,{3})[3][1]=={1:(952,B['OUTER'],'mc',eq)},'wrong outer')
 t=list(W['tags'](W['definition'](root,39,952),4))
 bodyTags=[(k,p) for k,p in t if k in (1,43) or k==26 and W['u16'](p,1) in (27,28) or k==28 and W['u16'](p) in (27,28)]
 need(J['tracked_frames'](bodyTags,{353})[353][1]=={28:(510,B['BODY_MATRIX'],'bdmn',eq)},'source first body at F353')
 active={};rows={};markers=[];cues=[];labels=[];f=1;bodyPresent=True
 for k,d in t:
  if 353<=f<=389:
   if k==26:
    flags,depth=d[0],W['u16'](d,1);old=active.get(depth);symbol,matrix,cx,name=old if flags&1 and old else (None,b'\0',None,None)
    off=3
    if flags&2:symbol,off=W['u16'](d,off),off+2
    if flags&4:
     _,end=J['matrix'](d,off);matrix,off=d[off:end],end
    if flags&8:
     _,end=J['color_transform'](d,off);cx,off=d[off:end],end
    if flags&16:off+=2
    if flags&32:
     end=d.index(0,off);name,off=d[off:end].decode(),end+1
    need(not flags&0xc0 and off==len(d) and symbol is not None and (not flags&16 or name),'source placement flags')
    active[depth]=(symbol,matrix,cx,name)
    if name:markers.append((f,depth,symbol,name,J['matrix'](matrix,0)[0]));bodyPresent|=name=='bdmn'
   elif k==28:
    depth=W['u16'](d);active.pop(depth,None)
    if depth in (27,28):bodyPresent=False
   elif k in (15,89):cues.append((f,d.hex()))
   elif k==43:labels.append((f,d.rstrip(b'\0').decode()))
   elif k==1:
    need(bodyPresent==(f<=355 or f>=365),'missing source body interval')
    name=active.get(24,(0,0,0,None))[3];need(name==('kj2atm' if 366<=f<=367 else 'kj21atm' if 373<=f<=374 else None),'source marker duration')
    visible=[]
    for depth,(symbol,matrix,cx,name) in sorted(active.items()):
     if name:continue
     need(depth in (23,24,26),'source visible depth')
     visible.append(bytes([6|(8 if cx else 0)])+struct.pack('<HH',depth,symbol)+matrix+(cx or b''))
    need(bool(visible)==(not (358<=f<=360)),'source invisible interval');
    if visible:rows[f]=tuple(visible)
  if k==1:f+=1
 need(labels==[(353,'砍技2')] and cues==[(357,'9e0200'),(366,'8e0000'),(366,'8f00080100000000914fb950')],'original cue/envelope')
 need(markers==[(365,27,510,'bdmn',B['BODY_MATRIX']),(366,24,510,'kj2atm',(70308,0,0,139183,-242,-1252)),(373,24,510,'kj21atm',(102182,0,0,106871,-116,-1479))],'source hit/body markers')
 need(sha(W['definition'](root,14,142)[9:])=='c463629f9ea3e561dc330a91344e093fc7a78f1953f03997f6b6f52e27549da1' and sha(W['definition'](root,14,143)[9:])=='aa640383ff8f8cbe1cf42541a72e6825ffbd731531d7a307f536c7807b7a3302','shared source 142/143')
 d=W['definition'](root,14,670);need(d[2]==0x26 and struct.unpack_from('<Ih',d,3)==(4005,1633) and sha(d[9:])=='496a3674b7b0a03e995cdfa0e672850c1f8e99cc8b8004a303bc804867f7e2a5','original actor #670')
 pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','-c:a','pcm_s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
 need((4005+1633)*2<=len(pcm)<(4005+1633+1152)*2,'source sample count');bio=io.BytesIO()
 with wave.open(bio,'wb') as wav:wav.setparams((1,2,11025,0,'NONE','not compressed'));wav.writeframes(pcm[1633*2:(1633+4005)*2])
 wav=bio.getvalue();out.mkdir();(out/'cue-670.wav').write_bytes(wav)
 body=zlib.decompress(raw[8:]);at=W['rect'](body)[1]+4;original=b''.join(tag(k,d) for k,d in W['tags'](body,at) if k)
 unique=list(dict.fromkeys(rows.values()));bank=b''.join(tag(39,A['sprite'](64001+i,list(row))) for i,row in enumerate(unique))
 bank+=tag(39,R['film'](65201,list(range(64001,64001+len(unique)))));data=body[:at]+original+bank+tag(0)
 with tempfile.TemporaryDirectory() as tmp:
  root=Path(tmp);swf=root/'up-j.swf';swf.write_bytes(raw[:4]+struct.pack('<I',8+len(data))+zlib.compress(data));images=R['raster'](jar,swf,root/'bank',65201,len(unique))
 clips={};origins={}
 for i,((ox,oy),im) in enumerate(images):
  box=im.getbbox();pix=im.crop(box);clips[i]=(pix.width,pix.height,pix.tobytes(),None,(0,0));origins[i]=[round(box[0]-.55-ox,8),round(box[1]-23.7-oy,8)]
 png,w,h,rects=W['build_atlas'](clips);(out/'up-j.png').write_bytes(png)
 m=dict(schema='bvn33-stock-rukia-shikai-up-j/v1',actor=952,source=sha(raw),sheet=[w,h,sha(png)],rows={f:unique.index(v)for f,v in rows.items()},cells=[[i,*rects[i],*origins[i]]for i in range(len(unique))],markers=markers,hits=[[366,367],[373,374]],absentBody=[356,364],absentArt=[358,360],audio=dict(id=670,samples=4005,bytes=len(wav),sha256=sha(wav)))
 text=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(text);print(sha(text),w,h,len(unique))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for k in ('source','jar','out'):p.add_argument(k,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
