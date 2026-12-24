#!/usr/bin/env python3
"""Canonical #952 S+I original layered extending beam, 7 source attack geometry keys and #851 audio."""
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
 # F798 changes the preexisting F731 body transform; F800 removes it.
 # It is excluded from visible art but still must retain the exact source marker.
 active={};rows={};markers=[];cues=[];labels=[];f=1;bodyPresent=True
 for k,d in t:
  if 798<=f<=910:
   if k==26:
    flags,depth=d[0],W['u16'](d,1);old=active.get(depth);symbol,matrix,cx,name=old if flags&1 and old else (None,b'\0',None,None)
    if f==798 and depth==27:
     need(flags==5 and J['matrix'](d,3)[0]==(21528,0,0,72356,-216,-416),'original carried body F798')
     continue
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
    if name and flags&4:markers.append((f,depth,symbol,name,J['matrix'](matrix,0)[0]));bodyPresent|=name=='bdmn'
   elif k==28:
    depth=W['u16'](d);active.pop(depth,None)
    if depth==27 and f==800:bodyPresent=False
   elif k in (15,89):cues.append((f,d.hex()))
   elif k==43:labels.append((f,d.rstrip(b'\0').decode()))
   elif k==1:
    need(bodyPresent==(f<=799 or f>=869),'missing source body interval')
    name=active.get(24,(0,0,0,None))[3];need(name==('cbs1atm' if 876<=f<=877 else 'cbsatm' if 878<=f<=887 else 'cbs2atm' if 888<=f<=891 else None),'source marker duration')
    visible=[]
    for depth,(symbol,matrix,cx,name) in sorted(active.items()):
     if name:continue
     need(depth in (23,24,26),'source visible depth')
     visible.append(bytes([6|(8 if cx else 0)])+struct.pack('<HH',depth,symbol)+matrix+(cx or b''))
    need(visible,'source root art');rows[f]=tuple(visible)
  if k==1:f+=1
 need(labels==[(798,'超必杀')] and cues==[(798,'4a01022ded0100'),(870,'530300'),(870,'4a0103c1040200eb4a0300')],'source exact reused #330 portions plus #851')
 need(markers==[(869,27,510,'bdmn',(21528,0,0,72356,-66,-416)),(876,24,510,'cbs1atm',(0,-94935,241608,0,534,507)),(878,24,510,'cbsatm',(0,-134784,527538,0,-151,451)),(880,24,510,'cbsatm',(0,-109092,593408,0,301,453)),(882,24,510,'cbsatm',(0,-109092,684934,0,292,453)),(884,24,510,'cbsatm',(0,-134784,966726,0,318,451)),(886,24,510,'cbsatm',(0,-98896,1056849,0,372,436)),(888,24,510,'cbs2atm',(0,-98896,1114694,0,372,436))],'original expanding rotated beam markers')
 need(any(k==76 and b'\x03\x00bsface2\0' in d for k,d in root),'original cut-in face #3')
 need(sha(W['definition'](root,14,330)[9:])=='1189d62be7f6b7c967f212ce713e4d7f5a05cb84946b4c0d9625152c73136095','source #330 exact payload')
 d=W['definition'](root,14,851);need(d[2]==0x26 and struct.unpack_from('<Ih',d,3)==(5954,1633) and sha(d[9:])=='f1b423aa9e4f6cba846a5a7f3153ce5a44da80f823a1cc6c6d50769c65fb787c','original actor #851')
 pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','-c:a','pcm_s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
 need(len(pcm)==9216*2,'original PCM')
 bio=io.BytesIO()
 with wave.open(bio,'wb') as w:w.setparams((1,2,11025,0,'NONE','not compressed'));w.writeframes(pcm[1633*2:(1633+5954)*2])
 wav=bio.getvalue();out.mkdir();(out/'cue-851.wav').write_bytes(wav)
 body=zlib.decompress(raw[8:]);at=W['rect'](body)[1]+4;original=b''.join(tag(k,d) for k,d in W['tags'](body,at) if k)
 unique=list(dict.fromkeys(rows.values()));bank=b''.join(tag(39,A['sprite'](64001+i,list(row))) for i,row in enumerate(unique))
 bank+=tag(39,R['film'](65201,list(range(64001,64001+len(unique)))));data=body[:at]+original+bank+tag(0)
 with tempfile.TemporaryDirectory() as tmp:
  root=Path(tmp);swf=root/'super-bisha.swf';swf.write_bytes(raw[:4]+struct.pack('<I',8+len(data))+zlib.compress(data));images=R['raster'](jar,swf,root/'bank',65201,len(unique))
 clips={};origins={}
 for i,((ox,oy),im) in enumerate(images):
  box=im.getbbox();pix=im.crop(box);clips[i]=(pix.width,pix.height,pix.tobytes(),None,(0,0));origins[i]=[round(box[0]-.55-ox,8),round(box[1]-23.7-oy,8)]
 png,w,h,rects=W['build_atlas'](clips);(out/'super-bisha.png').write_bytes(png)
 m=dict(schema='bvn33-stock-rukia-shikai-super-bisha/v1',actor=952,source=sha(raw),sheet=[w,h,sha(png)],rows={f:unique.index(v)for f,v in rows.items()},cells=[[i,*rects[i],*origins[i]]for i in range(len(unique))],markers=markers,hits=[[876,877],[878,887],[888,891]],absentBody=[800,868],steel=[868,894],audio=dict(id=851,samples=5954,bytes=len(wav),sha256=sha(wav)),face=3,cues=cues)
 text=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(text);print(sha(text),w,h,len(unique))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for k in ('source','jar','out'):p.add_argument(k,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
