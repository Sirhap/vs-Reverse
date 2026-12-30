#!/usr/bin/env python3
"""Ordinary #612 neutral U. The moving hitboxes stay attached to the actor."""
import argparse, json, runpy
from pathlib import Path

base=runpy.run_path(str(Path(__file__).with_name('export-stock-toushirou-j23.py')))
R,W,J=base['R'],base['W'],base['J']
FRAMES=set(range(315,347))
SHAPES={124,193,195,198,*range(201,220,2)}
# Consecutive two-frame runs, final zh12atm lasts four frames.
MARKS=[(58175,-590),(105799,-1479),(146026,-1910),(166443,-2291),
       (118814,-2531),(105952,-2272),(127272,-2282),(108404,-1901)]

def export(source,jar,out):
    g,tags=base['actor_tags'](source,jar)
    f=1
    cues={}
    for k,b in tags:
        if f in FRAMES:
            assert k!=70
            if k in (15,89):
                assert k==15 and f not in cues
                cues[f]=b.hex()
        if k==1:f+=1
    assert f==1211 and cues=={317:'c40000',320:'c70002cdb30000'}
    rows={}
    leaves=set()
    for f,(label,slots) in J['tracked_frames'](tags,FRAMES).items():
        assert label==('招1' if f==315 else None)
        visual=[]
        body=attack=None
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            assert color==J['COLOR_IDENTITY']
            if name=='AImain':assert sym==8
            elif name=='bdmn':
                assert body is None and sym==7
                body=mat
            elif name:
                assert attack is None and sym==7 and 321<=f<=338
                sx,x=MARKS[min(7,(f-321)//2)]
                assert name==('zh1atm' if f<335 else 'zh12atm') and mat==(sx,0,0,67651,x,-371)
                attack=mat
            else:
                assert mat==(65536,0,0,65536,-825,-685)
                visual.append([sym,mat,256])
                leaves.add(sym)
        assert len(visual)==1 and body is not None and (attack is not None)==(321<=f<=338)
        rows[f]=[visual,body,attack]
    assert leaves==SHAPES and rows.keys()==FRAMES
    png,w,h,cells,shadow=base['rasterize'](source,jar,out,g,SHAPES,shadow=True)
    audio={}
    for f,i,count,seek in [(317,196,13894,1633),(320,199,11507,1661)]:
        a=R['decode_sound'](g,i,out/f'sound-{i}.wav')
        assert (a['hz'],a['channels'],a['count'],a['seek'])==(11025,1,count,seek)
        # #199 OutPoint44 = 46029, one tick beyond the available PCM.
        if f==320:a['outPoint44']=46029
        audio[f]=a
    manifest=dict(schema='toushirou-u/v1',actor=612,source=R['SHA'],outer=base['OUTER'],rows=rows,
        children={i:[[i,W['IDENTITY']]] for i in sorted(leaves)},cells=cells,faces={},voices={},audio=audio,
        atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)),**shadow)
    data=(json.dumps(manifest,separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(data)
    print(W['sha'](data),len(data),w,h,len(png))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    for name in ('source','jar','out'):parser.add_argument(name,type=Path)
    args=parser.parse_args()
    export(args.source,args.jar,args.out)
