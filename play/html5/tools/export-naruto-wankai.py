#!/usr/bin/env python3
"""Export base Naruto's two-part transform directly from the user-supplied SWF."""
import argparse,io,json,runpy,struct,subprocess,wave
from pathlib import Path
from PIL import Image
HERE=Path(__file__).resolve().parent
S=runpy.run_path(str(HERE/'export-stock-first-j.py'))
T=runpy.run_path(str(HERE/'export-stock-title-menu.py'))
def export(src,jar,out):
 raw=src.read_bytes();assert S['sha'](raw)==S['SOURCE']['naruto'][0] and S['sha'](jar.read_bytes())==T['FFDEC_SHA']
 root=S['load_timeline'](raw);get=lambda k,i:S['definition'](root,k,i)
 assert any(k==76 and b'\x05\x00bsface3\x00' in b for k,b in root)
 outer={737:(65536,0,0,65582,-13,-478),1302:(65536,0,0,65536,-15,-486)}
 assert [r[1] for r in S['frame_states'](root,3)[1:]]==[{1:(i,m,'mc')} for i,m in outer.items()]
 rows={};leaves=set();tinted=[];cues={};blank={}
 for sym,lo,hi,label in [(737,1258,1400,'万解'),(1302,902,1016,'开场'),(735,1,4,None)]:
  records=list(S['tags'](get(39,sym),4));n=1;found=[]
  for k,b in records:
   if lo<=n<=hi and k in (15,89):found.append((n,b.hex()))
   n+=k==1
  assert found=={737:[(1286,'e00202f4980200')],1302:[(902,'e0020b38ac02000b540800020000000000800080a691020000800080')],735:[]}[sym]
  if sym==735:assert n-1==4
  rows[sym]={}
  for n,(lab,ls) in S['tracked_frames'](records,set(range(lo,hi+1))).items():
   assert lab==(label if n==lo else None);paint=[]
   for depth,(sid,m,name,color) in sorted(ls.items()):
    if name:
     assert name=='AImain' and depth==1 and sid=={737:10,1302:738}[sym];continue
    if sym==735:
     assert sid in (728,730,732,734) and m==S['IDENTITY'] and color==((256,256,256,256),(255,-154,-255,0));tinted.append(sid)
    else:assert color==S['COLOR_IDENTITY']
    if sid==735:assert depth==24 and (sym==737 and n>=1286 or sym==1302 and n<=955)
    else:get(2,sid);leaves.add(sid)
    paint.append([depth,sid,*m])
   assert paint; rows[sym][n]=paint
 assert len(tinted)==4 and not any(row[1] in tinted for sym in outer for paint in rows[sym].values() for row in paint)
 del rows[735]
 png,size,cells,face=runpy.run_path(str(HERE/'naruto_bisha_art.py'))['art'](src,jar,leaves,get,S,T,5)
 # These four shapes are used only under #735's additive RGB transform. Apply
 # Flash's clamp to each original color channel, retaining the original alpha.
 im=Image.open(io.BytesIO(png)).convert('RGBA')
 for sid in tinted:
  x,y,w,h,*_=cells[sid];box=(x,y,x+w,y+h);red,green,blue,a=im.crop(box).split()
  part=Image.merge('RGBA',(red.point(lambda q:255),green.point(lambda q:max(0,q-154)),blue.point(lambda q:0),a))
  im.paste(part,box);cells[sid][-1]=S['sha'](part.tobytes())
 buf=io.BytesIO();im.save(buf,'PNG',compress_level=9);png=buf.getvalue()
 b=get(14,736);count,seek=struct.unpack_from('<Ih',b,3);assert (b[2],count,seek)==(0x2a,273024,0)
 dec=subprocess.run(['ffmpeg','-nostdin','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=b[9:],capture_output=True,check=True)
 assert len(dec.stdout)>=count*2 and not dec.stderr;out.mkdir(parents=True,exist_ok=True);files={'move.png':png,'bsface3.png':face}
 base=dict(file='sound-736.wav',rate=22050,samples=count,channels=1)
 wav=io.BytesIO()
 with wave.open(wav,'wb') as f:f.setparams((1,2,22050,0,'NONE','not compressed'));f.writeframes(dec.stdout[:count*2])
 files['sound-736.wav']=wav.getvalue();base['sha256']=S['sha'](wav.getvalue())
 m=dict(source=S['SOURCE']['naruto'][0],outer=outer,rows=rows,nested=tinted,cells=cells,atlas=dict(width=size[0],height=size[1],sha256=S['sha'](png)),face=dict(symbol=5,sha256=S['sha'](face)),audio={737:dict(**base,outPoint44=170228),1302:dict(**base,inPoint44=175160,outPoint44=545803,envelope=[[0,32768,32768],[168358,32768,32768]])})
 files['manifest.json']=(json.dumps(m,ensure_ascii=False,separators=(',',':'))+'\n').encode()
 for name,data in files.items():(out/name).write_bytes(data);print(name,len(data),S['sha'](data))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 for n in ('src','jar','out'):p.add_argument(n,type=Path)
 a=p.parse_args();export(a.src,a.jar,a.out)
