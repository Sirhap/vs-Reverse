#!/usr/bin/env python3
"""#505 招2/招22, #213 tu and #220 kuwu including all five nested #219 clocks."""
import argparse,json,runpy,struct
from pathlib import Path
B=runpy.run_path(str(Path(__file__).with_name('export-stock-juggo-neutral-u.py')));W,J,Y,T,D=(B[k] for k in ('W','J','Y','T','D'))
def export(assets,jar,out):
    src=assets/'fighter/juggo.swf';raw=src.read_bytes()
    assert W['sha'](raw)==D['SHA'] and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i)
    assert W['frame_states'](root,2)[1][1]=={1:(505,D['OUTER'],'mc')}
    for i in (5,140):assert W['frame_states'](W['tags'](g(39,i),4),1)[0][1]=={1:(4,W['IDENTITY'],None)}
    assert W['rect'](g(32,4),2)[0]==(0,1319,0,810)
    def read(s,fs,n):
        tag=g(39,s);assert W['u16'](tag,2)==n;tags=list(W['tags'](tag,4));f=1;ev={}
        for k,b in tags:
            if f in fs:
                assert k not in (70,89)
                if k==15:assert f not in ev;ev[f]=b
            if k==1:f+=1
        assert f==n+1;return J['tracked_frames'](tags,fs),ev
    states,cues=read(505,set(range(355,408))|set(range(415,465)),1317)
    assert list(cues)==[365,375,378,424] and [W['u16'](b) for b in cues.values()]==[187,188,214,172]
    assert all(v[2:]==b'\0' for f,v in cues.items() if f!=365)
    e=cues[365];assert len(e)==40 and e[2]==10 and e[7]==4
    stop=struct.unpack_from('<I',e,3)[0];points=[struct.unpack_from('<IHH',e,8+8*k) for k in range(4)]
    assert stop==15900 and points==[(0,32768,32768),(15100,32768,32768),(15400,0,32768),(15400,0,0)]
    rows={};mounts={};leaves=set()
    for f,(label,ss) in states.items():
        assert label=={355:'招2',415:'招22'}.get(f)
        assert set(ss)==({1,23,24,36} if 378<=f<=381 or 425<=f<=428 else {1,23,36})
        assert all(col==J['COLOR_IDENTITY'] for _,_,_,col in ss.values())
        sym,m,n,_=ss[23];assert n is None and m[:4]==W['IDENTITY'][:4]
        assert ss[1][0:3:2]==(6,'AImain') and ss[36][0:3:2]==(5,'bdmn')
        leaves.add(sym);rows[f]=[1,1,m[4]/20,m[5]/20,[sym],ss[36][1],None]
        if f in (378,425):
            sym,mat,name,_=ss[24];assert (sym,name)==((213,'tu') if f==378 else (220,'kuwu'));mounts[f]=[sym,mat]
    children={};shotLeaves=set()
    for sym,n in ((213,79),(220,19),(219,4)):
        states,ev=read(sym,set(range(1,n+1)),n);assert ev==({6:bytes.fromhex('a00000')} if sym==220 else {})
        visual={};mark={};labels={}
        for f,(l,ss) in states.items():
            if l:labels[l]=f
            visual[f]=[]
            for dep,(sid,mat,name,col) in sorted(ss.items()):
                assert col==J['COLOR_IDENTITY']
                if name:
                    assert sid==140 and name in ('zh21atm','zh2atm','hitmc','zh22atm') and f not in mark
                    mark[f]=[name,mat];continue
                visual[f].append([sid,mat])
                if sym==213:leaves.add(sid)
                elif sid!=219:shotLeaves.add(sid)
        assert labels==({'miss':49,'bow':70} if sym==213 else {'hit':6} if sym==220 else {})
        for f,(name,_) in mark.items():
            assert name==('zh21atm' if sym==213 and f<10 else 'zh2atm' if sym==213 and 13<=f<=15 else 'hitmc' if sym==220 and f<=5 else 'zh22atm' if sym==220 and 6<=f<=8 else '')
        assert set(mark)==(set(range(1,10))|{13,14,15} if sym==213 else set(range(1,9)) if sym==220 else set())
        children[sym]=dict(rows=visual,marks=mark,labels=labels,count=n)
    # #220 only reuses existing #171 shapes. Check the raw shape bounds, cells
    # and original atlas hash; never re-encode a second copy of that atlas.
    neutral=Path(__file__).resolve().parents[1]/'assets/stock-juggo-neutral-u'
    data=(neutral/'manifest.json').read_bytes();assert W['sha'](data)=='8a9562e6e8cfbbd46eff3119221827a626dc17a3ce2735359d1b6ccd39e89407'
    ref=json.loads(data);assert W['sha']((neutral/'actor.png').read_bytes())==ref['atlas']['sha256']
    for i in shotLeaves:assert list(W['rect'](g(2,i),2)[0])==ref['shot']['bounds'][str(i)]
    png,w,h,cells=B['rasterize'](src,jar,out,g,leaves)
    audio={}
    for f,i in [(365,187),(375,188),(378,214)]:
        a=Y['decode_sound'](g,i,out/f'sound-{i}.wav');audio[f]=a
        if i==187:a.update(out44=stop,envelopePoints=points)
    for f,i in [(424,172),(160,160)]:
        a={**ref['audio'][str(i)]};assert W['sha']((neutral/a['path']).read_bytes())==a['sha256']
        a['path']='../stock-juggo-neutral-u/'+a['path'];audio[f]=a
    doc=dict(schema='juggo-down-u/v1',actor=505,source=D['SHA'],outer=D['OUTER'],rows=rows,cells=cells,mounts=mounts,children=children,shotCells={i:ref['cells'][str(i)] for i in sorted(shotLeaves)},faces={'kuwu':{**ref['atlas'],'path':'../stock-juggo-neutral-u/actor.png'}},audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
    data=(json.dumps(doc,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data);print(W['sha'](data),len(data),len(png))
if __name__=='__main__':
    p=argparse.ArgumentParser()
    for k in ('assets','ffdec','out'):p.add_argument('--'+k,type=Path,required=True)
    a=p.parse_args();export(a.assets,a.ffdec,a.out)
