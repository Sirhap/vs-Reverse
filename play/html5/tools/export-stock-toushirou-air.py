#!/usr/bin/env python3
"""Export #612 native air J/U actor and the detached sprite #101 from the supplied source."""
import argparse,json,runpy,wave
from pathlib import Path
from tempfile import TemporaryDirectory
ROOT=Path(__file__).resolve().parents[1]
base=runpy.run_path(str(ROOT/'tools/export-stock-toushirou-j23.py'))
R,W,J=base['R'],base['W'],base['J']
FRAMES=set(range(87,99))|set(range(103,143))
BODY=(26463,0,0,72356,-315,-416)
HITS={91:(92900,0,0,72743,-971,-591),92:(92900,0,0,72743,-971,-591),
      109:(106822,0,0,131806,-743,-736),110:(106822,0,0,131806,-743,-736)}
SPAWNS={116:('tzatm',(60571,-25022,25022,60571,122,238),(13,7)),
        118:('tz1atm',(65536,0,0,65536,-325,433),(10,10)),
        120:('tz2atm',(56617,33007,-33007,56617,-674,159),(7,13))}
CUES={89:'300002a6140000',104:'3b0000',106:'3e0000'}
ACTOR={45,47,50,52,54,56,58,61,64,66,68,70,72,74,76,102}
SHOT=set(range(78,101,2))
SHOT_MARK=(13485,0,0,51560,1416,353)

def pcm(p):
    with wave.open(str(p),'rb') as f:return f.getnframes(),f.readframes(f.getnframes())

def export(source,jar,out):
    g,tags=base['actor_tags'](source,jar);cues={};f=1
    for k,b in tags:
        if f in FRAMES:
            assert k!=70
            if k in (15,89):assert k==15 and f not in cues;cues[f]=b.hex()
        if k==1:f+=1
    assert f==1211 and cues==CUES
    rows={};placements={};actors=set();templates={}
    for f,(label,slots) in J['tracked_frames'](tags,FRAMES).items():
        assert label=={87:'跳砍',103:'跳招'}.get(f)
        visual=[];body=attack=None;names=[]
        for _,(sym,mat,name,color) in sorted(slots.items()):
            assert color==J['COLOR_IDENTITY']
            if name=='AImain':assert sym==8
            elif name=='bdmn':assert body is None and sym==7 and mat==BODY;body=mat
            elif name=='tkatm':assert attack is None and sym==7 and mat==HITS[f];attack=mat
            elif name:
                assert sym==101
                spawn=next(k for k,v in SPAWNS.items() if v[0]==name)
                assert mat==SPAWNS[spawn][1]
                names.append(name)
                if f==spawn:
                    assert f not in placements
                    placements[f]=dict(name=name,matrix=mat,velocity=SPAWNS[f][2],hold=2,hits=1)
            else:assert sym in ACTOR;visual.append([sym,mat,256]);actors.add(sym)
        assert len(visual)==1 and body is not None and (attack is not None)==(f in HITS)
        if names:templates[f]=sorted(names)
        rows[f]=[visual,body,attack]
    assert actors==ACTOR and rows.keys()==FRAMES and placements.keys()==SPAWNS.keys()
    assert templates=={116:['tzatm'],117:['tzatm'],118:['tz1atm','tzatm'],119:['tz1atm'],
                       120:['tz1atm','tz2atm'],121:['tz2atm'],122:['tz2atm']}
    shot=g(39,101);assert W['u16'](shot,2)==22
    shot_rows={};shot_leaves=set()
    for f,(label,slots) in J['tracked_frames'](list(W['tags'](shot,4)),set(range(1,23))).items():
        assert label=={4:'loop_start',10:'loop',11:'hit'}.get(f)
        visual=[];mark=None
        for _,(sym,mat,name,color) in sorted(slots.items()):
            assert color==J['COLOR_IDENTITY']
            if name:
                assert name=='main' and sym==7 and mat==SHOT_MARK and mark is None;mark=mat
            else:assert sym in SHOT;visual.append([sym,mat,256]);shot_leaves.add(sym)
        assert mark is not None and len(visual)==(1 if f<=20 else 0)
        shot_rows[f]=[visual,mark]
    assert shot_leaves==SHOT
    png,w,h,cells=base['rasterize'](source,jar,out,g,ACTOR|SHOT)
    with TemporaryDirectory() as td:
        tmp=Path(td)/'sound-48.wav';a=R['decode_sound'](g,48,tmp)
        same=ROOT/'assets/stock-toushirou-j1/sound-48.wav'
        assert (a['count'],a['hz'],a['channels'])==(8064,44100,1) and same.read_bytes()==tmp.read_bytes()
        a.update(path='../stock-toushirou-j1/sound-48.wav',playStart=5286,playCount=2778,inPoint44=5286)
    audio={89:a,104:R['decode_sound'](g,59,out/'sound-59.wav'),106:R['decode_sound'](g,62,out/'sound-62.wav')}
    q,r=audio[104],audio[106]
    assert (q['count'],q['hz'],q['channels'],q['seek'])==(20160,22050,2,0)
    assert (r['count'],r['hz'],r['channels'],r['seek'])==(16256,11025,1,1661)
    count,j23=pcm(ROOT/'assets/stock-toushirou-j23/sound-59.wav')
    assert count==19010 and pcm(out/'sound-59.wav')[1][1150*4:]==j23
    count,down=pcm(ROOT/'assets/stock-toushirou-down-u/sound-62.wav')
    assert count==16231 and pcm(out/'sound-62.wav')[1][:2*count]==down
    m=dict(schema='toushirou-air/v1',actor=612,source=R['SHA'],outer=base['OUTER'],rows=rows,
      children={i:[[i,W['IDENTITY']]] for i in sorted(ACTOR|SHOT)},cells=cells,faces={},voices={},audio=audio,
      shot=dict(symbol=101,count=22,loopStart=4,loopAt=10,hit=11,rows=shot_rows,placements=placements),
      atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
    data=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data)
    print(W['sha'](data),len(data),w,h,len(png))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for n in ('source','jar','out'):p.add_argument(n,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.out)
