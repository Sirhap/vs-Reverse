#!/usr/bin/env python3
"""Signed ordinary #612 超必杀 and detached #471 independent display list."""
import argparse, io, json, runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
base=runpy.run_path(str(Path(__file__).with_name('export-stock-toushirou-j23.py')))
R,W,J,T=base['R'],base['W'],base['J'],base['T']
ROOT=set(range(653,834)); CHILD=set(range(1,92))
ROOT_SHAPES={391,394,396,398,473,475,477,479,481}
CHILD_SHAPES=set(range(400,471,2)); POSITION=(65536,0,0,65536,2730,-210)
IDENTITY=J['COLOR_IDENTITY']; WHITE=((72,72,72,256),(184,184,184,0))
MARKS=[(5,10,'cbs1atm',(65536,0,0,110844,-1319,-445)),(11,16,'cbs1atm',(65536,0,0,246868,-1179,-1966)),
       (17,22,'cbs1atm',(105255,0,0,246868,-1198,-2086)),(23,66,'cbs1atm',(131090,0,0,308176,-1258,-2644)),
       (85,88,'cbsatm',(103282,0,0,308176,-978,-3024))]
def export(source,jar,out):
    g,tags=base['actor_tags'](source,jar);child=list(W['tags'](g(39,471),4))
    assert W['u16'](g(39,471),2)==91
    def cues(tags,frames):
        f=1;r=[]
        for k,b in tags:
            if f in frames:
                assert k!=70
                if k in (15,89):assert k==15;r.append((f,b.hex()))
            if k==1:f+=1
        return r
    assert cues(tags,ROOT)==[(665,'880100'),(703,'c40000'),(705,'6f0100')] and not cues(child,CHILD)
    rows={};leaves=set();placements=[]
    for f,(label,slots) in J['tracked_frames'](tags,ROOT).items():
        assert label==('超必杀' if f==653 else None)
        visual=[];body=None
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            assert color==IDENTITY
            if name=='AImain':assert sym==8;continue
            if name=='bdmn':assert sym==7 and body is None;body=mat;continue
            if name=='bsmc':assert sym==471 and dep==25 and mat==POSITION;placements.append(f);continue
            assert not name and sym in ROOT_SHAPES;visual.append([sym,mat,256]);leaves.add(sym)
        assert body==((24456,0,0,67456,-106,-385) if f<=654 else (23976,0,0,67456,194,-385) if 700<=f<=727 else None)
        assert visual
        rows[f]=[visual,body,None]
    assert leaves==ROOT_SHAPES and placements==list(range(704,710))
    childrows={};childleaves=set()
    for f,(label,slots) in J['tracked_frames'](child,CHILD).items():
        assert label is None
        visual=[];attack=None
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            if name:
                assert dep==2 and sym==7 and color==IDENTITY and attack is None
                attack=[name,mat];continue
            assert dep==1 and sym in CHILD_SHAPES and color==(WHITE if f in(87,88) else IDENTITY)
            assert mat==((65536,0,0,65536,-1601,-3679) if 85<=f<=88 else W['IDENTITY'])
            visual.append(['470+white' if f in(87,88) else sym,mat,256]);childleaves.add(sym)
        expected=next(([n,m] for start,end,n,m in MARKS if start<=f<=end),None)
        assert attack==expected and len(visual)==(f<=88)
        childrows[f]=[visual,attack]
    assert childleaves==CHILD_SHAPES
    png,width,height,cells=base['rasterize'](source,jar,out,g,ROOT_SHAPES|CHILD_SHAPES)
    raw=Image.open(io.BytesIO(png)).convert('RGBA');x,y,w,h,ox,oy=cells[470]
    r,green,b,a=raw.crop((x,y,x+w,y+h)).split()
    tint=lambda c:c.point(lambda v:(72*v)//256+184)
    atlas=Image.new('RGBA',(width,height+h));atlas.paste(raw);atlas.paste(Image.merge('RGBA',(tint(r),tint(green),tint(b),a)),(0,height))
    cells['470+white']=[0,height,w,h,ox,oy];height+=h
    atlas.save(out/'actor.png');png=(out/'actor.png').read_bytes()
    assert any(k==76 and b'\x03\x00bsface3\x00' in p for k,p in W['load_timeline'](source.read_bytes()))
    with TemporaryDirectory() as td:
        tmp=Path(td);T['ffdec'](jar,source,tmp,None,'3','image','png');face=next(tmp.rglob('*.png')).read_bytes()
        reused=R['decode_sound'](g,196,tmp/'sound-196.wav');signed=Path(__file__).resolve().parents[1]/'assets/stock-toushirou-u/sound-196.wav'
        assert signed.read_bytes()==(tmp/'sound-196.wav').read_bytes();reused.update(path='../stock-toushirou-u/sound-196.wav')
    assert Image.open(io.BytesIO(face)).size==(169,120)
    (out/'bisha-face.png').write_bytes(face)
    # F705 uses full #367 (unlike upper Bisha's explicitly clipped StartSound).
    audio={665:R['decode_sound'](g,392,out/'sound-392.wav'),703:reused,705:R['decode_sound'](g,367,out/'sound-367.wav')}
    m=dict(schema='toushirou-super-bisha/v1',actor=612,source=R['SHA'],outer=base['OUTER'],rows=rows,
       children={i:[[i,W['IDENTITY']]] for i in cells},cells=cells,faces={'bisha':dict(path='bisha-face.png',width=169,height=120,sha256=W['sha'](face))},
       voices={},audio=audio,atlas=dict(path='actor.png',width=width,height=height,sha256=W['sha'](png)),
       attacker=dict(symbol=471,placement=POSITION,spawn=704,count=91,remove=90,rows=childrows))
    data=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data)
    print(W['sha'](data),len(data),width,height,len(png),audio)
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    for name in ('source','jar','out'):parser.add_argument(name,type=Path)
    args=parser.parse_args();export(args.source,args.jar,args.out)
