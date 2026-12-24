#!/usr/bin/env python3
"""Canonical #952 original transformed guard startup, hold and recovery art."""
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
 # The prior super's F869 body remains at its exact transform through guard.
 f=1;changes=[];body=[]
 for k,p in t:
  if 869<=f<=932 and (k==26 and W['u16'](p,1)==27 or k==28 and W['u16'](p)==27):body.append((f,k,p.hex()))
  if 926<=f<=932 and k==26:changes.append((f,p.hex()))
  if k==1:f+=1
 need(body==[(869,26,'361b00fe01c8541846a90aefa600640362646d6e00')],'guard body')
 need(changes==[(926,'0717007103154fcd00'),(927,'0317007303'),(932,'0317007103')],'guard visible layers')
 original=bytes.fromhex(changes[0][1]);a=b'\x06'+original[1:];b=a[:3]+bytes.fromhex('7303')+a[5:]
 rows={926:(a,),927:(b,),928:(b,),929:(b,),932:(a,)}
 out.mkdir()
 body=zlib.decompress(raw[8:]);at=W['rect'](body)[1]+4;original=b''.join(tag(k,d) for k,d in W['tags'](body,at) if k)
 unique=list(dict.fromkeys(rows.values()));bank=b''.join(tag(39,A['sprite'](64001+i,list(row))) for i,row in enumerate(unique))
 bank+=tag(39,R['film'](65201,list(range(64001,64001+len(unique)))));data=body[:at]+original+bank+tag(0)
 with tempfile.TemporaryDirectory() as tmp:
  root=Path(tmp);swf=root/'guard.swf';swf.write_bytes(raw[:4]+struct.pack('<I',8+len(data))+zlib.compress(data));images=R['raster'](jar,swf,root/'bank',65201,len(unique))
 clips={};origins={}
 for i,((ox,oy),im) in enumerate(images):
  box=im.getbbox();pix=im.crop(box);clips[i]=(pix.width,pix.height,pix.tobytes(),None,(0,0));origins[i]=[round(box[0]-.55-ox,8),round(box[1]-23.7-oy,8)]
 png,w,h,rects=W['build_atlas'](clips);(out/'guard.png').write_bytes(png)
 m=dict(schema='bvn33-stock-rukia-shikai-guard/v1',actor=952,source=sha(raw),sheet=[w,h,sha(png)],rows={f:unique.index(v)for f,v in rows.items()},cells=[[i,*rects[i],*origins[i]]for i in range(len(unique))],body=[21528,0,0,72356,-66,-416],start=926,hold=929,recovery=932)
 text=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(text);print(sha(text),w,h,len(unique))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for k in ('source','jar','out'):p.add_argument(k,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
