#!/usr/bin/env python3
"""#505's two independent #171 shots. Detached placements are not actor HitVOs."""
import argparse, json, runpy
from pathlib import Path
D=runpy.run_path(str(Path(__file__).with_name('export-stock-juggo-direction.py')))
W,J,Y,T=(D[k] for k in ('W','J','Y','T'))
rasterize=runpy.run_path(str(Path(__file__).with_name('export-stock-toushirou-j23.py')))['rasterize']
def export(assets,jar,out):
    src=assets/'fighter/juggo.swf';raw=src.read_bytes()
    assert W['sha'](raw)==D['SHA'] and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i)
    assert W['frame_states'](root,2)[1][1]=={1:(505,D['OUTER'],'mc')}
    for sym in (5,140):assert W['frame_states'](W['tags'](g(39,sym),4),1)[0][1]=={1:(4,W['IDENTITY'],None)}
    markerBounds=W['rect'](g(32,4),2)[0];assert markerBounds==(0,1319,0,810)
    def tracked(sid,frames,total,cues):
        tag=g(39,sid);assert W['u16'](tag,2)==total
        tags=list(W['tags'](tag,4));f=1;sounds={}
        for k,b in tags:
            if f in frames:
                assert k not in (70,89)
                if k==15:assert b[2:]==b'\0' and f not in sounds;sounds[f]=W['u16'](b)
            if k==1:f+=1
        assert f==total+1 and sounds==cues
        return J['tracked_frames'](tags,frames)
    rows={};placed={};leaves=set()
    for f,(label,slots) in tracked(505,set(range(312,343)),1317,{314:172,322:172}).items():
        assert label==('招1' if f==312 else None)
        has=314<=f<=316 or 322<=f<=324
        assert set(slots)==({1,23,24,36} if has else {1,23,36})
        assert all(col==J['COLOR_IDENTITY'] for _,_,_,col in slots.values())
        sym,m,name,_=slots[23];assert sym in (151,153,174) and name is None and m==(65536,0,0,65536,-613,-1057)
        assert slots[1][0:3:2]==(6,'AImain') and slots[36][0:3:2]==(5,'bdmn')
        leaves.add(sym);rows[f]=[1,1,m[4]/20,m[5]/20,[sym],slots[36][1],None]
        if has:
            s,mat,n,_=slots[24];assert s==171 and n==('zh1atm' if f<320 else 'zh11atm')
            assert mat==(65536,0,0,65536,909,-1084 if f<320 else -1184)
            if f in (314,322):placed[f]=[n,mat]
    child={};labels={};marks={}
    for f,(label,slots) in tracked(171,set(range(1,18)),17,{6:160}).items():
        assert set(slots)==({1,2} if f<6 else {1} if f<17 else set())
        assert all(col==J['COLOR_IDENTITY'] for _,_,_,col in slots.values())
        if label:labels[label]=f
        if 2 in slots:
            s,mat,n,_=slots[2];assert (s,n)==(140,'hitmc');marks[f]=mat
        if 1 in slots:
            s,mat,n,_=slots[1];assert n is None;leaves.add(s);child[f]=[s,mat]
        else:child[f]=None
    assert labels=={'loop':5,'hit':6}
    bounds={i:W['rect'](g(2,i),2)[0] for i in sorted(leaves)}
    png,w,h,cells=rasterize(src,jar,out,g,leaves)
    def soundtag(k,i):
        t=g(k,i)
        if i==160: # 20 complete MPEG-2.5 frames, followed by seven non-frame metadata bytes.
            payload=t[9:];assert len(payload)==20*104+7 and payload[-7:]==bytes.fromhex('ff03140000007f')
            assert all(payload[o:o+4]==bytes.fromhex('ffe320c0') for o in range(0,2080,104))
            return t[:-7]
        return t
    audio={i:Y['decode_sound'](soundtag,i,out/f'sound-{i}.wav') for i in (172,160)}
    assert [(a['hz'],a['count'],a['channels']) for a in audio.values()]==[(11025,6345,1),(11025,11520,1)]
    doc=dict(schema='juggo-neutral-u/v1',actor=505,source=D['SHA'],outer=D['OUTER'],rows=rows,faces={},cells=cells,
             shot=dict(symbol=171,placed=placed,rows=child,labels=labels,marks=marks,bounds=bounds,markerBounds=markerBounds),
             audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
    data=(json.dumps(doc,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data);print(W['sha'](data))
if __name__=='__main__':
    p=argparse.ArgumentParser()
    for k in ('assets','ffdec','out'):p.add_argument('--'+k,type=Path,required=True)
    a=p.parse_args();export(a.assets,a.ffdec,a.out)
