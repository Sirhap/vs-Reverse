"""Shared registered FFDec crops for the two first-form Naruto supers."""
import io,math,tempfile
from pathlib import Path
from PIL import Image

def art(src,jar,leaves,get,S,T,face_id,shape_types=None,sheet_size=(512,2048)):
 with tempfile.TemporaryDirectory() as temp:
  tmp=Path(temp);ids=",".join(map(str,sorted(leaves)))
  for fmt in ("png","svg"):T["ffdec"](jar,src,tmp/fmt,None,ids,"shape",fmt)
  portrait=None
  if face_id is not None:
   T["ffdec"](jar,src,tmp/"face",None,str(face_id),"image","png")
   portrait=next((tmp/"face").rglob("*.png")).read_bytes();assert Image.open(io.BytesIO(portrait)).size==(169,120)
  cells={};x=y=h=0;sheet=Image.new("RGBA",sheet_size)
  for sid in sorted(leaves):
   (l,r,t,b),_=S["rect"](get((shape_types or {}).get(sid,2),sid),2);assert T["translated_origin"](next((tmp/"svg").rglob(f"{sid}.svg")))==(-l/20,-t/20)
   im=Image.open(next((tmp/"png").rglob(f"{sid}.png"))).convert("RGBA");assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
   box=im.getbbox();im=im.crop(box)
   assert im.width+2<=sheet.width
   if x+im.width+2>sheet.width:x=0;y+=h;h=0
   cells[sid]=[x+1,y+1,*im.size,l/20+box[0],t/20+box[1],S["sha"](im.tobytes())];sheet.paste(im,(x+1,y+1));x+=im.width+2;h=max(h,im.height+2)
  assert y+h<=sheet.height;sheet=sheet.crop((0,0,sheet.width,y+h));b=io.BytesIO();sheet.save(b,"PNG",compress_level=9);png=b.getvalue()
 return png,sheet.size,cells,portrait
