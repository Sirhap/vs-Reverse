#!/usr/bin/env python3
"""Extract Juggo original directional-J checkers and distinct damaging follow-up source."""
import argparse,json,math,runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
TOOLS=Path(__file__).parent
B=runpy.run_path(str(TOOLS/'export-stock-base-rival.py'));W,T,J=B['W'],B['T'],B['J']
Y=runpy.run_path(str(TOOLS/'export-stock-yin.py'))
SHA,OUTER,ACTOR,_,MARKER,*_=B['SPECS']['juggo']
GROUPS={'砍技1':(195,209),'砍技12':(221,242),'砍技2':(258,276),'砍技21':(277,301)}
CUES={197:114,223:119,264:53,284:143,285:67}
CHECK={'kj10atm':list(range(195,209)),'kj20':list(range(264,268))}
HITS={'kj1atm':[224,225,226],'kj2atm':[277,278],'kj21atm':[285,286,287]}
SHARED={53:('stock-juggo-j1','aea0cc09bcad43244dcbcaa9de1776fa149b653f30a98132b05781d72ac92b29'),67:('stock-juggo-chain','30152c21ca08a40c850923f5f2dd9653654dd6688b4b3181a9c5c7ca71235043')}
def export(assets,jar,out):
    src=assets/'fighter/juggo.swf';raw=src.read_bytes()
    assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    cfg=(assets/'config/fighter.xml').read_bytes();assert W['sha'](cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    assert ET.fromstring(cfg).find("./fighter[@id='juggo']/file").attrib==dict(url='assets/fighter/juggo.swf',startFrame='1')
    root=W['load_timeline'](raw);get=lambda kind,sid:W['definition'](root,kind,sid)
    assert W['frame_states'](root,2)[1][1]=={1:(ACTOR,OUTER,'mc')}
    for marker in (5,140):assert W['frame_states'](W['tags'](get(39,marker),4),1)[0][1]=={1:(4,W['IDENTITY'],None)}
    assert W['rect'](get(32,4),2)[0]==(0,1319,0,810)
    actor=get(39,ACTOR);assert W['u16'](actor,2)==1317
    tags=list(W['tags'](actor,4));wanted={f for a,b in GROUPS.values() for f in range(a,b+1)}
    cues={};labels={};f=1
    for k,b in tags:
        if k==15 and f in wanted:
            assert b[2:]==b'\0';cues[f]=W['u16'](b)
        if k==43 and f in wanted:labels[f]=b.rstrip(b'\0').decode()
        if k==70 and f in wanted:raise AssertionError(('unexpected filter',f))
        if k==1:f+=1
    assert f==1318 and cues==CUES and labels=={a:k for k,(a,b) in GROUPS.items()}
    child=get(39,32);assert W['u16'](child,2)==4
    childids=[]
    for _,slots in J['tracked_frames'](W['tags'](child,4),set(range(1,5))).values():
        assert set(slots)=={1};leaf,mat,name,col=slots[1];assert name is None and mat==W['IDENTITY'] and col==J['COLOR_IDENTITY'];childids.append(leaf)
    rows={};overlays={};checkers={};leaves=set();checks={k:[] for k in CHECK};hits={k:[] for k in HITS};attackIds={}
    for f,(_,slots) in J['tracked_frames'](tags,wanted).items():
        sid,m,name,col=slots[23];assert name is None and col==J['COLOR_IDENTITY'] and m[1:3]==(0,0)
        ids=childids if sid==32 else [sid];leaves.update(ids);body=None;attack=None
        for depth,(sym,mat,name,color) in sorted(slots.items()):
            if depth==23 or name=='AImain':continue
            if name=='bdmn':
                assert sym==MARKER and body is None and color==J['COLOR_IDENTITY'];body=mat
            elif name in CHECK:
                assert sym in (5,140) and color==J['COLOR_IDENTITY'] and f not in checkers;checks[name].append(f);checkers[f]=mat
            elif name in HITS:
                assert sym in (5,140) and attack is None and color==J['COLOR_IDENTITY'];attack=mat;hits[name].append(f);attackIds[f]=name[:-3]
            else:
                assert depth==24 and name is None and color[0][:3]==(256,256,256) and color[1]==(0,0,0,0)
                if color[0][3]:
                    leaves.add(sym);overlays.setdefault(f,[]).append([sym,mat,color[0][3]])
        assert body is not None
        rows[f]=[m[0]/65536,m[3]/65536,m[4]/20,m[5]/20,ids,body,attack]
    assert hits==HITS and checks==CHECK and len(rows)==81 and f==301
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
    png,w,h,rects=W['build_atlas'](rasters);out.mkdir(parents=True,exist_ok=True);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,W['sha'](px[3::4])] for i,(_,_,px,_,xy) in rasters.items()}
    audio={}
    for frame,i in CUES.items():
        path=out/f'sound-{i}.wav';info=Y['decode_sound'](get,i,path)
        if i in SHARED:
            owner,pin=SHARED[i];assert info['sha256']==pin;path.unlink();info['path']='../'+owner+'/sound-'+str(i)+'.wav'
        audio[frame]=info
    doc=(json.dumps(dict(schema='juggo-direction-j/v1',actor=ACTOR,source=SHA,outer=OUTER,rows=rows,labels=labels,cells=cells,faces={},audio=audio,checkers=checkers,attackIds=attackIds,overlays=overlays,atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png))),separators=(',',':'),ensure_ascii=False)+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print('juggo direction J',W['sha'](doc),len(rows),len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--assets',type=Path,required=True);p.add_argument('--ffdec',type=Path,required=True);p.add_argument('--out',type=Path,required=True)
    a=p.parse_args();export(a.assets,a.ffdec,a.out)
