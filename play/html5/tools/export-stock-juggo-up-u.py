#!/usr/bin/env python3
"""#505 W+U: four missing body frames and eight original colored affine layers."""
import argparse,json,math,runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
D=runpy.run_path(str(Path(__file__).with_name('export-stock-juggo-direction.py')));W,J,T,Y=(D[k] for k in ('W','J','T','Y'))
SHARED={143:('stock-juggo-direction-j','252dfb4609e5644a1a25b1bbdd75c3072412084f8de4de0ff8f76581893b8a98'),67:('stock-juggo-chain','30152c21ca08a40c850923f5f2dd9653654dd6688b4b3181a9c5c7ca71235043')}
def export(assets,jar,out):
    src=assets/'fighter/juggo.swf';raw=src.read_bytes()
    assert W['sha'](raw)==D['SHA'] and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i)
    assert W['frame_states'](root,2)[1][1]=={1:(505,D['OUTER'],'mc')}
    for i in (5,140):assert W['frame_states'](W['tags'](g(39,i),4),1)[0][1]=={1:(4,W['IDENTITY'],None)}
    assert W['rect'](g(32,4),2)[0]==(0,1319,0,810)
    frames=set(range(465,488));tags=list(W['tags'](g(39,505),4));f=1;cues={}
    for k,b in tags:
        if f in frames:
            assert k not in (70,89)
            if k==15:assert b[2:]==b'\0' and f not in cues;cues[f]=W['u16'](b)
        if k==1:f+=1
    assert f==1318 and cues=={467:143,471:67}
    leaves=set();rows={};overlays={};hitids={};colors={}
    for f,(label,ss) in J['tracked_frames'](tags,frames).items():
        assert label==('招3' if f==465 else None);body=atk=None
        for dep,(sym,m,name,col) in sorted(ss.items()):
            if dep==24:
                assert name is None and 471<=f<=478 and col==((256,256,256,256),(90,5,-74,0))
                colors[sym]=col[1];overlays[f]=[[sym,m]];leaves.add(sym);continue
            assert col==J['COLOR_IDENTITY']
            if name=='AImain':assert sym==6
            elif dep==23:
                assert name is None and m[:4]==W['IDENTITY'][:4];visual=sym;pose=m;leaves.add(sym)
            elif name=='bdmn':assert sym==5 and body is None;body=m
            elif name in ('zh3atm','zh32atm'):
                assert sym==140 and atk is None and name==('zh3atm' if f<475 else 'zh32atm');atk=m;hitids[f]=name[:-3]
            else:raise ValueError((f,dep,sym,name))
        assert (body is None)==(f<469);rows[f]=[1,1,pose[4]/20,pose[5]/20,[visual],body,atk]
    assert set(hitids)=={470,471,472,475,476,477} and set(overlays)==set(range(471,479))
    rasters={};out.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as tmp:
        d=Path(tmp);ids=','.join(map(str,sorted(leaves)))
        for fmt in ('png','svg'):T['ffdec'](jar,src,d/fmt,None,ids,'shape',fmt)
        for i in sorted(leaves):
            l,r,t,b=W['rect'](g(2,i),2)[0];im=Image.open(next((d/'png').rglob(f'{i}.png'))).convert('RGBA')
            assert T['translated_origin'](next((d/'svg').rglob(f'{i}.svg')))==(-l/20,-t/20) and im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
            px=bytearray(im.tobytes())
            if i in colors:
                for n in range(0,len(px),4):
                    if px[n+3]:
                        for c in range(3):px[n+c]=min(255,max(0,px[n+c]+colors[i][c]))
            rasters[i]=(*im.size,bytes(px),None,(l,t))
        audio={}
        for f,i in cues.items():
            a=Y['decode_sound'](g,i,d/f'sound-{i}.wav');owner,pin=SHARED[i];assert a['sha256']==pin
            a['path']=f'../{owner}/sound-{i}.wav';audio[f]=a
    png,w,h,rects=W['build_atlas'](rasters);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,W['sha'](px[3::4])] for i,(_,_,px,_,xy) in rasters.items()}
    doc=dict(schema='juggo-up-u/v1',actor=505,source=D['SHA'],outer=D['OUTER'],rows=rows,cells=cells,faces={},audio=audio,overlays=overlays,checkers={},attackIds=hitids,atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
    data=(json.dumps(doc,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data);print(W['sha'](data))
if __name__=='__main__':
    p=argparse.ArgumentParser()
    for k in ('assets','ffdec','out'):p.add_argument('--'+k,type=Path,required=True)
    a=p.parse_args();export(a.assets,a.ffdec,a.out)
