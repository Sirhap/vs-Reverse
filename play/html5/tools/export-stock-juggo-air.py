#!/usr/bin/env python3
"""Export ordinary #505 raw timeline F71–119, not a claim of frame reachability."""
import argparse, json, math, runpy, struct
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image

D=runpy.run_path(str(Path(__file__).with_name('export-stock-juggo-chain.py')))
W,J,T,Y=(D[k] for k in ('W','J','T','Y'))
FRAMES=set(range(71,120))
SOUNDS={77:'30000ab8240000010000000007535555',79:'350002a6140000',84:'350002a6140000',98:'420000',99:'430000'}
OWNERS={48:'encounter',53:'j1',66:'chain',67:'chain'}
HITS={**{f:'tk' for f in range(80,86)},**{f:'tz' for f in range(101,104)}}

def export(assets,jar,out):
    src=assets/'fighter/juggo.swf';raw=src.read_bytes()
    assert W['sha'](raw)==D['SHA'] and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    cfg=(assets/'config/fighter.xml').read_bytes()
    assert W['sha'](cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    assert ET.fromstring(cfg).find("./fighter[@id='juggo']/file").attrib==dict(url='assets/fighter/juggo.swf',startFrame='1')
    root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i)
    assert W['frame_states'](root,2)[1][1]=={1:(505,D['OUTER'],'mc')}
    assert W['frame_states'](W['tags'](g(39,5),4),1)[0][1]=={1:(4,W['IDENTITY'],None)}
    assert W['rect'](g(32,4),2)[0]==(0,1319,0,810)
    actor=g(39,505);assert W['u16'](actor,2)==1317
    tags=list(W['tags'](actor,4));f=1;cues={};labels={}
    for k,b in tags:
        if k==43:labels[f]=b.rstrip(b'\0').decode()
        if f in FRAMES:
            assert k not in (70,89)
            if k==26:assert not b[0]&64 # no clip-depth masks
            if k==15:assert f not in cues;cues[f]=b.hex()
        if k==1:f+=1
    assert f==1318 and cues==SOUNDS and {k:v for k,v in labels.items() if k in FRAMES}=={79:'跳砍',97:'跳招'}
    rows={};layers={};colors={};leaves=set();hits={}
    for f,(_,slots) in J['tracked_frames'](tags,FRAMES).items():
        assert set(slots)<={1,23,24,25,36} and slots[1][0]==6 and slots[1][2]=='AImain'
        sym,pose,name,col=slots[23];assert name is None and col==J['COLOR_IDENTITY'] and pose[:4]==W['IDENTITY'][:4]
        mark,body,name,col=slots[36];assert (mark,name,col)==(5,'bdmn',J['COLOR_IDENTITY']) and body[1:3]==(0,0)
        leaves.add(sym);attack=None
        if 25 in slots:
            marker,attack,name,col=slots[25];assert name in ('tkatm','tzatm') and marker==5 and col==J['COLOR_IDENTITY'] and attack[1:3]==(0,0)
            hits[f]=name[:-3]
        if 24 in slots:
            leaf,mat,name,col=slots[24];assert name is None and col[0]==(256,256,256,256) and col[1][3]==0
            assert colors.setdefault(leaf,col[1])==col[1];leaves.add(leaf);layers[f]=[[leaf,mat]]
        rows[f]=[1,1,pose[4]/20,pose[5]/20,[sym],body,attack]
    assert hits==HITS and rows.keys()==FRAMES and set(layers)=={79,80,81,84,85,86,*range(101,108)}
    assert not ({r[4][0] for r in rows.values()} & colors.keys())
    with TemporaryDirectory() as tmp:
        d=Path(tmp);rasters={};ids=','.join(map(str,sorted(leaves)))
        for fmt in ('png','svg'):T['ffdec'](jar,src,d/fmt,None,ids,'shape',fmt)
        for i in sorted(leaves):
            l,r,t,b=W['rect'](g(2,i),2)[0]
            assert T['translated_origin'](next((d/'svg').rglob(f'{i}.svg')))==(-l/20,-t/20)
            im=Image.open(next((d/'png').rglob(f'{i}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
            px=bytearray(im.tobytes())
            if i in colors:
                for n in range(0,len(px),4):
                    if px[n+3]:
                        for c in range(3):px[n+c]=max(0,min(255,px[n+c]+colors[i][c]))
            rasters[i]=(*im.size,bytes(px),None,(l,t))
        audio={}
        for f,tag in cues.items():
            b=bytes.fromhex(tag);i=W['u16'](b);get=g
            if i==48:
                s=g(14,i);assert s.endswith(bytes.fromhex('3f0e0e00000001'));get=lambda k,j:s[:-7]
            a=Y['decode_sound'](get,i,d/f'sound-{i}.wav')
            a['path']=f'../stock-juggo-{OWNERS[i]}/sound-{i}.wav'
            assert W['sha']((Path(__file__).resolve().parents[1]/'assets'/'stock-juggo-air'/a['path']).resolve().read_bytes())==a['sha256']
            if b[2]&2:a['out44']=struct.unpack_from('<I',b,3)[0]
            if b[2]&8:a['envelope']=struct.unpack_from('<HH',b,len(b)-4)
            audio[f]=a
    png,w,h,rects=W['build_atlas'](rasters);out.mkdir(parents=True,exist_ok=True);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,W['sha'](px[3::4])] for i,(_,_,px,_,xy) in rasters.items()}
    doc=dict(schema='juggo-air/v1',actor=505,source=D['SHA'],outer=D['OUTER'],labels=labels,rows=rows,cells=cells,overlays=layers,
             attackIds=hits,checkers={},faces={},audio=audio,startSounds=cues,atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
    data=(json.dumps(doc,separators=(',',':'),ensure_ascii=False)+'\n').encode();(out/'manifest.json').write_bytes(data);print(W['sha'](data))
if __name__=='__main__':
    p=argparse.ArgumentParser()
    for k in ('assets','ffdec','out'):p.add_argument('--'+k,type=Path,required=True)
    a=p.parse_args();export(a.assets,a.ffdec,a.out)
