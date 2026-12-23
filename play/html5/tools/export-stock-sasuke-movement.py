#!/usr/bin/env python3
"""Export #548 base Sasuke only; verify source transforms and bitmap/clipped shapes."""
import argparse
import json
import math
from pathlib import Path
import runpy
from tempfile import TemporaryDirectory
from PIL import Image

TOOLS=Path(__file__).parent
W=runpy.run_path(str(TOOLS/'export-stock-walk.py'))
T=runpy.run_path(str(TOOLS/'export-stock-title-menu.py'))
J=T['_SPRITES']
SHA='381e2c4555b64aba45d3b3bfe2074e3f6799ec984c4eba0a9ac6144f5d23a105'
OUT=(65536,0,0,65582,-11,-454)
BODY=(21529,0,0,89026,-216,-638)
LABELS={1:'站立',10:'走',52:'起跳',57:'跳',62:'跳中',67:'落',72:'落地'}
def export(source,jar,dest):
    raw=source.read_bytes()
    assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    root=W['load_timeline'](raw)
    get=lambda kind,id:W['definition'](root,kind,id)
    parent=W['frame_states'](root,3)
    assert parent[1][1]=={1:(548,OUT,'mc')} and parent[2][1][1][0]==966
    actor=get(39,548)
    assert W['u16'](actor,2)==1175
    take=[1,*range(10,23),*range(52,78)]
    frames=J['tracked_frames'](W['tags'](actor,4),set(take))
    body=get(39,6)
    assert W['frame_states'](W['tags'](body,4),1)[0][1]=={1:(5,W['IDENTITY'],None)}
    assert W['rect'](get(32,5),2)[0]==(0,1319,0,810)
    cells=[]
    for frame in take:
        label,slots=frames[frame]
        assert label==LABELS.get(frame) and set(slots)=={1,23,26}
        assert slots[1][2]=='AImain' and slots[26]==(6,BODY,'bdmn',J['COLOR_IDENTITY'])
        ident,mat,name,color=slots[23]
        assert name is None and color==J['COLOR_IDENTITY'] and mat[1:3]==(0,0)
        if ident not in (16,40,43):
            cells.append((frame,0,ident,mat))
        else:
            clip=get(39,ident)
            n=W['u16'](clip,2)
            assert n==(8 if ident==16 else 4)
            for child,(_,leaves) in enumerate(W['frame_states'](W['tags'](clip,4),n),1):
                sid,trans,name=W['visual_slot'](leaves)
                assert trans==W['IDENTITY'] and name is None
                cells.append((frame,child,sid,mat))
    ids=sorted({c[2] for c in cells})
    assert ids==[9,11,13,15,18,20,22,24,26,28,30,36,38,39,41,42,45,47]
    clips={}
    with TemporaryDirectory() as tmp:
        tmp=Path(tmp)
        for fmt in ('png','svg'):
            T['ffdec'](jar,source,tmp/fmt,None,','.join(map(str,ids)),'shape',fmt)
        for sid in ids:
            shape=get(2,sid);(l,r,t,b),_=W['rect'](shape,2)
            assert T['translated_origin'](next((tmp/'svg').rglob(f'{sid}.svg')))==(-l/20,-t/20)
            image=Image.open(next((tmp/'png').rglob(f'{sid}.png'))).convert('RGBA')
            assert image.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
            rgba=image.tobytes()
            if sid<=30:
                assert rgba==W['shape_pixels'](root,sid)[2]
            clips[sid]=(*image.size,rgba,None,(l,t))
    png,width,height,rects=W['build_atlas'](clips)
    rows=[]
    for frame,child,sid,m in cells:
        w,h,pixels,_,(l,t)=clips[sid]
        x=(OUT[4]+OUT[0]/65536*(m[4]+m[0]/65536*l))/20
        y=(OUT[5]+OUT[3]/65536*(m[5]+m[3]/65536*t))/20
        sx,sy,sw,sh=rects[sid]
        rows.append(dict(frame=frame,child=child,shape=sid,sx=sx,sy=sy,sw=sw,sh=sh,x=x,y=y,
                         width=w*OUT[0]*m[0]/65536**2,height=h*OUT[3]*m[3]/65536**2))
    manifest=dict(schema='bvn33-stock-sasuke-movement/v1',source=SHA,actor=548,outer=OUT,
                  rootLabels=LABELS,body=dict(matrix=BODY,shapeId=5,twips=[0,1319,0,810]),
                  atlas=dict(path='movement.png',width=width,height=height,sha256=W['sha'](png)),
                  shapes={sid:W['sha'](row[2]) for sid,row in clips.items()},rows=rows)
    dest.mkdir(parents=True,exist_ok=True)
    (dest/'movement.png').write_bytes(png)
    data=(json.dumps(manifest,separators=(',',':'),ensure_ascii=False)+'\n').encode()
    (dest/'manifest.json').write_bytes(data)
    print('manifest',W['sha'](data),'atlas',width,height,'rows',len(rows))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('jar',type=Path);p.add_argument('dest',type=Path)
    a=p.parse_args();export(a.source,a.jar,a.dest)
