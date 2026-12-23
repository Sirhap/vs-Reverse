#!/usr/bin/env python3
"""Extract Gigai #499's actual F28–42 body and the (0,100,255) shadow.
Independent FFDec regular and parent-color projections check every unique cel.
"""
import argparse, json, runpy, struct, tempfile, zlib
from pathlib import Path
from PIL import Image

R = runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')))
A, W, T = R['AIR'], R['W'], R['TITLE']
BASE, J = A['BASE'], A['J']
need, sha, tag = W['require'], W['sha'], T['tag']
SHAPES = (31, 33, 35, 37)
# F28 start, F29 script, F38 brake, F43 immediate idle (not a visible dash frame).
POSES = (31, 33, 33, 33, 35, 35, 35, 35, 35, 37, 37, 37, 31, 31, 31)
MATRIX = (65536, 0, 0, 65536, -500, -402)


def color(pixels):
    p = bytearray(pixels)
    for i in range(0, len(p), 4):
        if p[i+3]:
            p[i+1] = min(255, p[i+1]+100)
            p[i+2] = 255
    return bytes(p)


def independent(raw, jar, clips):
    # Flash parent CXFORMWITHALPHA applied to an unmodified source DefineShape.
    bits = '10' + format(9, '04b') + ''.join(format(v, '09b') for v in (0,100,255,0))
    bits += '0' * (-len(bits) % 8)
    cx = int(bits, 2).to_bytes(len(bits)//8, 'big')
    b = zlib.decompress(raw[8:]); at = W['rect'](b)[1]+4
    records = b''.join(tag(k,d) for k,d in W['tags'](b,at) if k)
    extra = b''
    for i, sym in enumerate(SHAPES):
        placement = b'\x0a'+struct.pack('<HH',1,sym)+cx
        need(J['color_transform'](placement,5)[0]==((256,)*4,(0,100,255,0)), 'incorrect parent transform')
        extra += tag(39, A['sprite'](64001+i,[placement]))
    film = R['film'](65201,[*SHAPES,*range(64001,64005)])
    body = b[:at]+records+extra+tag(39,film)+tag(0)
    with tempfile.TemporaryDirectory() as tmp:
        td=Path(tmp);swf=td/'projection.swf'
        swf.write_bytes(raw[:4]+struct.pack('<I',len(body)+8)+zlib.compress(body))
        for i,((ox,oy),im) in enumerate(R['raster'](jar,swf,td/'bank',65201,8)):
            w,h,px,_,_=clips[SHAPES[i%4]]
            need(ox==oy==0 and im.width>=w and im.height>=h and im.getbbox()[2]<=w and im.getbbox()[3]<=h, 'registration changed')
            expected=Image.frombytes('RGBA',(w,h),px if i<4 else color(px))
            got=im.crop((0,0,w,h))
            # Transparent RGB is not observable in either renderer.
            ap,bp=got.tobytes(),expected.tobytes()
            need(ap[3::4]==bp[3::4] and all(ap[j:j+3]==bp[j:j+3] for j in range(0,len(ap),4) if ap[j+3]),f'FFDec mismatch at sample {i}')


def export(main, jar, out):
    need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]), 'fresh private output required')
    raw=BASE['get_source'](main);need(sha(raw)==BASE['SOURCE_SHA'] and sha(jar.read_bytes())==T['FFDEC_SHA'],'unrecognized sources')
    root=W['load_timeline'](raw);need(W['frame_states'](root,2)[1][1]=={1:(499,BASE['OUTER'],'mc')},'wrong Rukia form')
    rec=list(W['tags'](W['definition'](root,39,499),4));st=J['tracked_frames'](rec,set(range(28,43)))
    for f,expected in enumerate(POSES,28):
        label,slots=st[f]
        need(label==('瞬步' if f==28 else None) and set(slots)=={1,23,28},'unexpected timeline layers')
        need(slots[1][:3]==(6,(65536,0,0,65536,10,9),'AImain') and slots[28][:3]==(5,BASE['BODY_MATRIX'],'bdmn'),'unexpected hidden markers')
        need(slots[23]==(expected,MATRIX,None,J['COLOR_IDENTITY']),f'unexpected visible source pose F{f}')
    clips={s:W['shape_pixels'](root,s) for s in SHAPES}
    need(all((w,h,bit,off)==(60,47,s-1,(0,0)) for s,(w,h,_,bit,off) in clips.items()),'changed source hitbox or fills')
    independent(raw,jar,clips)
    png,w,h,rs=W['build_atlas'](clips)
    shadow,sw,sh,srs=W['build_atlas']({s:(iw,ih,color(px),bit,off) for s,(iw,ih,px,bit,off) in clips.items()})
    need((w,h,rs)==(sw,sh,srs),'misregistered shadow')
    cells=[dict(shape=s,bitmap=s-1,sx=rs[s][0],sy=rs[s][1],sw=rs[s][2],sh=rs[s][3],
                x=(MATRIX[4]+BASE['OUTER'][4])/20,y=(MATRIX[5]+BASE['OUTER'][5])/20) for s in SHAPES]
    files={'rukia.png':png,'shadow.png':shadow}
    m=dict(schema='bvn33-gigai-dash/v1',source=sha(raw),actor=499,outerFrame=2,label='瞬步',first=28,last=42,idleCallback=43,
           launch=29,brake=38,parentColorOffset=[0,100,255],width=w,height=h,
           files={name:sha(data) for name,data in files.items()},cells=cells,frames=[SHAPES.index(s) for s in POSES])
    out.mkdir()
    for name,data in files.items():(out/name).write_bytes(data)
    data=(json.dumps(m,ensure_ascii=False,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data)
    print(sha(data),w,h,m['files'])

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for key in ('main','jar','out'):p.add_argument(key,type=Path)
    a=p.parse_args();export(a.main,a.jar,a.out)
