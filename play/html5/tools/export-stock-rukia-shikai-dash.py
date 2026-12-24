#!/usr/bin/env python3
"""Offline #952 dash F33–47 source opacity and exact projected standing child, blue shadow."""
import argparse, json,runpy,struct,tempfile,zlib,subprocess,io,wave
from pathlib import Path
R=runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')))
A,W,T=R['AIR'],R['W'],R['TITLE'];J,B=A['J'],A['BASE']
need,sha,tag=W['require'],W['sha'],T['tag']
def export(source,jar,out):
 raw=source.read_bytes();need(sha(raw)==B['SOURCE_SHA'] and sha(jar.read_bytes())==T['FFDEC_SHA'],'wrong source')
 need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'private export')
 root=W['load_timeline'](raw);eq=J['COLOR_IDENTITY'];need(J['tracked_frames'](root,{3})[3][1]=={1:(952,B['OUTER'],'mc',eq)},'wrong outer')
 src=list(W['tags'](W['definition'](root,39,952),4));poses=J['tracked_frames'](src,set(range(33,48)))
 for frame,(label,slots) in poses.items():
  need(label==('瞬步' if frame==33 else None) and set(slots)=={1,23,28} and slots[28]==(510,B['BODY_MATRIX'],'bdmn',eq),'source dash root/body')
  visible=slots[23];need(visible==((528,(65536,0,0,65536,-500,-422),None,((256,256,256,205),(0,0,0,0))) if frame<=42 else (509,(65536,0,0,65536,-335,-426),None,eq)),'source dash art')
 children=J['tracked_frames'](list(W['tags'](W['definition'](root,39,509),4)),set(range(1,13)))
 for f,(_,ls) in children.items():need(ls=={1:(502+2*((f-1)//3),(65536,0,0,65536,0,0),None,eq)},'source idle child')
 start=bytes.fromhex('0f1700100215064b40690040100334');end=bytes.fromhex('161700fd011558cac02a00')
 n=1;deltas=[]
 for k,p in src:
  if 33<=n<=47 and k==26:deltas.append((n,p))
  if k==1:n+=1
 need(deltas==[(33,start),(43,end)],'source exact dash placement')
 _,off=J['matrix'](end,5);poses={f:(b'\x0e'+start[1:],)for f in range(33,43)}
 for f in range(43,48):
  child=f-41;sym=502+2*((child-1)//3);poses[f]=(b'\x06'+end[1:3]+struct.pack('<H',sym)+end[5:off],)
 out.mkdir()
 body=zlib.decompress(raw[8:]);at=W['rect'](body)[1]+4;original=b''.join(tag(k,d) for k,d in W['tags'](body,at) if k)
 def pack(name,rows,shadow=False):
  unique=list(dict.fromkeys(rows.values()));bank=b''.join(tag(39,A['sprite'](64001+i,list(row))) for i,row in enumerate(unique))
  ids=list(range(64001,64001+len(unique)))
  if shadow:
   # Source ShadowEffectView adds RGB(0,100,255), preserving original alpha.
   offs=(0,100,255,0);bits='10'+format(9,'04b')+''.join(format(v,'09b') for v in offs);bits+='0'*(-len(bits)%8);cx=int(bits,2).to_bytes(len(bits)//8,'big')
   for i,ref in enumerate(ids):
    p=b'\x0a'+struct.pack('<HH',1,ref)+cx
    need(J['color_transform'](p,5)[0]==((256,256,256,256),offs),'source blue transform')
    bank+=tag(39,A['sprite'](64101+i,[p]))
   ids=list(range(64101,64101+len(unique)))
  bank+=tag(39,R['film'](65201,ids));data=body[:at]+original+bank+tag(0)
  with tempfile.TemporaryDirectory() as tmp:
   t=Path(tmp);swf=t/'source.swf';swf.write_bytes(raw[:4]+struct.pack('<I',8+len(data))+zlib.compress(data))
   raster=R['raster'](jar,swf,t/'bank',65201,len(unique))
  clips={};origins={}
  for i,((ox,oy),im) in enumerate(raster):
   box=im.getbbox();pix=im.crop(box);clips[i]=(pix.width,pix.height,pix.tobytes(),None,(0,0));origins[i]=[round(box[0]-.55-ox,8),round(box[1]-23.7-oy,8)]
  png,w,h,rects=W['build_atlas'](clips);(out/name).write_bytes(png)
  return dict(sheet=[w,h,sha(png)],rows={f:unique.index(v)for f,v in rows.items()},cells=[[i,*rects[i],*origins[i]]for i in range(len(unique))])
 art=pack('dash.png',poses);shadow=pack('shadow.png',{f:r for f,r in poses.items() if 34<=f<=47},True)
 m=dict(schema='bvn33-stock-rukia-shikai-dash/v1',source=sha(raw),actor=952,art=art,shadow=shadow,body=list(B['BODY_MATRIX']),start=33,launch=34,standChild=43,brake=45,idle=48)
 txt=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(txt);print(sha(txt),art['sheet'],shadow['sheet'])
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for k in ('source','jar','out'):p.add_argument(k,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
