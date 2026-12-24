#!/usr/bin/env python3
"""Canonical #952 neutral U root graphic and independent #586 projectile."""
import argparse,json,runpy,struct,tempfile,zlib,subprocess,io,wave
from pathlib import Path
R=runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')))
A,W,T=R['AIR'],R['W'],R['TITLE'];J,B=A['J'],A['BASE']
need,sha,tag=W['require'],W['sha'],T['tag']
def export(source,jar,out):
 raw=source.read_bytes();need(sha(raw)==B['SOURCE_SHA'] and sha(jar.read_bytes())==T['FFDEC_SHA'],'wrong source')
 need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'private export')
 root=W['load_timeline'](raw);eq=J['COLOR_IDENTITY'];need(J['tracked_frames'](root,{3})[3][1]=={1:(952,B['OUTER'],'mc',eq)},'wrong outer')
 src=list(W['tags'](W['definition'](root,39,952),4))
 # Track the real body independently of earlier PlaceObject3 filter artwork.
 bodyTags=[(k,p) for k,p in src if k in (1,43) or k==26 and W['u16'](p,1) in (27,28) or k==28 and W['u16'](p) in (27,28)]
 body=J['tracked_frames'](bodyTags,set(range(399,428)))
 need(all(v[1]=={27:(510,B['BODY_MATRIX'],'bdmn',eq)} for v in body.values()),'root body')
 def rows(t,start,end,depth,flags):
  f=1;active=None;data={};cues=[];labels={};others=[]
  for k,p in t:
   if start<=f<=end:
    if k==26 and W['u16'](p,1)==depth:
     if p[0] in flags:active=bytes([p[0]&~1])+p[1:]
     elif p[0]==3 and active:active=active[:3]+p[3:5]+active[5:]
     else:raise ValueError(f'unsupported F{f} source layer')
    elif k==28 and W['u16'](p)==depth:active=None
    elif k in (15,89):cues.append([f,k,p.hex()])
    elif k==43:labels[f]=p.rstrip(b'\0').decode()
    elif k in (26,28,70):others.append((f,k,p.hex()))
    elif k==1:data[f]=active
   if k==1:f+=1
  need(len(data)==end-start+1 and all(data.values()),'incomplete visible frames')
  return data,cues,labels,others
 actors,cues,labels,others=rows(src,399,427,23,(6,7))
 need(cues==[[400,15,'2e0200'],[406,15,'330203bc02000048a30000']] and labels=={399:'招1'},'original U cues')
 need(others==[(399,28,'1800'),(407,26,'3618004a0219c033ec96017a683161746d00'),(410,28,'1800')],'original fire marker')
 need(all(J['matrix'](p,5)[0]==(65536,0,0,65536,-343,-1762) for p in actors.values()),'actor register')
 proj=list(W['tags'](W['definition'](root,39,586),4));pframes=J['tracked_frames'](proj,set(range(1,15)))
 main=(510,(38049,0,0,92715,359,758),'main',eq)
 need(all(pframes[f][1].get(2)==(main if f<=9 else None) for f in range(1,15)),'projectile hit body')
 bullets,bc,bl,bo=rows(proj,1,14,1,(14,15))
 need(not bc and bl=={6:'loop',10:'hit'},'projectile frame labels')
 body=zlib.decompress(raw[8:]);at=W['rect'](body)[1]+4
 original=b''.join(tag(k,d) for k,d in W['tags'](body,at) if k)
 out.mkdir()
 def pack(name,rows,anchor):
  unique=list(dict.fromkeys(rows.values()));bank=b''.join(tag(39,A['sprite'](64001+i,[row])) for i,row in enumerate(unique))
  bank+=tag(39,R['film'](65201,list(range(64001,64001+len(unique)))))
  data=body[:at]+original+bank+tag(0)
  with tempfile.TemporaryDirectory() as tmp:
   t=Path(tmp);swf=t/'source.swf';swf.write_bytes(raw[:4]+struct.pack('<I',8+len(data))+zlib.compress(data))
   images=R['raster'](jar,swf,t/'bank',65201,len(unique))
  clips={};origins={}
  for i,((ox,oy),im) in enumerate(images):
   box=im.getbbox();pix=im.crop(box);clips[i]=(pix.width,pix.height,pix.tobytes(),None,(0,0))
   origins[i]=[round(box[0]+anchor[0]-ox,8),round(box[1]+anchor[1]-oy,8)]
  png,w,h,rects=W['build_atlas'](clips);(out/name).write_bytes(png)
  return dict(sheet=[w,h,sha(png)],rows={f:unique.index(v) for f,v in rows.items()},cells=[[i,*rects[i],*origins[i]] for i in range(len(unique))])
 art=pack('actor.png',actors,(-.55,-23.7));bullet=pack('bullet.png',bullets,(0,0))
 audio=[]
 for frame,ident,count,decoded,digest,ip,op in [(400,558,8848,11520,'e6eb31fb4203cdbdb8c9bd5e0cc45256cc4031c585e21f62a0b8f31cf041c9e0',0,35392),(406,563,10816,13824,'5b21a8b808fd4dd56141effdbe5c8feec2e62183fb4d6d70845ef1ae98c0fef5',700,41800)]:
  d=W['definition'](root,14,ident);payload=d[9:]
  need(d[2]==0x26 and struct.unpack_from('<Ih',d,3)==(count,1633) and sha(payload)==digest,'original source sound')
  pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','-c:a','pcm_s16le','pipe:1'],input=payload,capture_output=True,check=True).stdout
  need(len(pcm)==decoded*2,'original decoded frames')
  bio=io.BytesIO()
  with wave.open(bio,'wb') as wav:
   wav.setparams((1,2,11025,0,'NONE','not compressed'));wav.writeframes(pcm[(1633+ip//4)*2:(1633+op//4)*2])
  data=bio.getvalue();name=f'cue-{ident}.wav';(out/name).write_bytes(data)
  audio.append(dict(frame=frame,id=ident,inPoint=ip,outPoint=op,file=name,samples=(op-ip)//4,sha256=sha(data),bytes=len(data)))
 m=dict(schema='bvn33-stock-rukia-shikai-ground-u/v1',source=sha(raw),actorSymbol=952,actor=art,bulletSymbol=586,bullet=bullet,spawn=[-511/20,-1546/20,-11/20,-474/20],hitBox=[359/20,758/20,1319*38049/65536/20,810*92715/65536/20],audio=audio)
 txt=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(txt);print(sha(txt),art['sheet'],bullet['sheet'])
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for k in ('source','jar','out'):p.add_argument(k,type=Path)
 a=p.parse_args();export(a.source,a.jar,a.out)
