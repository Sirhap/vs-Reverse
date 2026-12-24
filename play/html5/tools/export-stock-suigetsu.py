#!/usr/bin/env python3
"""Export source-authenticated original Suigetsu actor and its two real hit markers."""
import argparse,io,json,math,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha']
PIN='394b86d054880895b092c1bc78d626924726c7447ae430b47832b17077c322dd'
def export(assets,jar,out):
 src=assets/'fighter/fz/suigetsu.swf';raw=src.read_bytes()
 assert sha(raw)==PIN and len(raw)==19185 and sha(jar.read_bytes())==T['FFDEC_SHA']
 xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
 ent=ET.fromstring(xml).find("./fighter[@id='suigetsu']")
 assert ent.get('comic_type')=='1' and ent.find('file').get('url')=='assets/fighter/fz/suigetsu.swf'
 assert not out.exists();out.mkdir(parents=True);faces={}
 for role,key in [('small','url'),('big','big_url')]:
  name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA')
  file=p.name.replace('_','-');(out/file).write_bytes(b);faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
 root=list(W['load_timeline'](raw));get=lambda k,i:W['definition'](root,k,i)
 f=1;cues={}
 for k,b in root:
  if k==1:f+=1
  if k in (15,89):assert k==15 and b[2:]==b'\0';cues[f]=W['u16'](b)
 assert f==77 and cues=={44:15,53:15}
 frames=J['tracked_frames'](root,set(range(1,77)))
 assert frames[1]==(None,{}) and W['rect'](get(32,13),2)[0]==(0,1319,0,810)
 assert J['tracked_frames'](W['tags'](get(39,14),4),[1])[1][1][1][0]==13
 leaves={};actor={};hits={}
 for f in range(2,76):
  _,slots=frames[f];paint=[]
  for i,m,n,c in slots.values():
   if n:
    assert i==14 and m[1:3]==(0,0) and c==J['COLOR_IDENTITY'] and n in ['atm1','atm2']
    hits[f]=dict(id=n,box=[m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20])
   else:
    assert c in [J['COLOR_IDENTITY'],((256,256,256,179),(-235,-109,-132,0))]
    assert i not in leaves or leaves[i]==c
    leaves[i]=c
    paint.append([i,*[v/65536 for v in m[:4]],m[4]/20,m[5]/20])
  actor[f]=paint
 assert list(hits)==[44,45,46,54,55,56]
 table={}
 with TemporaryDirectory() as tmp:
  d=Path(tmp);ids=','.join(map(str,sorted(leaves)))
  for fmt in ['png','svg']:T['ffdec'](jar,src,d/fmt,None,ids,'shape',fmt)
  for i,c in leaves.items():
   b=get(2,i);l,r,t,bottom=W['rect'](b,2)[0]
   assert T['translated_origin'](next((d/'svg').rglob(f'{i}.svg')))==(-l/20,-t/20)
   im=Image.open(next((d/'png').rglob(f'{i}.png'))).convert('RGBA')
   assert im.size==(math.ceil((r-l)/20),math.ceil((bottom-t)/20))
   bitmap=get(36,i-1);assert bitmap[2] in (3,5)
   w,h=struct.unpack_from('<HH',bitmap,3)
   if bitmap[2]==5:
    argb=W['_idle']['inflate'](bitmap[7:],w*h*4);alpha=argb[::4]
   else:
    n=bitmap[7]+1;raw=zlib.decompress(bitmap[8:]);palette=raw[:n*4];idx=raw[n*4:];stride=(w+3)&~3
    assert len(idx)==stride*h
    alpha=bytes(palette[idx[y*stride+x]*4+3] for y in range(h) for x in range(w))
   assert (w,h)==im.size and im.tobytes()[3::4]==alpha,(i,w,h,im.size)
   original=sha(im.tobytes())
   if c!=J['COLOR_IDENTITY']:
    # Native PlaceObject CXFORM; RGB additions and alpha multiplier only.
    srcPx=im.tobytes();m,a=c;pixels=bytearray(len(srcPx))
    for j,v in enumerate(srcPx):pixels[j]=max(0,min(255,v*m[j%4]//256+a[j%4]))
    im=Image.frombytes('RGBA',im.size,bytes(pixels))
   table[i]=(*im.size,im.tobytes(),i-1,(l,t),original,c)
 png,w,h,rects=W['build_atlas']({i:row[:5] for i,row in table.items()});(out/'actor.png').write_bytes(png)
 cells={i:[*rects[i],xy[0]/20,xy[1]/20,sha(px),sha(px[3::4]),original,c] for i,(_,_,px,_,xy,original,c) in table.items()}
 d=get(14,15);assert d[2]==38;count,seek=struct.unpack_from('<Ih',d,3);assert (count,seek)==(4130,1661)
 pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout;assert (count+seek)*2<=len(pcm)
 p=out/'sound-15.wav'
 with wave.open(str(p),'wb') as wav:wav.setparams((1,2,11025,0,'NONE','not compressed'));wav.writeframes(pcm[seek*2:(seek+count)*2])
 audio=dict(path=p.name,count=count,hz=11025,sha256=sha(p.read_bytes()))
 doc=(json.dumps(dict(schema='suigetsu/v1',source=PIN,sourceMember='assets/fighter/fz/suigetsu.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,actor=actor,hits=hits,
     sourceFrames=76,remove=75,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
 (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for s in ('assets','jar','out'):p.add_argument(s,type=Path)
 a=p.parse_args();export(a.assets,a.jar,a.out)
