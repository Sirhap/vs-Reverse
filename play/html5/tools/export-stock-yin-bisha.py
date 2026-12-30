#!/usr/bin/env python3
"""Signed #435 original Bisha actor/collision/voice/linked face source layers."""
import argparse,json,math,runpy,struct,subprocess,zlib
from collections import defaultdict
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
ROOT=Path(__file__).parent
X=runpy.run_path(str(ROOT/'export-stock-yin-chain.py'));Y,W,J,T=X['Y'],X['W'],X['J'],X['T'];SHA=X['SHA'];ACTOR=X['ACTOR'];OUTER=X['OUTER']
SPECS={
 'neutral-bisha':('必杀',596,662,{602:[230],624:[231]},{'bs':[627,628,629]},set(range(599,623)),4),
 'upper-bisha':('上必杀',671,763,{696:[187],701:[293]},{'sbs':list(range(698,735)),'sbs1':list(range(735,742))},set(range(671,696)),4),
 'super-bisha':('超必杀',786,916,{790:[342],821:[187],823:[393]},{'cbs1':list(range(823,882)),'cbs':[885,886,887]},set(range(786,823)),5)
}
SHARED_AUDIO={187:('stock-yin-direction-u','b48ae58958227eed633cf6122e4a8e64777e828ea5bda1ba94855cfde12d965c')}
SHARED_FACE={'upper-bisha':'stock-yin-neutral-bisha'}
RGB_IDENTITY=((256,256,256),(0,0,0))
def export(assets,jar,out,group):
 label,start,end,cues,hit_frames,body_empty,face_id=SPECS[group]
 source=assets/'fighter/yin.swf';raw=source.read_bytes()
 assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
 config=(assets/'config/fighter.xml').read_bytes()
 assert W['sha'](config)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
 assert ET.fromstring(config).find('./fighter[@id="yin"]/file').attrib==dict(url='assets/fighter/yin.swf',startFrame='1')
 tags=W['load_timeline'](raw);g=lambda k,i:W['definition'](tags,k,i)
 assert W['frame_states'](tags,2)[1][1]=={1:(435,OUTER,'mc')}
 assert W['rect'](g(32,6),2)[0]==(0,1319,0,810)
 assert W['frame_states'](W['tags'](g(39,7),4),1)[0][1]=={1:(6,W['IDENTITY'],None)}
 # One native root screen blend at F626; decode only its proved field.
 f=1;converted=[];blend={};placed={};phases={};blends={};wanted=set(range(start,end+1));actual=defaultdict(list);labels={};p3=0
 for k,b in W['tags'](g(39,435),4):
  if k in (26,70):
   flag=b[0];dep=W['u16'](b,1 if k==26 else 2)
   if flag&2 and not flag&1:placed[dep]=f;blend.pop(dep,None)
   if k==70:
    assert f==626 and b.hex()=='16021a0004011a00ab9d00710204' and dep==26
    p3+=1;blend[dep]=4;k,b=26,bytes([flag])+b[2:-1]
  elif k==28:
   dep=W['u16'](b);blend.pop(dep,None);placed.pop(dep,None)
  if k==43:labels[f]=b.split(b'\0')[0].decode()
  if k==15 and f in wanted:assert b[2:]==b'\0';actual[f].append(W['u16'](b))
  converted.append((k,b))
  if k==1:
   if f in wanted:phases[f]=dict(placed);blends[f]=dict(blend)
   f+=1
 assert f==1167 and p3==1 and labels[start]==label and dict(actual)==cues
 states=J['tracked_frames'](converted,wanted)
 rows={};hits=defaultdict(list);missing_body=[];variants={};next_variant={};leaves=set();nested={}
 if group=='neutral-bisha':
  clip=g(39,260);assert W['u16'](clip,2)==18
  cells=[]
  for _,slots in J['tracked_frames'](W['tags'](clip,4),set(range(1,19))).values():
   if not slots:cells.append(None);continue
   assert list(slots)==[1]
   sym,mat,name,color=slots[1];assert name is None and color==J['COLOR_IDENTITY'] and mat==W['IDENTITY']
   leaves.add(sym);cells.append([sym,mat])
  assert [x[0] if x else None for x in cells]==list(range(233,256,2))+[255,257,257,259,None,None]
  # Timeline_7.frame17() stops this native child while it has no visual.
  nested[260]=cells[:17]
 for f,(_,slots) in states.items():
  visual=[];body=None;attack=None
  for dep,(sym,mat,name,color) in sorted(slots.items()):
   if name:
    if name=='AImain':continue
    assert sym==7 and color==J['COLOR_IDENTITY']
    if name=='bdmn':assert body is None;body=mat
    else:
     assert name.endswith('atm') and name[:-3] in hit_frames and attack is None
     attack=[name[:-3],mat];hits[name[:-3]].append(f)
    continue
   mul,add=color;assert add[3]==0 and 0<=mul[3]<=256
   rgb=(mul[:3],add[:3]);alpha=mul[3]
   if sym in nested:
    assert rgb==RGB_IDENTITY and alpha==256 and dep==26 and phases[f][dep]==626 and blends[f][dep]==4
    visual.append([sym,mat,alpha,min(f-626,16),'screen']);continue
   leaves.add(sym);key=sym
   if rgb!=RGB_IDENTITY:
    assert dep==24 and len(set(rgb[0]))==len(set(rgb[1]))==1 and (rgb[0][0],rgb[1][0]) in {(0,255),(205,51),(154,102),(102,153),(51,204)}
    index=(sym,rgb)
    if index not in next_variant:next_variant[index]=200000+len(next_variant);variants[next_variant[index]]=index
    key=next_variant[index]
   visual.append([key,mat,alpha,0])
  assert visual
  if body is None:missing_body.append(f)
  rows[f]=[visual,body,attack]
 assert set(missing_body)==body_empty and dict(hits)==hit_frames
 rasters={};dest=out/('stock-yin-'+group);dest.mkdir(parents=True,exist_ok=True)
 with TemporaryDirectory() as temp:
  tmp=Path(temp);ids=','.join(map(str,sorted(leaves)))
  for fmt in ('svg','png'):
   proc=subprocess.run(['java','-Djava.awt.headless=true','-Xmx480m','-jar',str(jar),'-selectid',ids,'-zoom','1','-format','shape:'+fmt,'-export','shape',str(tmp/fmt),str(source)],capture_output=True,check=True,timeout=180)
   assert b'Export finished.' in proc.stdout
  for leaf in leaves:
   shape=[b for k,b in tags if k in (2,22,32,83) and W['u16'](b)==leaf];assert len(shape)==1
   l,r,top,bot=W['rect'](shape[0],2)[0];assert T['translated_origin'](next((tmp/'svg').rglob(f'{leaf}.svg')))==(-l/20,-top/20)
   im=Image.open(next((tmp/'png').rglob(f'{leaf}.png'))).convert('RGBA');assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
   rasters[leaf]=(*im.size,im.tobytes(),None,(l,top))
  classes={}
  for k,b in tags:
   if k!=76:continue
   q=2
   for _ in range(W['u16'](b,0)):
    sym=W['u16'](b,q);e=b.index(0,q+2);name=b[q+2:e].decode();q=e+1
    if name.startswith('bsface'):classes[name]=sym
  assert classes=={'bsface1':4,'bsface2':5}
  T['ffdec'](jar,source,tmp/'face',None,str(face_id),'image','png')
  p=g(36,face_id);assert p[2]==5 and struct.unpack_from('<HH',p,3)==(169,120)
  argb=zlib.decompress(p[7:]);assert len(argb)==169*120*4
  file=next(x for x in (tmp/'face').rglob('*.png') if x.stem==str(face_id) or x.stem.startswith(str(face_id)+'_'))
  png_face=file.read_bytes();face_image=Image.open(file).convert('RGBA');assert face_image.size==(169,120);rgba=face_image.tobytes();assert rgba[3::4]==argb[0::4]
  opaque=0
  for i in range(0,len(argb),4):
   if argb[i]==255:assert rgba[i:i+3]==argb[i+1:i+4];opaque+=1
  assert opaque>3000
  sha=W['sha'](png_face);face=dict(path='face.png',width=169,height=120,sha256=sha,sourceSymbol=face_id,opaque=opaque,rgba=W['sha'](rgba))
  if group in SHARED_FACE:
   face['path']=f'../{SHARED_FACE[group]}/face.png'
   prior=dest.parent/SHARED_FACE[group]/'face.png'
   if prior.exists():assert prior.read_bytes()==png_face
  else:(dest/'face.png').write_bytes(png_face)
 for key,(leaf,(mul,add)) in variants.items():
  iw,ih,pixels,_,origin=rasters[leaf];px=bytearray(pixels)
  for i in range(0,len(px),4):
   if px[i+3]:
    for c in range(3):px[i+c]=min(255,max(0,px[i+c]*mul[c]//256+add[c]))
  rasters[key]=(iw,ih,bytes(px),None,origin)
 used={r[0] for layers,_,_ in rows.values() for r in layers if r[0] not in nested}
 for cells in nested.values():used.update(c[0] for c in cells if c is not None)
 tiles={k:rasters[k] for k in sorted(used)}
 png,width,height,rects=W['build_atlas'](tiles);(dest/'actor.png').write_bytes(png)
 cells={k:[*rects[k],origin[0]/20,origin[1]/20] for k,(_,_,_,_,origin) in tiles.items()}
 audio={i:Y['decode_sound'](g,i,dest/f'sound-{i}.wav') for i in sorted({i for v in cues.values() for i in v})}
 for i,(owner,pin) in SHARED_AUDIO.items():
  if i in audio:
   prior=audio[i];assert prior['sha256']==pin;(dest/f'sound-{i}.wav').unlink();prior['path']=f'../{owner}/sound-{i}.wav'
 children={s:[[s,W['IDENTITY']]] for s in sorted(used)};children.update(nested)
 m=dict(schema='yin-'+group+'/v1',actor=ACTOR,source=SHA,outer=OUTER,groups={label:[start,end]},rows=rows,children=children,colorVariants=variants,cells=cells,cues=cues,audio=audio,voices={},faces={'cutin':face},
  atlas=dict(path='actor.png',width=width,height=height,sha256=W['sha'](png)))
 doc=(json.dumps(m,separators=(',',':'),ensure_ascii=False)+'\n').encode();(dest/'manifest.json').write_bytes(doc)
 print(group,W['sha'](doc),len(doc),len(png),face,audio,flush=True)
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for name in ('assets','jar','out'):p.add_argument(name,type=Path)
 p.add_argument("--group",choices=SPECS,required=True);a=p.parse_args();export(a.assets,a.jar,a.out,a.group)
