#!/usr/bin/env python3
"""Export only the three authentic bsface BitmapData linkages from stock Renji."""
import argparse,json,runpy,struct,tempfile,zlib
from pathlib import Path
from PIL import Image
R=runpy.run_path(str(Path(__file__).with_name('export-stock-renji.py')));W,T=R['W'],R['T']
def export(src,jar,out):
 data=src.read_bytes();assert W['sha'](data)==R['SHA'] and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
 tags=W['load_timeline'](data);assert W['frame_states'](tags,2)[1][1]=={1:(696,R['OUTER'],'mc')}
 classes={}
 for tag,p in tags:
  if tag!=76:continue
  pos=2
  for _ in range(W['u16'](p,0)):
   symbol=W['u16'](p,pos);end=p.index(0,pos+2);name=p[pos+2:end].decode();pos=end+1
   if name.startswith('bsface'):classes[name]=symbol
 assert classes=={'bsface1':4,'bsface2':3,'bsface3':2}
 out.mkdir(parents=True,exist_ok=True);faces={}
 with tempfile.TemporaryDirectory() as temp:
  td=Path(temp);T['ffdec'](jar,src,td,None,'2,3,4','image','png')
  for name,symbol in sorted(classes.items()):
   p=W['definition'](tags,36,symbol);assert p[2]==5 and struct.unpack_from('<HH',p,3)==(169,120)
   argb=zlib.decompress(p[7:]);assert len(argb)==169*120*4
   path=next(x for x in td.rglob('*.png') if x.stem==str(symbol) or x.stem.startswith(str(symbol)+'_'));png=path.read_bytes()
   im=Image.open(path).convert('RGBA');rgba=im.tobytes();assert im.size==(169,120) and rgba[3::4]==argb[0::4]
   # For every opaque native pixel compare all three channels independently.
   n=0
   for i in range(0,len(argb),4):
    if argb[i]==255:assert rgba[i:i+3]==argb[i+1:i+4];n+=1
   assert n>3000
   (out/(name+'.png')).write_bytes(png);faces[name]=dict(id=symbol,bytes=len(png),sha256=W['sha'](png),rgba=W['sha'](rgba),opaque=n)
 m=dict(schema='renji-bisha-faces/v1',source=R['SHA'],actor=696,width=169,height=120,faces=faces)
 raw=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(raw);print(W['sha'](raw),len(raw),faces)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('src',type=Path);p.add_argument('jar',type=Path);p.add_argument('out',type=Path);a=p.parse_args();export(a.src,a.jar,a.out)
