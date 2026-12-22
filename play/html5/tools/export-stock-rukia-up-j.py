#!/usr/bin/env python3
"""Reproduce #499 W+J and its registered blue afterimage; FFDec is not Adobe pixel parity."""
from pathlib import Path
import argparse, runpy, tempfile, struct, zlib, json
from PIL import Image
parser=argparse.ArgumentParser(description=__doc__)
for key in ('main','ffdec','out'):parser.add_argument(key,type=Path)
args=parser.parse_args()
dst=args.out.resolve()
A=runpy.run_path(str(Path(__file__).with_name('export-stock-rukia-air-j.py')))
B,T,W,J=[A[k] for k in ('BASE','TITLE','W','J')]
tag,need,sha=T['tag'],W['require'],W['sha']; jar=args.ffdec; raw=B['get_source'](args.main)
need(not dst.exists() and not dst.is_relative_to(Path(__file__).resolve().parents[3]),'new private output required')
need(sha(raw)==B['SOURCE_SHA'] and sha(jar.read_bytes())==T['FFDEC_SHA'],'wrong sources')
root=W['load_timeline'](raw); need(W['frame_states'](root,2)[1][1]=={1:(499,B['OUTER'],'mc')},'wrong form')
act=W['definition'](root,39,499); rec=list(W['tags'](act,4)); states=J['tracked_frames'](rec,set(range(302,330))); iden=J['COLOR_IDENTITY']
actorM=(65536,0,0,65536,-351,-1224); slashM=(35030,-41106,19752,16832,-1049,1023)
hitM=(22307,22307,-85099,85100,338,-421); slashCx=((256,256,256,210),(0,158,255,0))
child=W['definition'](root,39,70); cs=W['frame_states'](W['tags'](child,4),8)
need(W['u16'](child,2)==8 and all(sl=={1:(55+2*i,W['IDENTITY'],None)} for i,(_,sl) in enumerate(cs)),'no matching #70 timeline')
for f,(label,v) in states.items():
 sh=184 if f<304 else 186 if f<306 else 188 if f<317 else 190
 need(label==('砍技2' if f==302 else None) and v[23]==(sh,actorM,None,iden) and v[28]==(5,B['BODY_MATRIX'],'bdmn',iden)
      and set(v)==({1,23,24,26,28} if 306<=f<=310 else {1,23,28}),'unexpected form frame')
 if 306<=f<=310:need(v[24]==(5,hitM,'kj2atm',iden) and v[26]==(70,slashM,None,slashCx),'bad matrix/color')
f=1; planes={}; sounds=[]
for k,p in rec:
 if k==1:f+=1
 elif 302<=f<=328 and k in (15,89):sounds.append((f,k,p.hex()))
 elif 302<=f<=328 and k==26 and W['u16'](p,1) in (23,26):planes[f,W['u16'](p,1)]=p
need(sounds==[(306,15,'980000'),(306,15,'8f00080100000000914fb950')],'bad original cues')
body=zlib.decompress(raw[8:]);start=W['rect'](body)[1]+4;original=list(W['tags'](body,start))
ALL=[(184,0),(186,0)]+[(188,k) for k in range(1,9)]+[(188,0),(190,0)]
u16=lambda v:struct.pack('<H',v)
def raster(swf, out, ident, n):
 ids=str(ident)
 for fmt in ('svg','png'):
  T['ffdec'](jar,swf,out/fmt,f'{ids}:1-{n}',ids,'sprite',fmt)
 rows=[]
 for i in range(1,n+1):
  svg=next((out/'svg').rglob(f'{i}.svg'))
  o=T['translated_origin'](svg)
  with Image.open(next((out/'png').rglob(f'{i}.png'))) as im:
   im=im.convert('RGBA');need(im.getbbox(),'empty')
   rows.append((o,im))
 return rows
def sprite(id,placements):
 return A['sprite'](id,placements)
def place1(depth,id):
 return b'\x06'+u16(depth)+u16(id)+b'\0'
