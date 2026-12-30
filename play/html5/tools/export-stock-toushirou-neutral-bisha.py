#!/usr/bin/env python3
"""Exact signed ordinary #612 neutral Bisha actor, face and simultaneous PCM."""
import argparse, io, json, runpy, wave
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
base=runpy.run_path(str(Path(__file__).with_name('export-stock-toushirou-j23.py')))
R,W,J,T=base['R'],base['W'],base['J'],base['T']
FRAMES=set(range(517,574))
SHAPES={298,300,302,304,306,308,310,312,314,316,320,322,324,326,328,330,332,334,336,338,340,342,344,346,348,350,352}
ATTACKS={}
for f,(sx,tx) in enumerate(zip([88854,99840,106319,127339,170400,189376,219880,241354,250380,268920,281444,301427,305336,296550],[437,436,434,431,425,422,419,416,416,412,412,408,408,1108]),537):
    ATTACKS[f]=('bsatm',(sx,0,0,72512,tx,-502))
for f in range(551,562):ATTACKS[f]=('bs2atm',(296550,0,0,72512,1608+(f-551)*500,-502))
BODY1=(28406,0,0,72356,-365,-416);BODY2=(23495,0,0,72356,-116,-416);BODY3=(26443,0,0,67456,-105,-385)
def export(source,jar,out):
    g,tags=base['actor_tags'](source,jar)
    f=1;cues=[]
    for k,b in tags:
        if f in FRAMES:
            assert k!=70
            if k in (15,89):assert k==15;cues.append((f,b.hex()))
        if k==1:f+=1
    assert f==1211 and cues==[(536,'3d0100'),(536,'3e0102257f0100')]
    rows={};leaves=set()
    for f,(label,slots) in J['tracked_frames'](tags,FRAMES).items():
        assert label==('必杀' if f==517 else None)
        visual=[];body=attack=None
        for _,(sym,mat,name,color) in sorted(slots.items()):
            alpha=([213,171,128,85,43,0][f-562] if sym==346 and 562<=f<=567 else 256)
            assert color==((256,256,256,alpha),(0,0,0,0))
            if name=='AImain':assert sym==8;continue
            if name=='bdmn':assert body is None and sym==7;body=mat;continue
            if name:assert attack is None and sym==7 and (name,mat)==ATTACKS[f];attack=mat;continue
            assert sym in SHAPES;visual.append([sym,mat,alpha]);leaves.add(sym)
        assert body==(BODY1 if f<=519 else None if f<=534 else BODY2 if f<=542 else BODY3)
        assert len(visual)==1+(549<=f<=567) and (attack is not None)==(f in ATTACKS)
        rows[f]=[visual,body,attack]
    assert leaves==SHAPES and rows.keys()==FRAMES
    png,width,height,cells=base['rasterize'](source,jar,out,g,SHAPES)
    raw=source.read_bytes()
    assert any(k==76 and b'\x04\x00bsface2\x00' in p for k,p in W['load_timeline'](raw))
    with TemporaryDirectory() as td:
        tmp=Path(td);T['ffdec'](jar,source,tmp,None,'4','image','png');face=next(tmp.rglob('*.png')).read_bytes()
    assert Image.open(io.BytesIO(face)).size==(169,120)
    (out/'bisha-face.png').write_bytes(face)
    audio={536:R['decode_sound'](g,317,out/'sound-317.wav'),5361:R['decode_sound'](g,318,out/'sound-318.wav')}
    a,b=audio[536],audio[5361];assert (a['hz'],a['channels'],a['count'],a['seek'])==(22050,2,25920,0)
    assert (b['hz'],b['channels'],b['count'],b['seek'])==(11025,1,24542,1661)
    path=out/'sound-318.wav'
    with wave.open(str(path),'rb') as fh:params=fh.getparams();pcm=fh.readframes((98085+3)//4)
    with wave.open(str(path),'wb') as fh:fh.setparams(params);fh.writeframes(pcm)
    b.update(count=len(pcm)//2,outPoint44=98085,bytes=path.stat().st_size,sha256=W['sha'](path.read_bytes()))
    m=dict(schema='toushirou-neutral-bisha/v1',actor=612,source=R['SHA'],outer=base['OUTER'],rows=rows,
      children={i:[[i,W['IDENTITY']]] for i in sorted(leaves)},cells=cells,faces={'bisha':dict(path='bisha-face.png',width=169,height=120,sha256=W['sha'](face))},voices={},audio=audio,
      atlas=dict(path='actor.png',width=width,height=height,sha256=W['sha'](png)))
    data=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data)
    print(W['sha'](data),len(data),width,height,len(png),audio)
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    for name in ('source','jar','out'):parser.add_argument(name,type=Path)
    args=parser.parse_args()
    export(args.source,args.jar,args.out)
