#!/usr/bin/env python3
"""Extract only Gin's original #435 J2–J5 chain, leaving the existing packs unchanged."""
import argparse,json,math,runpy,subprocess
from collections import defaultdict
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image

TOOLS=Path(__file__).parent
Y=runpy.run_path(str(TOOLS/'export-stock-yin.py'))
W,J,T=Y['W'],Y['J'],Y['T']
SHA=Y['SHA']; ACTOR=435; OUTER=(65536,0,0,65536,-11,-474)
GROUPS={"砍2":(180,199),"砍3":(206,227),"砍4":(232,258),"砍5":(266,289)}
CUES={182:[48],209:[93,48],235:[104,48],270:[115],272:[118]}
HITS={"k2":list(range(182,184)),"k3":list(range(208,210)),"k4":list(range(236,238)),"k5":list(range(270,274))}
COLORS={((0,0,0,256),(51,51,51,0)),((256,256,256,256),(51,255,255,0))}

def export(assets,jar,out):
    source=assets/'fighter/yin.swf';raw=source.read_bytes()
    assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    cfg=(assets/'config/fighter.xml').read_bytes()
    assert W['sha'](cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    assert ET.fromstring(cfg).find('./fighter[@id="yin"]/file').attrib==dict(url='assets/fighter/yin.swf',startFrame='1')
    t=W['load_timeline'](raw);g=lambda k,i:W['definition'](t,k,i)
    assert W['frame_states'](t,2)[1][1]=={1:(ACTOR,OUTER,'mc')}
    assert W['frame_states'](W['tags'](g(39,7),4),1)[0][1]=={1:(6,W['IDENTITY'],None)}
    assert W['rect'](g(32,6),2)[0]==(0,1319,0,810)
    actor=g(39,ACTOR);assert W['u16'](actor,2)==1166
    tags=list(W['tags'](actor,4));wanted={f for a,b in GROUPS.values() for f in range(a,b+1)}
    actual=defaultdict(list);labels={};f=1
    for k,b in tags:
        if k==43:labels[f]=b.split(b'\0')[0].decode()
        if k==15 and f in wanted:
            assert b[2:]==b'\0';actual[f].append(W['u16'](b))
        if k==70 and f in wanted:raise AssertionError(('unexpected PlaceObject3',f))
        if k==1:f+=1
    assert f==1167 and dict(actual)==CUES
    assert {labels[a]:a for a,_ in GROUPS.values()}=={k:a for k,(a,_) in GROUPS.items()}
    rows={};hits=defaultdict(list);variants={};cache={};leaves=set()
    states=J['tracked_frames'](tags,wanted)
    for f,(_,slots) in states.items():
        visual=[];body=None;attack=None
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            if name:
                if name=='AImain':continue
                assert sym==7 and color==J['COLOR_IDENTITY']
                if name=='bdmn':assert body is None;body=mat
                else:
                    assert name[:-3] in HITS and name.endswith('atm') and attack is None
                    tag=name[:-3];attack=[tag,mat];hits[tag].append(f)
                continue
            leaves.add(sym)
            if color!=J['COLOR_IDENTITY']:
                assert dep==24 and color in COLORS
                key=(sym,color)
                if key not in cache:
                    cache[key]=200000+len(cache);variants[cache[key]]=(sym,color)
                sym=cache[key]
            visual.append([sym,mat,256])
        assert visual;rows[f]=[visual,body,attack]
    assert dict(hits)==HITS
    rasters={}
    with TemporaryDirectory() as temp:
        tmp=Path(temp);ids=','.join(map(str,sorted(leaves)))
        for fmt in ('svg','png'):
            proc=subprocess.run(['java','-Djava.awt.headless=true','-Xmx480m','-jar',str(jar),'-selectid',ids,'-zoom','1','-format','shape:'+fmt,'-export','shape',str(tmp/fmt),str(source)],capture_output=True,check=True,timeout=180)
            assert b'Export finished.' in proc.stdout
        for leaf in leaves:
            l,r,top,bot=W['rect'](g(2,leaf),2)[0]
            assert T['translated_origin'](next((tmp/'svg').rglob(f'{leaf}.svg')))==(-l/20,-top/20)
            im=Image.open(next((tmp/'png').rglob(f'{leaf}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
            rasters[leaf]=(*im.size,im.tobytes(),None,(l,top))
    for variant,(leaf,(mul,offset)) in variants.items():
        iw,ih,pixels,_,origin=rasters[leaf];px=bytearray(pixels)
        for i in range(0,len(px),4):
            if px[i+3]:
                for c in range(3):px[i+c]=min(255,max(0,px[i+c]*mul[c]//256+offset[c]))
        rasters[variant]=(iw,ih,bytes(px),None,origin)
    used={s for layers,_,_ in rows.values() for s,_,_ in layers}
    tiles={k:rasters[k] for k in sorted(used)}
    png,width,height,rects=W['build_atlas'](tiles)
    dest=out/'stock-yin-chain';dest.mkdir(parents=True,exist_ok=True);(dest/'actor.png').write_bytes(png)
    cells={k:[*rects[k],origin[0]/20,origin[1]/20] for k,(_,_,_,_,origin) in tiles.items()}
    audio={i:Y['decode_sound'](g,i,dest/f'sound-{i}.wav') for i in sorted({i for v in CUES.values() for i in v})}
    # The exact same source #48 is already signed in J1. Reuse its stable
    # sibling runtime path rather than duplicating bytes in a second pack.
    prior=audio[48];assert prior['sha256']=='aea0cc09bcad43244dcbcaa9de1776fa149b653f30a98132b05781d72ac92b29'
    (dest/'sound-48.wav').unlink();prior['path']='../stock-yin-j1/sound-48.wav'
    m=dict(schema='yin-chain/v1',actor=ACTOR,source=SHA,outer=OUTER,groups=GROUPS,
           rows={f:rows[f] for f in sorted(rows)},children={s:[[s,W['IDENTITY']]] for s in sorted(used)},
           colorVariants=variants,cells=cells,cues=CUES,audio=audio,voices={},faces={},
           atlas=dict(path='actor.png',width=width,height=height,sha256=W['sha'](png)))
    doc=(json.dumps(m,separators=(',',':'),ensure_ascii=False)+'\n').encode()
    (dest/'manifest.json').write_bytes(doc)
    print('chain',W['sha'](doc),len(doc),len(png),flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for name in ('assets','jar','out'):p.add_argument(name,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
