#!/usr/bin/env python3
"""Original ordinary Juggo #505 throw roots and simultaneous source cues."""
import argparse,json,math,runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
D=runpy.run_path(str(Path(__file__).with_name('export-stock-juggo-chain.py')))
W,J,T,Y=(D[k] for k in ('W','J','T','Y'))
FRAMES=set(range(495,508))|set(range(521,540))
BODY=(22003,0,0,90467,-226,-658)
HITS={496:('sh1atm',(27017,0,0,40142,114,-173)),497:('sh1atm',(27017,0,0,40142,114,-173)),
      501:('sh12atm',(27017,0,0,40142,214,-173)),502:('sh12atm',(27017,0,0,40142,214,-173)),
      522:('sh2atm',(27017,0,0,40142,114,-253)),523:('sh2atm',(27017,0,0,40142,114,-253)),
      528:('sh22atm',(63298,0,0,40142,113,-383)),529:('sh22atm',(63298,0,0,40142,113,-383))}
CUES={500:[66,67],526:[66],528:[172]}
OWNERS={66:'chain',67:'chain',172:'neutral-u'}
def export(assets,jar,out):
    src=assets/'fighter/juggo.swf';raw=src.read_bytes()
    assert W['sha'](raw)==D['SHA'] and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    cfg=(assets/'config/fighter.xml').read_bytes()
    assert W['sha'](cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    assert ET.fromstring(cfg).find("./fighter[@id='juggo']/file").attrib==dict(url='assets/fighter/juggo.swf',startFrame='1')
    root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i)
    assert W['frame_states'](root,2)[1][1]=={1:(505,D['OUTER'],'mc')}
    for marker in (5,140):
        assert W['frame_states'](W['tags'](g(39,marker),4),1)[0][1]=={1:(4,W['IDENTITY'],None)}
    assert W['rect'](g(32,4),2)[0]==(0,1319,0,810)
    actor=g(39,505);assert W['u16'](actor,2)==1317
    tags=list(W['tags'](actor,4));f=1;cues={}
    for k,b in tags:
        if f in FRAMES:
            assert k not in (70,89)
            if k==15:assert b[2:]==b'\0';cues.setdefault(f,[]).append(W['u16'](b))
        if k==1:f+=1
    assert f==1318 and cues==CUES
    rows={};overlays={};leaves=set();attackIds={}
    for f,(label,slots) in J['tracked_frames'](tags,FRAMES).items():
        assert label=={495:'摔1',521:'摔2'}.get(f)
        assert set(slots)<={1,23,24,25,27} and slots[1][0]==6 and slots[1][2]=='AImain'
        sym,m,name,col=slots[23];assert name is None and col==J['COLOR_IDENTITY'] and m[:4]==W['IDENTITY'][:4]
        assert slots[27]==(5,BODY,'bdmn',J['COLOR_IDENTITY'])
        leaves.add(sym);attack=None
        for depth,(leaf,mat,n,clr) in slots.items():
            if depth in (1,23,27):continue
            assert clr==J['COLOR_IDENTITY']
            if n:assert leaf==140 and (n,mat)==HITS[f] and attack is None;attack=mat;attackIds[f]=n[:-3]
            else:
                assert depth==24 and 528<=f<=535 and leaf==249+2*(f-528) and mat==(47104,0,0,47104,441,-806)
                leaves.add(leaf);overlays[f]=[[leaf,mat]]
        assert (attack is not None)==(f in HITS)
        rows[f]=[1,1,m[4]/20,m[5]/20,[sym],BODY,attack]
    assert len(rows)==32 and leaves=={101,125,243,245,247,*range(249,264,2)}
    assert set(overlays)==set(range(528,536))
    with TemporaryDirectory() as tmp:
        d=Path(tmp);rasters={};ids=','.join(map(str,sorted(leaves)))
        for fmt in ('png','svg'):T['ffdec'](jar,src,d/fmt,None,ids,'shape',fmt)
        for i in sorted(leaves):
            l,r,t,b=W['rect'](g(2,i),2)[0]
            assert T['translated_origin'](next((d/'svg').rglob(f'{i}.svg')))==(-l/20,-t/20)
            im=Image.open(next((d/'png').rglob(f'{i}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
            rasters[i]=(*im.size,im.tobytes(),None,(l,t))
        audio={}
        for i,owner in OWNERS.items():
            a=Y['decode_sound'](g,i,d/f'sound-{i}.wav');a['path']=f'../stock-juggo-{owner}/sound-{i}.wav'
            assert W['sha']((Path(__file__).resolve().parents[1]/'assets'/f'stock-juggo-{owner}'/f'sound-{i}.wav').read_bytes())==a['sha256']
            audio[i]=a
    png,w,h,rects=W['build_atlas'](rasters);out.mkdir(parents=True,exist_ok=True);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,W['sha'](px[3::4])] for i,(_,_,px,_,xy) in rasters.items()}
    doc=dict(schema='juggo-throws/v1',actor=505,source=D['SHA'],outer=D['OUTER'],labels={495:'摔1',521:'摔2'},rows=rows,cells=cells,overlays=overlays,
             attackIds=attackIds,checkers={},faces={},audio=audio,startSounds=cues,atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
    data=(json.dumps(doc,separators=(',',':'),ensure_ascii=False)+'\n').encode();(out/'manifest.json').write_bytes(data);print(W['sha'](data))
if __name__=='__main__':
    p=argparse.ArgumentParser()
    for k in ('assets','ffdec','out'):p.add_argument('--'+k,type=Path,required=True)
    a=p.parse_args();export(a.assets,a.ffdec,a.out)
