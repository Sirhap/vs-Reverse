#!/usr/bin/env python3
"""Canonical #952 normal I layered original bisha and exact source expanding impact."""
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

 b=[(k,d)for k,d in t if k in (1,43) or k==26 and W['u16'](d,1) in (27,28) or k==28 and W['u16'](d) in (27,28)]
 need(J['tracked_frames'](b,{645})[645][1]=={27:(510,(21528,0,0,72356,-176,-351),'bdmn',eq)},'restored source body')
 active={};rows={};markers=[];cues=[];labels=[];f=1;bodyPresent=True
 for k,d in t:
  if 593<=f<=672:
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
    if depth==26 and f==596:bodyPresent=False
   elif k in (15,89):cues.append((f,d.hex()))
   elif k==43:labels.append((f,d.rstrip(b'\0').decode()))
   elif k==1:
    need(bodyPresent==(f<=595 or f>=645),'missing source body interval')
    name=active.get(24,(0,0,0,None))[3];need(name==('bsatm' if 647<=f<=652 else None),'source marker duration')
    visible=[]
    for depth,(symbol,matrix,cx,name) in sorted(active.items()):
     if name:continue
     need(depth in (23,24,26),'source visible depth')
     visible.append(bytes([6|(8 if cx else 0)])+struct.pack('<HH',depth,symbol)+matrix+(cx or b''))
    need(visible,'source root art');rows[f]=tuple(visible)
  if k==1:f+=1
 need(labels==[(593,'必杀')] and cues==[(604,'1c0100'),(646,'1d0102a0bc0000'),(647,'520001f00a0000')],'source exact reused ground bisha cue portions')
 need(markers==[(645,27,510,'bdmn',(21528,0,0,72356,-176,-351)),(647,24,510,'bsatm',(125815,0,0,134408,434,-998)),(649,24,510,'bsatm',(191804,0,0,134408,559,-1108)),(651,24,510,'bsatm',(452699,0,0,134408,468,-1108))],'source expanding hit rectangles')
 need(any(k==76 and b'\x03\x00bsface2\0' in d for k,d in root),'original cut-in face #3')
 for sound,pin in ((284,'e9e66da4155a26963796c4f944d7a45550850a1f8794cbd67806028e664f1ffa'),(285,'2e6c6eda29abfd5a4fb849924824ba89d46f6b25078d493b3cdcb10126415061'),(82,'f1a6eb58546d7139ad2233080554e483ac91eb99a6d21c617a75bc4a633aa3a6')):
  need(sha(W['definition'](root,14,sound)[9:])==pin,'source original sound')
 out.mkdir()
 body=zlib.decompress(raw[8:]);at=W['rect'](body)[1]+4;original=b''.join(tag(k,d) for k,d in W['tags'](body,at) if k)
 unique=list(dict.fromkeys(rows.values()));bank=b''.join(tag(39,A['sprite'](64001+i,list(row))) for i,row in enumerate(unique))
 bank+=tag(39,R['film'](65201,list(range(64001,64001+len(unique)))));data=body[:at]+original+bank+tag(0)
 with tempfile.TemporaryDirectory() as tmp:
  root=Path(tmp);swf=root/'ground-bisha.swf';swf.write_bytes(raw[:4]+struct.pack('<I',8+len(data))+zlib.compress(data));images=R['raster'](jar,swf,root/'bank',65201,len(unique))
 clips={};origins={}
 for i,((ox,oy),im) in enumerate(images):
  box=im.getbbox();pix=im.crop(box);clips[i]=(pix.width,pix.height,pix.tobytes(),None,(0,0));origins[i]=[round(box[0]-.55-ox,8),round(box[1]-23.7-oy,8)]
 png,w,h,rects=W['build_atlas'](clips);(out/'ground-bisha.png').write_bytes(png)
 m=dict(schema='bvn33-stock-rukia-shikai-ground-bisha/v1',actor=952,source=sha(raw),sheet=[w,h,sha(png)],rows={f:unique.index(v)for f,v in rows.items()},cells=[[i,*rects[i],*origins[i]]for i in range(len(unique))],markers=markers,hits=[[647,648],[649,650],[651,652]],absentBody=[596,644],face=3,cues=cues)
 text=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(text);print(sha(text),w,h,len(unique))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for k in ('source','jar','out'):p.add_argument(k,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
