#!/usr/bin/env python3
"""Offline type-6 XG_kanx2/#507 and snd_kan2/#29, using the original effect.swf."""
import argparse,json,runpy,struct,tempfile,zlib
from pathlib import Path
from PIL import Image
N=runpy.run_path(str(Path(__file__).with_name("export-naruto-first-j-effects.py")))
T=runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
S=N["swf"]
FRAMES=(1,2,3,5,7,9,11,13,15)
CACHE=(0,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8)
ORIGIN=(-132.4275115966797,-136.7775848388672)
SIZE=281.4775848388672
SOUND=("type6-impact.wav",22050,9024,1671,0x2a,2,20,"5d6687347eb1286c0b2977d576a1d66e4d92efb8da86e64ad33161ee93404ac1")
INITIAL=(bytes.fromhex("060100d8011b36cb3280"),bytes.fromhex("060200da01baf8dbe37180443fde1b6fc5a700"))

def export(effect,jar,out):
    if out.resolve().is_relative_to(Path(__file__).resolve().parents[3]):
        raise ValueError("private output outside checkout required")
    if S.sha(jar.read_bytes())!=T["FFDEC_SHA"]:raise ValueError("FFDec pin")
    raw,body,items=N["read_source"](effect,N["EFFECT_SHA"])
    if N["find_class"](items,507)!="XG_kanx2" or N["find_class"](items,29)!="snd_kan2":
        raise ValueError("Type6 SymbolClass")
    sprite,start,end=S.definition(items,39,507)
    if struct.unpack_from("<HH",sprite)!=(507,17):raise ValueError("Type6 root frames")
    f=1; slots={}; rows={}
    for k,p,*_ in S.tags(sprite,4):
        if k==26:
            d=S.u16(p,1)
            if p[0]==6:
                if f!=1 or p!=INITIAL[d-1]:raise ValueError("Type6 initial placement")
                slots[d]=p
            elif p[0]==3 and len(p)==5:
                slots[d]=slots[d][:3]+p[3:]+slots[d][5:]
            elif f==17 and d==1 and p==bytes.fromhex("070100fa01baf8dbe37180443fde1b6fc5a700"):
                slots[d]=bytes([6])+p[1:]
            else:raise ValueError("Unexpected Type6 placement")
        elif k==28:
            if f!=17 or p!=b"\x02\x00":raise ValueError("Type6 removal")
            del slots[2]
        elif k==1:
            if f<=16:
                want=(472,474+(f==2)*2) if f<=2 else (478+4*((f-3)//2),480+4*((f-3)//2))
                if tuple(S.u16(v,3) for v in slots.values())!=want or S.affine_bounds(items,list(slots.values()))!=(*ORIGIN,SIZE,SIZE):
                    raise ValueError(f"Type6 source frame {f}")
                if f in FRAMES: rows[f]=tuple(slots.values())
                elif tuple(slots.values())!=rows[FRAMES[CACHE[f-1]]]:raise ValueError("Type6 duplicate")
            elif tuple(S.u16(v,3) for v in slots.values())!=(506,):raise ValueError("Type6 terminal")
            f+=1
        elif k not in (0,45):raise ValueError("Unexpected Type6 tag")
    if f!=18 or len(rows)!=9:raise ValueError("Incomplete Type6 timeline")
    out.mkdir()
    bitmap=281;atlas=Image.new("RGBA",(bitmap+2,(bitmap+2)*len(FRAMES)));cells=[]
    with tempfile.TemporaryDirectory() as d:
        private=Path(d)
        for i,(frame,placements) in enumerate(rows.items()):
            data=struct.pack("<HH",507,1)+b"".join(S.raw_tag(26,p) for p in placements)+S.raw_tag(1)+S.raw_tag(0)
            swf=private/f"f{frame}.swf";clip=body[:start]+S.raw_tag(39,data)+body[end:]
            swf.write_bytes(raw[:4]+struct.pack("<I",len(clip)+8)+zlib.compress(clip))
            target=private/f"f{frame}"
            T["ffdec"](jar,swf,target,"507:1","507","sprite","png")
            with Image.open(next(target.rglob("*.png"))) as image:
                if image.mode!="RGBA" or any(n not in (281,282) for n in image.size):raise ValueError(f"Type6 raster {image.size}")
                cell=image.crop((0,0,bitmap,bitmap))
                if not cell.getbbox():raise ValueError("Blank Type6 cache frame")
                atlas.paste(cell,(1,1+i*(bitmap+2)))
            cells.append(dict(sourceFrame=frame,sx=1,sy=1+i*(bitmap+2),width=bitmap,height=bitmap,x=ORIGIN[0],y=ORIGIN[1]))
    png=out/"type6-impact.png";atlas.save(png,compress_level=9)
    N["AUDIO"][29]=SOUND
    sound=N["write_wave"](out,29,N["read_sound"](items,29),"ffmpeg")
    manifest=dict(schema="bvn33-stock-type6-impact/v1",effectSha256=N["EFFECT_SHA"],symbolId=507,hitType=6,soundId=29,sourceFrames=17,cachedCells=CACHE,removeBeforeSourceFrame=16,
      art=dict(file=png.name,width=atlas.width,height=atlas.height,sha256=S.sha(png.read_bytes()),cells=cells),audio=sound)
    file=out/"manifest.json";file.write_text(json.dumps(manifest,indent=2)+"\n")
    print(S.sha(file.read_bytes()))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("effect",type=Path);p.add_argument("ffdec",type=Path);p.add_argument("output",type=Path);a=p.parse_args();export(a.effect,a.ffdec,a.output)
