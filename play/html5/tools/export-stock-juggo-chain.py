#!/usr/bin/env python3
"""Extract original #505 J2/J3, retaining their frames and affine source layers."""
import argparse, json, math, runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
TOOLS=Path(__file__).parent
B=runpy.run_path(str(TOOLS/'export-stock-base-rival.py'))
W,T,J=B['W'],B['T'],B['J']
Y=runpy.run_path(str(TOOLS/'export-stock-yin.py'))
SHA,OUTER,ACTOR,_,MARKER,*_=B['SPECS']['juggo']
CUES={140:53,164:66,167:67}
HITS={'k2atm':[140,141],'k3atm':[167,168,169]}
GROUPS={'砍2':(138,161),'砍3':(162,186)}
TINT=((59,59,59,256),(125,100,100,0))
J1_SOUND='aea0cc09bcad43244dcbcaa9de1776fa149b653f30a98132b05781d72ac92b29'
def export(assets,jar,out):
    src=assets/'fighter/juggo.swf';raw=src.read_bytes()
    assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    cfg=(assets/'config/fighter.xml').read_bytes()
    assert W['sha'](cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    assert ET.fromstring(cfg).find("./fighter[@id='juggo']/file").attrib==dict(url='assets/fighter/juggo.swf',startFrame='1')
    root=W['load_timeline'](raw);get=lambda kind,sid:W['definition'](root,kind,sid)
    assert W['frame_states'](root,2)[1][1]=={1:(ACTOR,OUTER,'mc')}
    assert W['frame_states'](W['tags'](get(39,MARKER),4),1)[0][1]=={1:(MARKER-1,W['IDENTITY'],None)}
    assert W['rect'](get(32,MARKER-1),2)[0]==(0,1319,0,810)
    actor=get(39,ACTOR); assert W['u16'](actor,2)==1317
    tags=list(W['tags'](actor,4));wanted={f for a,b in GROUPS.values() for f in range(a,b+1)}
    cues={};labels={};f=1
    for k,b in tags:
        if k==15 and f in wanted:
            assert b[2:]==b'\0';cues[f]=W['u16'](b)
        if k==43 and f in wanted:labels[f]=b.rstrip(b'\0').decode()
        if k==70 and f in wanted:raise AssertionError(('unexpected filter',f))
        if k==1:f+=1
    assert f==1318 and cues==CUES and labels=={a:k for k,(a,b) in GROUPS.items()}
    rows={};overlays={};leaves=set();hits={k:[] for k in HITS};variants={}
    for f,(_,slots) in J['tracked_frames'](tags,wanted).items():
        sid,m,name,col=slots[23]
        assert name is None and col==J['COLOR_IDENTITY'] and m[1:3]==(0,0)
        leaves.add(sid);body=None;attack=None
        for depth,(sym,mat,name,color) in sorted(slots.items()):
            if depth==23 or name=='AImain':continue
            if name=='bdmn':
                assert sym==MARKER and body is None and color==J['COLOR_IDENTITY'];body=mat
            elif name in HITS:
                assert sym==MARKER and attack is None and color==J['COLOR_IDENTITY'];attack=mat;hits[name].append(f)
            else:
                assert depth==24 and name is None and sym in (105,107,109,113) and color==TINT
                leaves.add(sym);variants[10000+sym]=sym;overlays.setdefault(f,[]).append([10000+sym,mat])
        assert body is not None
        rows[f]=[m[0]/65536,m[3]/65536,m[4]/20,m[5]/20,[sid],body,attack]
    assert hits==HITS and sorted(overlays)==[167,168,169,170]
    rasters={}
    with TemporaryDirectory() as temp:
        d=Path(temp);ids=','.join(map(str,sorted(leaves)))
        for fmt in ('png','svg'):T['ffdec'](jar,src,d/fmt,None,ids,'shape',fmt)
        for i in leaves:
            shape=[data for kind,data in root if kind in (2,22,32,83) and W['u16'](data)==i];assert len(shape)==1
            (l,r,t,b),_=W['rect'](shape[0],2)
            assert T['translated_origin'](next((d/'svg').rglob(f'{i}.svg')))==(-l/20,-t/20)
            im=Image.open(next((d/'png').rglob(f'{i}.png'))).convert('RGBA');assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
            rasters[i]=(*im.size,im.tobytes(),None,(l,t))
    for variant,sid in variants.items():
        w,h,rgba,_,bounds=rasters[sid];px=bytearray(rgba)
        for n in range(0,len(px),4):
            if px[n+3]:
                for c in range(3):px[n+c]=min(255,max(0,px[n+c]*TINT[0][c]//256+TINT[1][c]))
        rasters[variant]=(w,h,bytes(px),None,bounds)
    used={r[4][0] for r in rows.values()}|set(variants)
    pack={i:rasters[i] for i in sorted(used)}
    png,w,h,rects=W['build_atlas'](pack);out.mkdir(parents=True,exist_ok=True);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,W['sha'](px[3::4])] for i,(_,_,px,_,xy) in pack.items()}
    audio={}
    for frame,i in CUES.items():
        path=out/f'sound-{i}.wav'
        info=Y['decode_sound'](get,i,path)
        if i==53:
            assert info['sha256']==J1_SOUND
            path.unlink();info['path']='../stock-juggo-j1/sound-53.wav'
        audio[frame]=info
    doc=(json.dumps(dict(schema='juggo-chain/v1',actor=ACTOR,source=SHA,outer=OUTER,rows=rows,labels=labels,cells=cells,faces={},audio=audio,overlays=overlays,atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png))),separators=(',',':'),ensure_ascii=False)+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print('juggo chain',W['sha'](doc),len(rows),len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--assets',type=Path,required=True);p.add_argument('--ffdec',type=Path,required=True);p.add_argument('--out',type=Path,required=True)
    a=p.parse_args();export(a.assets,a.ffdec,a.out)
