#!/usr/bin/env python3
"""Original #612 F1144–1206 WanKai source; no linked named face exists."""
import argparse,json,runpy
from pathlib import Path
base=runpy.run_path(str(Path(__file__).with_name('export-stock-toushirou-j23.py')))
R,W,J=base['R'],base['W'],base['J']
FRAMES=set(range(1144,1207));FX=[398,473,475,477,479,481]
SHAPES={391,609,*FX}
def export(source,jar,out):
    g,tags=base['actor_tags'](source,jar)
    root=W['load_timeline'](source.read_bytes())
    assert W['frame_states'](root,3)[2][1]=={1:(894,(65536,0,0,65582,-10,-484),'mc')}
    assert any(k==76 and b'\x05\x00bsface1\x00\x04\x00bsface2\x00\x03\x00bsface3\x00' in p for k,p in root)
    f=1;cues=[]
    for k,b in tags:
        if f in FRAMES:
            assert k!=70
            if k in (15,89):assert k==15;cues.append((f,b.hex()))
        if k==1:f+=1
    assert cues==[(1150,'620200'),(1179,'630200')]
    rows={};leaves=set()
    for f,(label,slots) in J['tracked_frames'](tags,FRAMES).items():
        assert label==('万解' if f==1144 else None)
        visual=[]
        for depth,(sym,mat,name,color) in sorted(slots.items()):
            assert color==J['COLOR_IDENTITY']
            if name=='AImain':assert sym==8;continue
            assert name is None and sym in SHAPES
            if sym in FX:
                assert f>=1179 and mat==(65536,0,0,65536,-1640,-4373)
            else:assert sym==(391 if f<=1145 else 609) and mat==(65536,0,0,65536,-2005,-1421)
            visual.append([sym,mat,256]);leaves.add(sym)
        assert len(visual)==(1 if f<1179 else 2)
        rows[f]=[visual,None,None]
    assert leaves==SHAPES
    png,width,height,cells=base['rasterize'](source,jar,out,g,SHAPES)
    audio={1150:R['decode_sound'](g,610,out/'sound-610.wav'),1179:R['decode_sound'](g,611,out/'sound-611.wav')}
    assert [(v['hz'],v['channels'],v['count'],v['seek']) for v in audio.values()]==[(11025,1,9070,1633),(11025,1,48104,1661)]
    m=dict(schema='toushirou-wankai/v1',actor=612,source=R['SHA'],outer=base['OUTER'],rows=rows,
      children={i:[[i,W['IDENTITY']]] for i in cells},cells=cells,faces={},voices={},audio=audio,
      atlas=dict(path='actor.png',width=width,height=height,sha256=W['sha'](png)),replacement=894)
    data=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data)
    print(W['sha'](data),len(data),width,height,len(png),audio)
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    for name in ('source','jar','out'):parser.add_argument(name,type=Path)
    args=parser.parse_args();export(args.source,args.jar,args.out)
