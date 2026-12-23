#!/usr/bin/env python3
"""Reproduce first-form Rukia's authored F543–625 actor pixels and bisha portrait."""
import argparse, json, runpy, struct, tempfile, zlib
from pathlib import Path

R = runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')))
A, W, T = R['AIR'], R['W'], R['TITLE']
BASE, J = A['BASE'], A['J']
tag, need, sha = T['tag'], W['require'], W['sha']
SOURCE = '2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a'
FIRST, LAST = 543, 625
def trace(records):
    states = J['tracked_frames'](records, set(range(FIRST,LAST+1)))
    frames, direct, visible, n = [], [], set(), 1
    for kind,data in records:
        if FIRST <= n <= LAST:
            if kind == 1:
                label,slots=states[n]
                need(label==('必杀' if n==FIRST else None),'wrong actor label')
                layers=[(dep,v) for dep,v in slots.items() if v[0]!=5 and dep!=1]
                need(len(layers)==1,'unexpected visible layer')
                depth,(symbol,matrix,name,color)=layers[0]
                need(depth in (23,24,25) and name is None and color==J['COLOR_IDENTITY'] and
                     matrix==(65536,0,0,65536,-500,-1326 if n<592 else -1324),'bad placement')
                frames.append((depth,symbol,n>=592));direct.append(tag(1))
            elif kind in (26,28):
                depth=W['u16'](data,1 if kind==26 else 0)
                if depth not in (23,24,25):continue
                if kind==28:
                    if depth in visible:
                        visible.remove(depth);direct.append(tag(28,data))
                else:
                    flags=data[0]
                    if flags&2:
                        symbol=W['u16'](data,3)
                        if symbol==5:
                            if depth in visible:direct.append(tag(28,struct.pack('<H',depth)));visible.remove(depth)
                            continue
                        if depth not in visible:
                            data=bytes([flags&~1])+data[1:];visible.add(depth)
                    if depth in visible:direct.append(tag(26,data))
        if kind==1:n+=1
    need(len(frames)==83 and len(set(frames))==17,'bad cel count')
    return frames,direct

def export(main,jar,out):
    need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'private fresh directory required')
    raw=BASE['get_source'](main);need(sha(raw)==SOURCE and sha(jar.read_bytes())==T['FFDEC_SHA'],'wrong source/tool')
    root=W['load_timeline'](raw)
    need(W['frame_states'](root,2)[1][1]=={1:(499,BASE['OUTER'],'mc')},'not gigai')
    need(any(k==76 and b'\x02\x00bsface1\x00' in p for k,p in root),'missing original portrait class')
    definition=W['definition'](root,36,2); fw,fh=struct.unpack_from('<HH',definition,3)
    need(definition[2]==5,'wrong lossless ARGB format')
    need((fw,fh)==(169,120),'wrong portrait bounds')
    frames,direct=trace(list(W['tags'](W['definition'](root,39,499),4)))
    unique=list(dict.fromkeys(frames));body=zlib.decompress(raw[8:]);start=W['rect'](body)[1]+4
    bank=[(39,A['sprite'](64001+i,[R['place'](d,s,bytes.fromhex('19c195a8' if offset else '19c195a4'))])) for i,(d,s,offset) in enumerate(unique)]
    source=[(k,b) for k,b in W['tags'](body,start) if k]
    extras=bank+[(39,R['film'](65200,[64001+i for i in range(len(unique))])),(39,struct.pack('<HH',65201,83)+b''.join(direct)+tag(0))]
    data=body[:start]+b''.join(tag(k,b) for k,b in source+extras)+tag(0)
    with tempfile.TemporaryDirectory() as tmp:
        td=Path(tmp);swf=td/'projection.swf';swf.write_bytes(raw[:4]+struct.pack('<I',len(data)+8)+zlib.compress(data))
        T['ffdec'](jar,swf,td/'face',None,'2','image','png')
        face=next((td/'face').rglob('*.png')).read_bytes()
        sample=R['raster'](jar,swf,td/'sample',65200,len(unique))
        original=R['raster'](jar,swf,td/'source',65201,83)
        for i,((origin,im),key) in enumerate(zip(original,frames)):
            other,ref=sample[unique.index(key)]
            need(origin==other and im.size==ref.size and im.tobytes()==ref.tobytes(),f'F{FIRST+i}: independent source raster differs')
    png,w,h,rects=W['build_atlas']({i:(im.width,im.height,im.tobytes(),None,(0,0)) for i,(_,im) in enumerate(sample)})
    cells=[]
    for i,(d,s,late) in enumerate(unique):
        sx,sy,sw,sh=rects[i];ox,oy=sample[i][0]
        cells.append(dict(depth=d,symbol=s,placementTwips=[-500,-1324 if late else -1326],sx=sx,sy=sy,sw=sw,sh=sh,x=round(-.55-ox,8),y=round(-23.7-oy,8)))
    out.mkdir(parents=True);(out/'rukia.png').write_bytes(png);(out/'face.png').write_bytes(face)
    m=dict(schema='bvn33-stock-rukia-ground-bisha/v1',source=SOURCE,actor=499,outerFrame=2,label='必杀',first=FIRST,last=LAST,idleCallback=626,
           art=dict(file='rukia.png',width=w,height=h,sha256=sha(png)),face=dict(file='face.png',symbol=2,width=fw,height=fh,sha256=sha(face)),cells=cells,frames=[unique.index(k) for k in frames])
    b=(json.dumps(m,ensure_ascii=False,indent=2)+'\n').encode();(out/'manifest.json').write_bytes(b);print(sha(b),m['art'],m['face'])
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('main','ffdec','out'):p.add_argument(k,type=Path)
    a=p.parse_args();export(a.main,a.ffdec,a.out)
