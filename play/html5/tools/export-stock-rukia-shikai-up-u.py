#!/usr/bin/env python3
"""Canonical #952 up U layers, missing body interval and source two-hit markers."""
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
 need(J['tracked_frames'](bodyTags,{492})[492][1]=={27:(510,B['BODY_MATRIX'],'bdmn',eq)},'source first body at F492')
 active={};rows={};markers=[];cues=[];labels=[];f=1;bodyPresent=True
 for k,d in t:
  if 492<=f<=524:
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
    if depth==27:bodyPresent=False
   elif k in (15,89):cues.append((f,d.hex()))
   elif k==43:labels.append((f,d.rstrip(b'\0').decode()))
   elif k==1:
    need(bodyPresent==(f<=498 or f>=510),'missing source body interval')
    name=active.get(24,(0,0,0,None))[3];need(name==('zh3atm' if 500<=f<=502 else 'zh31atm' if 508<=f<=509 else None),'source marker duration')
    visible=[]
    for depth,(symbol,matrix,cx,name) in sorted(active.items()):
     if name:continue
     need(depth in (23,24,26),'source visible depth')
     visible.append(bytes([6|(8 if cx else 0)])+struct.pack('<HH',depth,symbol)+matrix+(cx or b''))
    need(visible,'missing source art');rows[f]=tuple(visible)
  if k==1:f+=1
 need(labels==[(492,'招3')] and cues==[(497,'d90200'),(497,'8b0200')],'original cues')
 need(markers==[(500,24,510,'zh3atm',(54828,0,0,224411,-63,-756)),(508,24,510,'zh31atm',(91176,0,0,153774,-1353,-587)),(510,26,510,'bdmn',(21528,0,0,72356,-316,-616))],'exact source hit/body markers')
 need(sha(W['definition'](root,14,651)[9:])=='3544681f9ef0a8e38bcd655be8bcf10f5b47c96d70257665ddd2cd6dd22b64d9','shared full original 651')
 d=W['definition'](root,14,729);need(d[2]==0x26 and struct.unpack_from('<Ih',d,3)==(4642,1633) and sha(d[9:])=='890b0a36665862550506cd88a32740ee6b0dfdaf5856a18d521b8f7eeabb3087','original actor #729')
 pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','-c:a','pcm_s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
 need(len(pcm)==8064*2,'source sample count');bio=io.BytesIO()
 with wave.open(bio,'wb') as wav:wav.setparams((1,2,11025,0,'NONE','not compressed'));wav.writeframes(pcm[1633*2:(1633+4642)*2])
 wav=bio.getvalue();out.mkdir();(out/'cue-729.wav').write_bytes(wav)
 body=zlib.decompress(raw[8:]);at=W['rect'](body)[1]+4;original=b''.join(tag(k,d) for k,d in W['tags'](body,at) if k)
 unique=list(dict.fromkeys(rows.values()));bank=b''.join(tag(39,A['sprite'](64001+i,list(row))) for i,row in enumerate(unique))
 bank+=tag(39,R['film'](65201,list(range(64001,64001+len(unique)))));data=body[:at]+original+bank+tag(0)
 with tempfile.TemporaryDirectory() as tmp:
  root=Path(tmp);swf=root/'up-u.swf';swf.write_bytes(raw[:4]+struct.pack('<I',8+len(data))+zlib.compress(data));images=R['raster'](jar,swf,root/'bank',65201,len(unique))
 clips={};origins={}
 for i,((ox,oy),im) in enumerate(images):
  box=im.getbbox();pix=im.crop(box);clips[i]=(pix.width,pix.height,pix.tobytes(),None,(0,0));origins[i]=[round(box[0]-.55-ox,8),round(box[1]-23.7-oy,8)]
 png,w,h,rects=W['build_atlas'](clips);(out/'up-u.png').write_bytes(png)
 m=dict(schema='bvn33-stock-rukia-shikai-up-u/v1',actor=952,source=sha(raw),sheet=[w,h,sha(png)],rows={f:unique.index(v)for f,v in rows.items()},cells=[[i,*rects[i],*origins[i]]for i in range(len(unique))],markers=markers,hits=[[500,502],[508,509]],absentBody=[499,509],audio=dict(id=729,samples=4642,bytes=len(wav),sha256=sha(wav)))
 text=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(text);print(sha(text),w,h,len(unique))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for k in ('source','jar','out'):p.add_argument(k,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
