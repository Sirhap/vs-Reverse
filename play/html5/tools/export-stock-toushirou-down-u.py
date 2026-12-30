#!/usr/bin/env python3
"""Ordinary #612 original 招2 / S+U. Original body and ice stay on the actor."""
import argparse,json,runpy,wave
from pathlib import Path
from tempfile import TemporaryDirectory
base=runpy.run_path(str(Path(__file__).with_name('export-stock-toushirou-j23.py')))
R,W,J=base['R'],base['W'],base['J']
FRAMES=set(range(375,417));SHAPES=set(range(221,270,2))
CUES={376:'be0000',395:'3e00029bfd0000'}
HIT=(95420,0,0,159246,-524,-496)
def export(source,jar,out):
    g,tags=base['actor_tags'](source,jar);f=1;cues={}
    for k,b in tags:
        if f in FRAMES:
            assert k!=70
            if k in (15,89):
                assert k==15 and f not in cues;cues[f]=b.hex()
        if k==1:f+=1
    assert f==1211 and cues==CUES
    rows={};leaves=set()
    for f,(label,slots) in J['tracked_frames'](tags,FRAMES).items():
        assert label==('招2' if f==375 else None)
        visual=[];body=attack=None
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            assert color==J['COLOR_IDENTITY']
            if name=='AImain':assert sym==8
            elif name=='bdmn':assert body is None and sym==7;body=mat
            elif name:
                assert name=='zh2atm' and mat==HIT and sym==7 and attack is None and 397<=f<=399
                attack=mat
            else:
                assert sym in SHAPES
                visual.append([sym,mat,256]);leaves.add(sym)
        assert len(visual)==1+(395<=f<=406) and body is not None and (attack is not None)==(397<=f<=399)
        rows[f]=[visual,body,attack]
    assert leaves==SHAPES and rows.keys()==FRAMES
    png,w,h,cells=base['rasterize'](source,jar,out,g,SHAPES)
    with TemporaryDirectory() as tmp:
        a=R['decode_sound'](g,190,Path(tmp)/'sound-190.wav')
        assert (a['count'],a['hz'],a['channels'],a['seek'],a['sha256'])==(6765,11025,1,1633,'a5279f8e94dedec89d8cc85df78873ecaf7fcccbb184cafa9d8c359c0d67312d')
        a['path']='../stock-toushirou-direction/sound-190.wav'
    path=out/'sound-62.wav';c=R['decode_sound'](g,62,path)
    assert (c['count'],c['hz'],c['channels'],c['seek'])==(16256,11025,1,1661)
    # Original exclusive OutPoint44=64923 -> ceil(64923/4) samples.
    end=64923;stop=(end+3)//4
    with wave.open(str(path),'rb') as q:pcm=q.readframes(stop)
    with wave.open(str(path),'wb') as q:
        q.setparams((1,2,11025,0,'NONE','not compressed'));q.writeframes(pcm)
    c.update(count=stop,outPoint44=end,bytes=path.stat().st_size,sha256=W['sha'](path.read_bytes()))
    m=dict(schema='toushirou-down-u/v1',actor=612,source=R['SHA'],outer=base['OUTER'],rows=rows,
      children={i:[[i,W['IDENTITY']]] for i in sorted(leaves)},cells=cells,faces={},voices={},audio={376:a,395:c},
      atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
    data=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data)
    print(W['sha'](data),len(data),w,h,len(png))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for n in ('source','jar','out'):p.add_argument(n,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.out)
