#!/usr/bin/env python3
"""Recover F2/#642 ordinary grounded 必杀 visual layers, detached missiles and authored PCM."""
import argparse,hashlib,io,json,math,runpy,struct,subprocess,tempfile,wave
from pathlib import Path
from PIL import Image
R=runpy.run_path(str(Path(__file__).with_name('export-stock-renji.py')))
W,T,J=R['W'],R['T'],R['J']
SOURCE='8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2'
OUTER=(65536,0,0,65536,20,-479)
BODY=(22012,0,0,72356,-126,-416)
MARKERS={519:(107,(65536,0,0,65536,1229,-140),'bs1atm'),530:(107,(65536,0,0,-65536,1134,-415),'bs1atm'),551:(340,(65536,0,0,65536,1369,-335),'bsatm')}
CUES={495:(320,'00'),516:(84,'03d00700006c6b0000'),519:(87,'01f00a0000'),527:(84,'03d00700006c6b0000'),530:(87,'01f00a0000'),544:(329,'00'),551:(341,'02faa80000')}
def rasterize(source,jar,g,leaves,tmp):
 rasters={}
 ids=','.join(map(str,sorted(leaves)))
 for fmt in ['svg','png']:
  p=subprocess.run(['java','-Djava.awt.headless=true','-Xmx400m','-jar',str(jar),'-selectid',ids,'-zoom','1','-format','shape:'+fmt,'-export','shape',str(tmp/fmt),str(source)],capture_output=True,check=True,timeout=180)
  assert b'Export finished.' in p.stdout
 for i in sorted(leaves):
  l,r,t,b=W['rect'](g(2,i),2)[0];assert T['translated_origin'](next((tmp/'svg').rglob(f'{i}.svg')))==(-l/20,-t/20)
  im=Image.open(next((tmp/'png').rglob(f'{i}.png'))).convert('RGBA');assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
  rasters[i]=(*im.size,im.tobytes(),None,(l,t))
 return rasters
def export(source,jar,out):
 raw=source.read_bytes();assert W['sha'](raw)==SOURCE and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
 root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i)
 assert W['frame_states'](root,2)[1][1]=={1:(642,OUTER,'mc')}
 actor=list(W['tags'](g(39,642),4))
 frame=1;cues={}
 for k,b in actor:
  if k==15 and 486<=frame<600:assert frame not in cues;cues[frame]=(W['u16'](b),b[2:].hex())
  if k==1:frame+=1
 assert cues==CUES
 leaves=set()
 def visible(layer):
  sym,mat,name,color=layer;assert name is None and color==J['COLOR_IDENTITY']
  leaves.add(sym);return [sym,mat]
 rows={}
 for f,(label,slots) in J['tracked_frames'](actor,set(range(486,600))).items():
  launch=next((i for i in MARKERS if i<=f<i+(4 if i==551 else 3)),None)
  assert set(slots)==({1,23,24,28} if launch else {1,23,28}) and label==('必杀' if f==486 else None)
  assert slots[28]==(16,BODY,'bdmn',J['COLOR_IDENTITY'])
  if launch: assert slots[24]==(*MARKERS[launch],J['COLOR_IDENTITY'])
  rows[f]=visible(slots[23])
 assert W['rect'](g(32,15),2)[0]==(0,1319,0,810) and W['frame_states'](W['tags'](g(39,16),4),1)[0][1]=={1:(15,W['IDENTITY'],None)}
 children={}
 for id,n,loop,hit,rect in [(107,9,4,5,(52412,0,0,119652,-946,-729)),(340,47,35,36,(42698,0,0,162823,-969,-1103))]:
  tags=list(W['tags'](g(39,id),4));assert W['u16'](g(39,id),2)==n and not any(k in (15,89) for k,_ in tags)
  layers={}
  for f,(label,slots) in J['tracked_frames'](tags,set(range(1,n+1))).items():
   assert label=={loop:'loop',hit:'hit'}.get(f)
   if f<hit:assert slots[2]==(16,rect,'main',J['COLOR_IDENTITY'])
   else:assert 2 not in slots
   assert set(slots)<= {1,2};layers[f]=visible(slots[1]) if 1 in slots else None
  children[id]=dict(layers=layers,loop=loop,hit=hit,main=rect)
 rasters={}
 with tempfile.TemporaryDirectory() as temp:
  tmp=Path(temp);rasters=rasterize(source,jar,g,leaves,tmp)
  assert any(k==76 and b'\x0e\x00bsface1\0' in b for k,b in root)
  T['ffdec'](jar,source,tmp/'face',None,'14','image','png')
  face=next((tmp/'face').rglob('*.png')).read_bytes()
  assert Image.open(io.BytesIO(face)).size==(169,120)
 png,w,h,rects=W['build_atlas'](rasters);out.mkdir(parents=True,exist_ok=True);(out/'actor.png').write_bytes(png)
 cells={i:[*rects[i],xy[0]/20,xy[1]/20] for i,(_,_,_,_,xy) in rasters.items()}
 (out/'face.png').write_bytes(face)
 audio={}
 for i,count,start,end,path in [(320,12647,0,12647,'sound-320.wav'),(84,15868,1000,13750,'../stock-ichigo-down-j/sound-84.wav'),(87,12691,1400,12691,'../stock-ichigo-ground-u/87.wav'),(329,22219,0,22219,'sound-329.wav'),(341,21629,0,21629,'sound-341.wav')]:
  b=g(14,i);assert b[2]==42 and struct.unpack_from('<Ih',b,3)==(count,1633)
  if i==341:end=0xa8fa//2
  pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=b[9:],capture_output=True,check=True).stdout
  assert len(pcm)>=(1633+end)*2
  buf=io.BytesIO()
  with wave.open(buf,'wb') as wav:wav.setparams((1,2,22050,0,'NONE','not compressed'));wav.writeframes(pcm[(1633+start)*2:(1633+end)*2])
  data=buf.getvalue()
  if not path.startswith('..'):(out/path).write_bytes(data)
  else:assert W['sha'](data)=={84:'2b49c5befa94b451983cbd5f037c8b4f41c199d8cba49a8763280444d719223b',87:'9f6dcd62d315028b4e558977da98f9ef6214505b474fe3de069b331b8fefc674'}[i]
  audio[i]=dict(path=path,count=end-start,rate=22050,bytes=len(data),sha256=W['sha'](data))
 audio[8]=dict(path='../kon-audio/kon-bisha.wav',count=13248,rate=11025,bytes=26540,sha256='3fd08b8a398f8410854e3c17ed530a8afda10b30e484e2ad4e5eaeb18e502740')
 manifest=dict(face=dict(path='face.png',symbol=14,width=169,height=120,sha256=W['sha'](face)),schema='ichigo-ground-bisha/v1',source=SOURCE,actor=642,outer=OUTER,body=BODY,rows=rows,markers=MARKERS,children=children,cells=cells,atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)),cues={488:8,**{f:q[0] for f,q in CUES.items()}},audio=audio)
 data=(json.dumps(manifest,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data);print(W['sha'](data),w,h,len(leaves))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for name in ['source','jar','out']:p.add_argument(name,type=Path)
 args=p.parse_args();export(args.source,args.jar,args.out)
