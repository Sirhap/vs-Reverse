#!/usr/bin/env python3
"""Ordinary #612 上必杀. Export five on-actor pillar placements from the supplied SWF."""
import argparse, io, json, runpy, wave
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
base=runpy.run_path(str(Path(__file__).with_name('export-stock-toushirou-j23.py')))
R,W,J,T=base['R'],base['W'],base['J'],base['T']
FRAMES=set(range(581,646))
SHAPES={356,358,360,362,364,366,369,371,373,375,377,379,381,383,385,387,389}
ATTACKS={f+j:(name,(81263,0,0,289331,x,-3126))
         for f,name,x in [(604,'sbs1atm',89),(608,'sbs2atm',689),(612,'sbs2atm',1689),(616,'sbs2atm',2689),(620,'sbsatm',3689)] for j in (0,1)}

def export(source,jar,out):
    g,tags=base['actor_tags'](source,jar)
    f=1;cues=[]
    for k,b in tags:
        if f in FRAMES:
            assert k!=70
            if k in (15,89):assert k==15;cues.append((f,b.hex()))
        if k==1:f+=1
    assert f==1211 and cues==[(597,'c40000'),(601,'6f01029bfd0000')]
    rows={};leaves=set();tints=[]
    for f,(label,slots) in J['tracked_frames'](tags,FRAMES).items():
        assert label==('上必杀' if f==581 else None)
        visual=[];body=attack=None
        for d,(sym,mat,name,color) in sorted(slots.items()):
            tinted=24<=d<=28 and f==604+4*(d-24)
            assert color==((256,)*4,(0,27,50,0) if tinted else (0,)*4)
            if name=='AImain':assert sym==8;continue
            if name=='bdmn':assert body is None and sym==7;body=mat;continue
            if name:assert attack is None and sym==7 and (name,mat)==ATTACKS[f];attack=mat;continue
            assert sym in SHAPES;leaves.add(sym)
            if d==23:assert mat==(65536,0,0,65536,-1245,-1736)
            else:
                age=f-601-4*(d-24)
                assert 24<=d<=28 and age>=0 and mat==(73953,0,0,73953,-256+1000*(d-24),-2907)
                assert sym==([366,369,373,375][min(age,3)] if f<630 else [379,381,383,385][(f-630)//2])
            if tinted:assert sym==375;tints.append(f)
            visual.append(['375+27G50B' if tinted else sym,mat,256])
        assert body==((22515,0,0,67456,-206,-385) if f==581 else None if f<=600 else (25940,0,0,67456,-46,-385))
        assert len(visual)==1+(min(5,1+(f-601)//4) if 601<=f<=637 else 0) and (attack is not None)==(f in ATTACKS)
        rows[f]=[visual,body,attack]
    assert leaves==SHAPES and rows.keys()==FRAMES and tints==[604,608,612,616,620]
    png,width,height,cells=base['rasterize'](source,jar,out,g,SHAPES)
    # One exact SWF CXFORM variant of shape 375. Preserve alpha and registration.
    raw=Image.open(io.BytesIO(png)).convert('RGBA')
    x,y,w,h,ox,oy=cells[375]
    tile=raw.crop((x,y,x+w,y+h));r,green,b,a=tile.split()
    tile=Image.merge('RGBA',(r,green.point(lambda v:min(255,v+27)),b.point(lambda v:min(255,v+50)),a))
    atlas=Image.new('RGBA',(width,height+h));atlas.paste(raw);atlas.paste(tile,(0,height))
    cells['375+27G50B']=[0,height,w,h,ox,oy];height+=h
    atlas.save(out/'actor.png');png=(out/'actor.png').read_bytes()
    assert any(k==76 and b'\x05\x00bsface1\x00' in p for k,p in W['load_timeline'](source.read_bytes()))
    with TemporaryDirectory() as td:
        tmp=Path(td);T['ffdec'](jar,source,tmp,None,'5','image','png');face=next(tmp.rglob('*.png')).read_bytes()
        reused=R['decode_sound'](g,196,tmp/'sound-196.wav')
        signed=Path(__file__).resolve().parents[1]/'assets/stock-toushirou-u/sound-196.wav'
        assert signed.read_bytes()==(tmp/'sound-196.wav').read_bytes()
        reused.update(path='../stock-toushirou-u/sound-196.wav')
    assert Image.open(io.BytesIO(face)).size==(169,120)
    (out/'bisha-face.png').write_bytes(face)
    path=out/'sound-367.wav';sound=R['decode_sound'](g,367,path)
    assert (sound['hz'],sound['channels'],sound['count'],sound['seek'])==(11025,1,20120,1633)
    with wave.open(str(path),'rb') as fh:params=fh.getparams();pcm=fh.readframes((64923+3)//4)
    with wave.open(str(path),'wb') as fh:fh.setparams(params);fh.writeframes(pcm)
    sound.update(count=len(pcm)//2,outPoint44=64923,bytes=path.stat().st_size,sha256=W['sha'](path.read_bytes()))
    m=dict(schema='toushirou-upper-bisha/v1',actor=612,source=R['SHA'],outer=base['OUTER'],rows=rows,
        children={i:[[i,W['IDENTITY']]] for i in cells},cells=cells,faces={'bisha':dict(path='bisha-face.png',width=169,height=120,sha256=W['sha'](face))},
        voices={},audio={597:reused,601:sound},atlas=dict(path='actor.png',width=width,height=height,sha256=W['sha'](png)))
    data=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data)
    print(W['sha'](data),len(data),width,height,len(png),m['audio'])

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    for name in ('source','jar','out'):parser.add_argument(name,type=Path)
    args=parser.parse_args()
    export(args.source,args.jar,args.out)
