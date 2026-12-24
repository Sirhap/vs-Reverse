#!/usr/bin/env python3
"""Source #952 down J, exact multi-hit markers and #650 LIGHTEN child cels."""
import argparse,json,runpy,struct,tempfile,zlib
from pathlib import Path
R=runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')))
A,W,T=R['AIR'],R['W'],R['TITLE'];J,B=A['J'],A['BASE']
need,sha,tag=W['require'],W['sha'],T['tag']
def export(source,jar,out):
 raw=source.read_bytes();need(sha(raw)==B['SOURCE_SHA'] and sha(jar.read_bytes())==T['FFDEC_SHA'],'wrong source')
 need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'private output')
 root=W['load_timeline'](raw);eq=J['COLOR_IDENTITY'];need(J['tracked_frames'](root,{3})[3][1]=={1:(952,B['OUTER'],'mc',eq)},'wrong outer')
 t=list(W['tags'](W['definition'](root,39,952),4));bodyTags=[(k,p)for k,p in t if k in (1,43) or k==26 and W['u16'](p,1) in (27,28) or k==28 and W['u16'](p) in (27,28)]
 body=J['tracked_frames'](bodyTags,set(range(292,335)));need(all(v[1]=={28:(510,B['BODY_MATRIX'],'bdmn',eq)}for v in body.values()),'body marker')
 f=1;active={};rows={};markers=[];cues=[];labels=[];overlay=None;overRows={}
 for k,d in t:
  if 292<=f<=334:
   if k==70:
    need(f==296 and d.hex()=='1e021a008a02cb000025cb8c443c7fa4b6b77f8000270105','original LIGHTEN placement')
    overlay=d
   elif k==26:
    flags,depth=d[0],W['u16'](d,1);old=active.get(depth);sym,matrix,cx,name=old if flags&1 and old else (None,b'\0',None,None);off=3
    if flags&2:sym,off=W['u16'](d,off),off+2
    if flags&4:
     _,end=J['matrix'](d,off);matrix,off=d[off:end],end
    if flags&8:
     _,end=J['color_transform'](d,off);cx,off=d[off:end],end
    if flags&16:off+=2
    if flags&32:
     end=d.index(0,off);name,off=d[off:end].decode(),end+1
    need(not flags&0xc0 and off==len(d) and sym is not None and (not flags&16 or name),'source down J placement')
    active[depth]=(sym,matrix,cx,name)
    if name:markers.append((f,depth,sym,name,J['matrix'](matrix,0)[0]))
   elif k==28:
    depth=W['u16'](d);active.pop(depth,None)
    if depth==26 and overlay:overlay=None
   elif k in (15,89):cues.append((f,d.hex()))
   elif k==43:labels.append((f,d.rstrip(b'\0').decode()))
   elif k==1:
    mark=active.get(24,(0,0,0,None))[3]
    need(mark==('kj11atm' if 296<=f<=307 else 'kj1atm' if 314<=f<=315 else None),'original hit window')
    need(bool(overlay)==(296<=f<=307),'source overlay duration')
    visible=[]
    for depth,(sym,matrix,cx,name) in sorted(active.items()):
     if name:continue
     need(depth in (23,24,26),'source visible layer')
     visible.append(bytes([6|(8 if cx else 0)])+struct.pack('<HH',depth,sym)+matrix+(cx or b''))
    need(visible,'source root art');rows[f]=tuple(visible)
    if overlay:overRows[f]=(f-296+1)%8+1
  if k==1:f+=1
 need(labels==[(292,'砍技1')] and cues==[(293,'790200'),(297,'8b0200')],'source label/sounds')
 need(markers==[(296,24,510,"kj11atm",(66984,0,0,63732,-519,-335)),(314,24,510,"kj1atm",(44643,0,0,214395,153,-2144))],"source exact hit matrices")
 need(sha(W['definition'](root,14,633)[9:])=='254d7a30dcc822e823f8e36375d3662db4702452c58da911e09b07e5a8c06645' and sha(W['definition'](root,14,651)[9:])=='3544681f9ef0a8e38bcd655be8bcf10f5b47c96d70257665ddd2cd6dd22b64d9','shared original source sounds')
 child=list(W['tags'](W['definition'](root,39,650),4));cs=J['tracked_frames'](child,set(range(1,9)))
 need(all(cs[f][1]=={1:(633+2*f,(65536,0,0,65536,0,0),None,eq)}for f in range(1,9)),'actual #650 child sequence')
 body=zlib.decompress(raw[8:]);at=W['rect'](body)[1]+4;original=b''.join(tag(k,d)for k,d in W['tags'](body,at)if k);out.mkdir()
 def pack(name,poses,extra=b''):
  unique=list(dict.fromkeys(poses.values()));bank=extra+b''.join(tag(39,A['sprite'](64001+i,list(row)))for i,row in enumerate(unique))
  bank+=tag(39,R['film'](65201,list(range(64001,64001+len(unique)))));data=body[:at]+original+bank+tag(0)
  with tempfile.TemporaryDirectory() as tmp:
   r=Path(tmp);swf=r/'source.swf';swf.write_bytes(raw[:4]+struct.pack('<I',8+len(data))+zlib.compress(data));images=R['raster'](jar,swf,r/'bank',65201,len(unique))
  clips={};origins={}
  for i,((ox,oy),im)in enumerate(images):
   box=im.getbbox();pix=im.crop(box);clips[i]=(pix.width,pix.height,pix.tobytes(),None,(0,0));origins[i]=[round(box[0]-.55-ox,8),round(box[1]-23.7-oy,8)]
  png,w,h,rects=W['build_atlas'](clips);(out/name).write_bytes(png)
  return dict(sheet=[w,h,sha(png)],rows={f:unique.index(v)for f,v in poses.items()},cells=[[i,*rects[i],*origins[i]]for i in range(len(unique))])
 art=pack('down-j.png',rows)
 raw70=bytes.fromhex('1e021a008a02cb000025cb8c443c7fa4b6b77f8000270105')
 extra=b''.join(tag(39,A['sprite'](64100+i,[b'\x06'+struct.pack('<HH',1,633+2*i)+b'\0']))for i in range(1,9))
 overlays={f:(raw70[:1]+raw70[2:4]+struct.pack('<H',64100+i)+raw70[6:-1],)for f,i in overRows.items()}
 light=pack('light.png',overlays,extra)
 m=dict(schema='bvn33-stock-rukia-shikai-down-j/v1',actor=952,source=sha(raw),art=art,light=light,child=650,childFrames=overRows,blend='lighten',markers=markers)
 text=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(text);print(sha(text),art['sheet'],light['sheet'])
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for k in ('source','jar','out'):p.add_argument(k,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
