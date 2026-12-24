#!/usr/bin/env python3
"""Canonical #952 upper I original layered ice column and signed super steel interval."""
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
 # Source F682 removes the pre-existing body; F731 places the new one.
 early=[];f=1
 for k,d in t:
  if 682<=f<=771 and (k==26 and W['u16'](d,1)==27 or k==28 and W['u16'](d)==27):early.append((f,k,d.hex()))
  if k==1:f+=1
 need(len(early)==2 and early[0]==(682,28,'1b00') and early[1][0]==731,'source body removal/restoration')
 active={};rows={};markers=[];cues=[];labels=[];f=1;bodyPresent=True
 for k,d in t:
  if 682<=f<=771:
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
    if depth==27 and f==682:bodyPresent=False
   elif k in (15,89):cues.append((f,d.hex()))
   elif k==43:labels.append((f,d.rstrip(b'\0').decode()))
   elif k==1:
    need(bodyPresent==(f>=731),'missing source body interval')
    name=active.get(24,(0,0,0,None))[3];need(name==('sbsatm' if 739<=f<=741 else None),'source marker duration')
    visible=[]
    for depth,(symbol,matrix,cx,name) in sorted(active.items()):
     if name:continue
     need(depth in (23,24,26),'source visible depth')
     visible.append(bytes([6|(8 if cx else 0)])+struct.pack('<HH',depth,symbol)+matrix+(cx or b''))
    need(visible,'source root art');rows[f]=tuple(visible)
  if k==1:f+=1
 need(labels==[(682,'上必杀')] and cues==[(684,'4a01022ded0100'),(739,'4a0103c1040200eb4a0300')],'source exact reused #330 sound portions')
 need(markers==[(731,27,510,'bdmn',(21528,0,0,72356,-56,-416)),(739,24,510,'sbsatm',(113620,0,-2,497124,-1122,-5522))],'original sheared column + body')
 need(any(k==76 and b'\x03\x00bsface2\0' in d for k,d in root),'original cut-in face #3')
 need(sha(W['definition'](root,14,330)[9:])=='1189d62be7f6b7c967f212ce713e4d7f5a05cb84946b4c0d9625152c73136095','source #330 exact payload')
 out.mkdir()
 body=zlib.decompress(raw[8:]);at=W['rect'](body)[1]+4;original=b''.join(tag(k,d) for k,d in W['tags'](body,at) if k)
 unique=list(dict.fromkeys(rows.values()));bank=b''.join(tag(39,A['sprite'](64001+i,list(row))) for i,row in enumerate(unique))
 bank+=tag(39,R['film'](65201,list(range(64001,64001+len(unique)))));data=body[:at]+original+bank+tag(0)
 with tempfile.TemporaryDirectory() as tmp:
  root=Path(tmp);swf=root/'upper-bisha.swf';swf.write_bytes(raw[:4]+struct.pack('<I',8+len(data))+zlib.compress(data));images=R['raster'](jar,swf,root/'bank',65201,len(unique))
 clips={};origins={}
 for i,((ox,oy),im) in enumerate(images):
  box=im.getbbox();pix=im.crop(box);clips[i]=(pix.width,pix.height,pix.tobytes(),None,(0,0));origins[i]=[round(box[0]-.55-ox,8),round(box[1]-23.7-oy,8)]
 png,w,h,rects=W['build_atlas'](clips);(out/'upper-bisha.png').write_bytes(png)
 m=dict(schema='bvn33-stock-rukia-shikai-upper-bisha/v1',actor=952,source=sha(raw),sheet=[w,h,sha(png)],rows={f:unique.index(v)for f,v in rows.items()},cells=[[i,*rects[i],*origins[i]]for i in range(len(unique))],markers=markers,hits=[[739,741]],absentBody=[682,730],steel=[731,755],face=3,cues=cues)
 text=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(text);print(sha(text),w,h,len(unique))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for k in ('source','jar','out'):p.add_argument(k,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
