#!/usr/bin/env python3
"""Canonical #952 original transformed J and U throws, signed hit markers and fading layer."""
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
 # Depth 26 bdmn was placed at F510 and remains untouched until F596.
 n=1;early=[]
 for k,d in t:
  if 510<=n<=596 and (k==26 and W['u16'](d,1)==26 or k==28 and W['u16'](d)==26):
   early.append((n,k,d.hex()))
  if k==1:n+=1
 need(early==[(510,28,'1a00'),(510,26,'361a00fe01c8541846a90bd89660fd0162646d6e00'),(596,28,'1a00')],'source initial bdmn')

 active={};rows={};markers=[];cues=[];labels=[];f=1;bodyPresent=True
 for k,d in t:
  if 532<=f<=544 or 557<=f<=577:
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
    if name and flags&4:markers.append((f,depth,symbol,name,J['matrix'](matrix,0)[0]));bodyPresent|=name=='bdmn'
   elif k==28:
    depth=W['u16'](d);active.pop(depth,None)

   elif k in (15,89):cues.append((f,d.hex()))
   elif k==43:labels.append((f,d.rstrip(b'\0').decode()))
   elif k==1:
    need(bodyPresent,'source body persists')
    name=active.get(24,(0,0,0,None))[3];need(name==('sh1atm' if 533<=f<=534 else 'sh12atm' if 539<=f<=540 else 'sh2atm' if 558<=f<=559 else 'sh21atm' if 566<=f<=567 else 'sh22atm' if 569<=f<=570 else None),'source marker duration')
    visible=[]
    for depth,(symbol,matrix,cx,name) in sorted(active.items()):
     if name:continue
     need(depth in (23,24,26),'source visible depth')
     visible.append(bytes([6|(8 if cx else 0)])+struct.pack('<HH',depth,symbol)+matrix+(cx or b''))
    need(visible,'source root art');rows[f]=tuple(visible)
  if k==1:f+=1
 need(labels==[(532,'摔1'),(557,'摔2')] and cues==[(537,'8e0000'),(537,'8f00080100000000914fb950'),(564,'8e0000'),(564,'8f00080100000000914fb950')],'exact reused throw sounds')
 need(markers==[(533,24,510,'sh1atm',(27160,0,0,48553,-75,-219)),(539,24,510,'sh12atm',(54707,0,0,48553,-50,-219)),(558,24,510,'sh2atm',(27160,0,0,48553,-75,-219)),(566,24,510,'sh21atm',(72447,0,0,138034,-367,-1265)),(569,24,510,'sh22atm',(72447,0,0,138034,-257,-1335))],'exact transformed throw markers')
 for sound,pin in ((142,'c463629f9ea3e561dc330a91344e093fc7a78f1953f03997f6b6f52e27549da1'),(143,'aa640383ff8f8cbe1cf42541a72e6825ffbd731531d7a307f536c7807b7a3302')):
  need(sha(W['definition'](root,14,sound)[9:])==pin,'same original sound')
 out.mkdir()
 body=zlib.decompress(raw[8:]);at=W['rect'](body)[1]+4;original=b''.join(tag(k,d) for k,d in W['tags'](body,at) if k)
 unique=list(dict.fromkeys(rows.values()));bank=b''.join(tag(39,A['sprite'](64001+i,list(row))) for i,row in enumerate(unique))
 bank+=tag(39,R['film'](65201,list(range(64001,64001+len(unique)))));data=body[:at]+original+bank+tag(0)
 with tempfile.TemporaryDirectory() as tmp:
  root=Path(tmp);swf=root/'throws.swf';swf.write_bytes(raw[:4]+struct.pack('<I',8+len(data))+zlib.compress(data));images=R['raster'](jar,swf,root/'bank',65201,len(unique))
 clips={};origins={}
 for i,((ox,oy),im) in enumerate(images):
  box=im.getbbox();pix=im.crop(box);clips[i]=(pix.width,pix.height,pix.tobytes(),None,(0,0));origins[i]=[round(box[0]-.55-ox,8),round(box[1]-23.7-oy,8)]
 png,w,h,rects=W['build_atlas'](clips);(out/'throws.png').write_bytes(png)
 m=dict(schema='bvn33-stock-rukia-shikai-throws/v1',actor=952,source=sha(raw),sheet=[w,h,sha(png)],rows={f:unique.index(v)for f,v in rows.items()},cells=[[i,*rects[i],*origins[i]]for i in range(len(unique))],markers=markers,hits=[[533,534],[539,540],[558,559],[566,567],[569,570]],body=[21528,0,0,72356,-316,-616],cues=cues)
 text=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(text);print(sha(text),w,h,len(unique))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for k in ('source','jar','out'):p.add_argument(k,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