def color(id,blue):
 if not blue:return place1(1,id)
 bits='10'+format(9,'04b')+''.join(format(i,'09b') for i in [0,100,255,0]);bits+='0'*(-len(bits)%8);cx=int(bits,2).to_bytes(len(bits)//8,'big')
 p=b'\x0a'+u16(1)+u16(id)+cx;need(J['color_transform'](p,5)[0]==((256,256,256,256),(0,100,255,0)),'wrong parent tint');return p
def swf(tags):
 data=body[:start]+b''.join(tag(t,b) for t,b in tags)
 return raw[:4]+struct.pack('<I',len(data)+8)+zlib.compress(data)
def ground(sh):return b'\x06'+u16(23)+u16(sh)+planes[302,23][5:]
# Incremental reconstruction: keep the exact original first placement and subsequent
# character-only replacement. The independent strip renderer instead uses the resolved slots.
def ground_by_tags(sh):
 d=planes[302,23]
 if sh!=184:d=d[:3]+planes[{186:304,188:306,190:317}[sh],23][3:5]+d[5:]
 return bytes([d[0]&~1])+d[1:]
def replace_sh(p,id):return p[:3]+u16(id)+p[5:]
def film(id,placements):
 out=[]
 for i,p in enumerate(placements):
  if i:out.append(tag(28,u16(1)))
  out.extend([tag(26,p),tag(1)])
 return struct.pack('<HH',id,len(placements))+b''.join(out)+tag(0)
universe={W['u16'](v) for k,v in original if k in (2,6,7,10,11,14,20,21,22,32,33,34,35,36,37,39,46,48,75,83,84,87,88,90,91)}
need(not any(64000<=id<=65200 for id in universe),'temporary symbol collision')
def bank(blue):
 tmp=[]
 for k in range(1,9):
  tmp.append((39,sprite(65000+k,[place1(1,55+2*(k-1))])))
 placed=[]
 for idx,(sh,k) in enumerate(ALL):
  layers=[ground(sh)]
  if k:layers.append(replace_sh(planes[306,26],65000+k))
  tmp.append((39,sprite(64001+idx,layers)));placed.append(color(64001+idx,blue))
 tmp.append((39,film(65200,placed)))
 return swf([(k,v) for k,v in original if k]+tmp+[(0,b'')])
def control(blue,sh,k):
 tags=[]
 # Same FFDec sampling origin in both renderings: frame 2 is never requested,
 # but contains the full film for identical bounds. Frame 1 uses the independently
 # resolved original #499/#70 and only it contributes to this control's pixels.
 bankbody=zlib.decompress(bank(blue)[8:]);bt=list(W['tags'](bankbody,W['rect'](bankbody)[1]+4))
 for typ,buf in bt:
  if typ==39 and W['u16'](buf)==499:buf=sprite(499,[ground_by_tags(sh)]+([planes[306,26]] if k else []))
  elif typ==39 and W['u16'](buf)==70 and k:buf=sprite(70,[place1(1,55+2*(k-1))])
  if typ==0: tags.append((39,film(65201,[color(499,blue),place1(1,65200)])))
  tags.append((typ,buf))
 return swf(tags)
def masked(im):
 box=im.getbbox();return (box,im.crop(box))
def write(d,rows,checked,blue):
 cells={};origins={}
 for idx,(origin,im) in enumerate(rows):
  cells[idx]=(im.width,im.height,im.tobytes(),None,(0,0));origins[idx]=origin
 png,w,h,rects=W['build_atlas'](cells)
 layout=[]
 for f in range(302,329):
  if blue and not 306<=f<=316:continue
  shape=states[f][1][23][0]
  for t in (range(1,9) if 26 in states[f][1] else [0]):
   idx=ALL.index((shape,t));sx,sy,sw,sh=rects[idx];ox,oy=origins[idx]
   layout.append(dict(frame=f,child=t,sx=sx,sy=sy,sw=sw,sh=sh,x=round(-.55-ox,8),y=round(-23.7-oy,8),width=sw,height=sh))
 m={'sourceSha256':sha(raw),'actor':499,'form':2,'baseMatrix':actorM,'slashSymbol':70,'slashMatrix':slashM,'slashColor':slashCx,'hitMatrix':hitM,
 'visibleFrom':306 if blue else 302,'last':316 if blue else 328,'idleCallback':329,'parentOffset':[0,100,255,0] if blue else None,
 'renderer':'FFDec 26.6.0, not Adobe runtime pixel parity. Child alternatives are artwork, not a timing assertion.',
 'art':dict(file='rukia.png',sha256=sha(png),width=w,height=h),'isolatedComparisons':checked,'frames':layout}
 data=(json.dumps(m,indent=2)+'\n').encode()
 pin='c68e816b630e5118e0c19b0d93e1fefc63c6b8e95282607ab0bc72417ea6d150' if blue else '26d68dd53610ee28812fa09915a45ff343c6e35f3b7ce63ec79ed67973581377'
 need(sha(data)==pin,'noncanonical W+J export: '+d.name)
 return d,png,data
with tempfile.TemporaryDirectory() as scratch:
 s=Path(scratch);all_rows={};output=[]
 for blue in (False,True):
  nm='blue' if blue else 'base'
  bankfile=s/(nm+'.swf');bankfile.write_bytes(bank(blue));rows=raster(bankfile,s/nm,65200,len(ALL));checks=[]
  # Explicitly isolate six different authored actor/slash layouts incl. the first
  # and last active frames; compare only at exact equal world-space sample phases.
  for f,c in [(302,0),(304,0),(306,2),(307,3),(308,4),(309,5),(310,6),(311,0),(317,0)]:
   shape=states[f][1][23][0];idx=ALL.index((shape,c));fr=s/f'{nm}-{f}.swf';fr.write_bytes(control(blue,shape,c))
   (so,single),=raster(fr,s/(nm+str(f)),65201,1);o,im=rows[idx];box,a=masked(im);bb,b=masked(single)
   delta=[round(so[j]-o[j],8) for j in (0,1)]
   if a.size==b.size and a.tobytes()==b.tobytes() and all(abs((bb[j]-so[j])-(box[j]-o[j]))<1e-5 for j in (0,1)):
    checks.append(dict(frame=f,child=c,matchedWorldPixels=True,rgba=sha(a.tobytes()),delta=delta))
   else:
    checks.append(dict(frame=f,child=c,matchedWorldPixels=False,delta=delta,isolatedCrop=a.size,otherCrop=b.size))
   print(nm,'F',f,c,checks[-1],flush=True)
  need(all(v['matchedWorldPixels'] for v in checks),'independent registered controls differ')
  output.append(write(dst/('stock-rukia-up-j-shadow' if blue else 'stock-rukia-up-j'),rows,checks,blue))
  all_rows[blue]=rows
 for (o,im),(ob,tint) in zip(all_rows[False],all_rows[True]):
  need(o==ob and im.size==tint.size and im.getchannel('A').tobytes()==tint.getchannel('A').tobytes(),'shadow placement/alpha')

 dst.mkdir(mode=0o700,parents=True)
 for d,png,data in output:
  d.mkdir(mode=0o700);(d/'rukia.png').write_bytes(png);(d/'manifest.json').write_bytes(data);print(d.name,sha(data))
