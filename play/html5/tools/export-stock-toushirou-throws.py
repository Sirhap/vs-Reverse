#!/usr/bin/env python3
"""Original Toushirou F2/#612 throws, from the user's supplied source."""
import argparse, json, runpy
from pathlib import Path
base=runpy.run_path(str(Path(__file__).with_name('export-stock-toushirou-j23.py')))
R,W,J=base['R'],base['W'],base['J']
FRAMES=set(range(469,481))|set(range(488,508))
SHAPES={221,147,151,155,159,141,126,128,131,133,135,137}
BODY=(19063,0,0,82087,-97,-567)
CATCH=(36970,0,0,66946,-53,-426)
HITS={470:('sh1atm',CATCH),471:('sh1atm',CATCH),475:('sh12atm',CATCH),476:('sh12atm',CATCH),
      489:('sh2atm',CATCH),490:('sh2atm',CATCH),498:('sh22atm',(73888,0,0,98124,-392,-1145)),499:('sh22atm',(73888,0,0,98124,-392,-1145))}
def export(source,jar,out):
    g,tags=base['actor_tags'](source,jar)
    f=1
    for k,b in tags:
        if f in FRAMES:assert k not in (15,70,89) # no original StartSound or filters
        if k==1:f+=1
    assert f==1211
    rows={};leaves=set()
    for f,(label,slots) in J['tracked_frames'](tags,FRAMES).items():
        assert label=={469:'摔1',488:'摔2'}.get(f)
        visual=[];body=attack=None
        for _,(sym,mat,name,color) in sorted(slots.items()):
            assert color==J['COLOR_IDENTITY']
            if name=='AImain':assert sym==8;continue
            if name=='bdmn':assert body is None and sym==7 and mat==BODY;body=mat;continue
            if name:assert attack is None and sym==7 and (name,mat)==HITS[f];attack=mat;continue
            assert sym in SHAPES;visual.append([sym,mat,256]);leaves.add(sym)
        assert len(visual)==1 and body==BODY and (attack is not None)==(f in HITS)
        rows[f]=[visual,body,attack]
    assert leaves==SHAPES and rows.keys()==FRAMES
    png,width,height,cells=base['rasterize'](source,jar,out,g,SHAPES)
    m=dict(schema='toushirou-throws/v1',actor=612,source=R['SHA'],outer=base['OUTER'],rows=rows,
      children={i:[[i,W['IDENTITY']]] for i in sorted(leaves)},cells=cells,faces={},voices={},audio={},
      atlas=dict(path='actor.png',width=width,height=height,sha256=W['sha'](png)))
    data=(json.dumps(m,separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(data)
    print(W['sha'](data),len(data),width,height,len(png))
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    for name in ('source','jar','out'):parser.add_argument(name,type=Path)
    args=parser.parse_args()
    export(args.source,args.jar,args.out)
