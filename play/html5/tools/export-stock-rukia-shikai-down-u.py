#!/usr/bin/env python3
"""Offline #952 down U, source layers/marker, blue shadow and original cue."""
import argparse, json,runpy,struct,tempfile,zlib,subprocess,io,wave
from pathlib import Path
R=runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')))
A,W,T=R['AIR'],R['W'],R['TITLE'];J,B=A['J'],A['BASE']
need,sha,tag=W['require'],W['sha'],T['tag']
def export(source,jar,out):
 raw=source.read_bytes();need(sha(raw)==B['SOURCE_SHA'] and sha(jar.read_bytes())==T['FFDEC_SHA'],'wrong source')
 need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'private export')
 root=W['load_timeline'](raw);eq=J['COLOR_IDENTITY'];need(J['tracked_frames'](root,{3})[3][1]=={1:(952,B['OUTER'],'mc',eq)},'wrong outer')
 src=list(W['tags'](W['definition'](root,39,952),4));bodyTags=[(k,p) for k,p in src if k in (1,43) or k==26 and W['u16'](p,1) in (27,28) or k==28 and W['u16'](p) in (27,28)]
 bodies=J['tracked_frames'](bodyTags,set(range(442,479)))
 need(all(v[1]=={27:(510,B['BODY_MATRIX'],'bdmn',eq)} for v in bodies.values()),'source body')
 f=1;active={};rows={};cues=[];markers=[];labels=[]
 for k,p in src:
  if 442<=f<479:
   if k==26:
    d=W['u16'](p,1)
    if d in (23,24):
     if p[0] in (6,7):active[d]=b'\x06'+p[1:]
     elif p[0]==3:active[d]=active[d][:3]+p[3:5]+active[d][5:]
     elif p[0]==9:
      _,off=J['matrix'](active[d],5);active[d]=bytes([active[d][0]|8])+active[d][1:off]+p[3:]
     else:raise ValueError(f'unknown layer at F{f}')
    elif d==25:markers.append((f,p.hex()))
    else:raise ValueError('unexpected source down U placement')
   elif k==28:
    d=W['u16'](p);active.pop(d,None);markers.append((f,p.hex()))
   elif k in (15,89):cues.append((f,p.hex()))
   elif k==43:labels.append((f,p.rstrip(b'\0').decode()))
   elif k==1:
    need(set(active)==({23,24} if f>=459 else {23}),'source art depths')
    rows[f]=tuple(active[d] for d in sorted(active))
  if k==1:f+=1
 need(len(rows)==37 and labels==[(442,'招2')] and cues==[(444,'790200'),(461,'e50000')],'source U cue/label')
 need(markers==[(462,'361900fe01c8cf6453880bf31658cd017a683261746d00'),(464,'1900')],'source zh2 hit marker')
 # #229 is identical full DefineSound and StartSound to the already signed gigai provider.
 need(sha(W['definition'](root,14,229)[9:])=='2fe4b10b7370ab21f2fce9b2f345d752933a23c145d7ce807a6e3f604bdc3242','shared catch sound')
 d=W['definition'](root,14,633);need(d[2]==0x26 and struct.unpack_from('<Ih',d,3)==(10469,1633) and sha(d[9:])=='254d7a30dcc822e823f8e36375d3662db4702452c58da911e09b07e5a8c06645','original 633 sound')
 pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','-c:a','pcm_s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
 need(len(pcm)==13824*2,'source PCM length');bio=io.BytesIO()
 with wave.open(bio,'wb') as wav:wav.setparams((1,2,11025,0,'NONE','not compressed'));wav.writeframes(pcm[1633*2:(1633+10469)*2])
 wav=bio.getvalue();out.mkdir();(out/'cue-633.wav').write_bytes(wav)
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
 art=pack('down-u.png',rows);shadow=pack('shadow.png',{f:r for f,r in rows.items() if 451<=f<=456},True)
 m=dict(schema='bvn33-stock-rukia-shikai-down-u/v1',source=sha(raw),actor=952,art=art,shadow=shadow,marker=[462,463,[53092,0,0,85536,-104,-618]],audio=dict(id=633,frames=10469,bytes=len(wav),sha256=sha(wav)))
 txt=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(txt);print(sha(txt),art['sheet'],shadow['sheet'])
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for k in ('source','jar','out'):p.add_argument(k,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
