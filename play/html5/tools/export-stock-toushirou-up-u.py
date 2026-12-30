#!/usr/bin/env python3
"""Ordinary #612 original 招3 / W+U source. Actor-attached marker and blue afterimage."""
import argparse,json,runpy,wave
from pathlib import Path
from tempfile import TemporaryDirectory
root=Path(__file__).resolve().parents[1]
base=runpy.run_path(str(root/'tools/export-stock-toushirou-j23.py'))
R,W,J=base['R'],base['W'],base['J']
FRAMES=set(range(432,459));SHAPES={271,273,275,*range(278,297,2)}
CUES={436:'140100',437:'3e000277fd0000'}
MARKS=[(45131,87867,178,-660),(55281,150063,12,-672),(57346,200936,-199,-833),(63424,214732,-261,-896),
       (49203,150126,-295,4),(36988,123004,-120,58),(36988,123004,-120,58),(31162,110720,30,60)]
def export(source,jar,out):
    g,tags=base['actor_tags'](source,jar);cues={};f=1
    for k,b in tags:
        if f in FRAMES:
            assert k!=70
            if k in (15,89):assert k==15 and f not in cues;cues[f]=b.hex()
        if k==1:f+=1
    assert f==1211 and cues==CUES
    rows={};leaves=set()
    for f,(label,slots) in J['tracked_frames'](tags,FRAMES).items():
        assert label==('招3' if f==432 else None)
        visual=[];body=attack=None
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            assert color==J['COLOR_IDENTITY']
            if name=='AImain':assert sym==8
            elif name=='bdmn':assert body is None and sym==7;body=mat
            elif name:
                a,d,x,y=MARKS[(f-440)//2]
                assert sym==7 and name=='zh3atm' and 440<=f<=455 and mat==(a,0,0,d,x,y) and attack is None
                attack=mat
            else:
                assert sym in SHAPES;visual.append([sym,mat,256]);leaves.add(sym)
        assert len(visual)==1 and body is not None and (attack is not None)==(440<=f<=455)
        rows[f]=[visual,body,attack]
    assert leaves==SHAPES and rows.keys()==FRAMES
    png,w,h,cells,shadow=base['rasterize'](source,jar,out,g,SHAPES,shadow=True)
    audio={436:R['decode_sound'](g,276,out/'sound-276.wav')}
    assert (audio[436]['count'],audio[436]['hz'],audio[436]['channels'],audio[436]['seek'])==(13248,22050,2,0)
    # The identical #62 PCM is already signed by S+U, with a longer exclusive
    # endpoint. Reuse those exact bytes; W+U's earlier endpoint is 16222 samples.
    with TemporaryDirectory() as tmp:
        p=Path(tmp)/'sound-62.wav';info=R['decode_sound'](g,62,p)
        assert (info['count'],info['hz'],info['channels'],info['seek'])==(16256,11025,1,1661)
        with wave.open(str(p),'rb') as f:raw=f.readframes(f.getnframes())
    existing=root/'assets/stock-toushirou-down-u/sound-62.wav'
    with wave.open(str(existing),'rb') as f:n=f.getnframes();existing_pcm=f.readframes(n)
    assert n==16231 and existing_pcm==raw[:2*n]
    count=(64887+3)//4
    info.update(path='../stock-toushirou-down-u/sound-62.wav',bytes=existing.stat().st_size,sha256=W['sha'](existing.read_bytes()),count=n,playCount=count,outPoint44=64887)
    audio[437]=info
    m=dict(schema='toushirou-up-u/v1',actor=612,source=R['SHA'],outer=base['OUTER'],rows=rows,
      children={i:[[i,W['IDENTITY']]] for i in sorted(leaves)},cells=cells,faces={},voices={},audio=audio,
      atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)),**shadow)
    data=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data)
    print(W['sha'](data),len(data),w,h,len(png))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for n in ('source','jar','out'):p.add_argument(n,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.out)
