#!/usr/bin/env python3
"""Rasterize the actual Gigai #499 airborne sbs timeline; no ground-bisha poses."""
import argparse, json, runpy, struct, tempfile, zlib
from pathlib import Path
R=runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')))
A,W,T=R['AIR'],R['W'],R['TITLE'];J=A['J'];tag,need,sha=T['tag'],W['require'],W['sha']
SOURCE='2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a'
FIRST,LAST=635,699
def trace(records):
    states=J['tracked_frames'](records,set(range(FIRST,LAST+1)));frames=[];events=[];markers=[];direct=[];active=set();f=1
    for k,d in records:
        if FIRST<=f<=LAST:
            if k==1:
                label,layers=states[f];need(label==('空中必杀' if f==FIRST else None),'wrong source label')
                visible=[(z,s) for z,s in layers.items() if z!=1 and s[0]!=5];need(len(visible)==1,'unexpected art')
                z,(symbol,mat,name,color)=visible[0]
                need(z in (23,24) and mat==(65536,0,0,65536,-703,-894) and name==None and color==J['COLOR_IDENTITY'],'wrong pose transform')
                frames.append((z,symbol));direct.append(tag(1))
                body=next((s for s in layers.values() if s[2]=='bdmn'),None)
                need(body==(5,(21528,0,0,72356,-216,-516),'bdmn',J['COLOR_IDENTITY']) if f>=678 else body==None,'unexpected body')
                marker=next((s[1] for s in layers.values() if s[2]=='sbsatm'),None)
                if marker:markers.append((f,marker))
            elif k in (26,28):
                depth=W['u16'](d,1 if k==26 else 0)
                if depth not in (23,24):continue
                if k==28:
                    if depth in active:direct.append(tag(28,d));active.remove(depth)
                else:
                    need(d[0] in (3,6,7),'unrecognized visible delta')
                    if depth not in active:d=bytes([d[0]&~1])+d[1:];active.add(depth)
                    direct.append(tag(26,d))
            elif k in (15,89):events.append([f,k,d.hex()])
        if k==1:f+=1
    need(events==[[637,15,'1c0100'],[675,15,'1d0102a0bc0000'],[680,15,'520001f00a0000']],'StartSound mismatch')
    need(markers==[(f,(98262,1,-1,164964,248,-65) if f<682 else (166959,3,-2,268544,235,-55)) for f in range(680,684)],'sbs marker mismatch')
    need(len(frames)==65 and len(set(frames))==9,'unexpected cel count')
    return frames,direct,events,markers
def export(main,jar,out):
    need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'fresh private output required')
    raw=A['BASE']['get_source'](main);need(sha(raw)==SOURCE and sha(jar.read_bytes())==T['FFDEC_SHA'],'unexpected source/tool')
    root=W['load_timeline'](raw);need(W['frame_states'](root,2)[1][1]=={1:(499,A['BASE']['OUTER'],'mc')},'not first form')
    frames,direct,events,markers=trace(list(W['tags'](W['definition'](root,39,499),4)))
    uniq=list(dict.fromkeys(frames));body=zlib.decompress(raw[8:]);start=W['rect'](body)[1]+4
    bank=[(39,A['sprite'](64001+i,[R['place'](z,s,bytes.fromhex('17506410'))])) for i,(z,s) in enumerate(uniq)]
    bank.extend([(39,R['film'](65200,[64001+i for i in range(len(uniq))])),(39,struct.pack('<HH',65201,65)+b''.join(direct)+tag(0))])
    data=body[:start]+b''.join(tag(k,b) for k,b in W['tags'](body,start) if k)+b''.join(tag(k,b) for k,b in bank)+tag(0)
    with tempfile.TemporaryDirectory() as tmp:
        td=Path(tmp);swf=td/'projection.swf';swf.write_bytes(raw[:4]+struct.pack('<I',len(data)+8)+zlib.compress(data))
        sample=R['raster'](jar,swf,td/'unique',65200,9);source=R['raster'](jar,swf,td/'direct',65201,65)
        for f,((origin,im),key) in enumerate(zip(source,frames),FIRST):
            ref,target=sample[uniq.index(key)]
            need(ref==origin and im.size==target.size and im.tobytes()==target.tobytes(),f'F{f} direct source raster differs')
    png,w,h,rects=W['build_atlas']({i:(im.width,im.height,im.tobytes(),None,(0,0)) for i,(_,im) in enumerate(sample)})
    cells=[]
    for i,(z,s) in enumerate(uniq):
        sx,sy,sw,sh=rects[i];ox,oy=sample[i][0]
        cells.append(dict(depth=z,symbol=s,sx=sx,sy=sy,sw=sw,sh=sh,x=round(-.55-ox,8),y=round(-23.7-oy,8)))
    m=dict(schema='bvn33-stock-rukia-air-bisha/v1',source=SOURCE,outerFrame=2,actor=499,label='空中必杀',first=FIRST,last=LAST,idleCallback=700,
           art=dict(file='rukia.png',width=w,height=h,sha256=sha(png)),cells=cells,frames=[uniq.index(k) for k in frames],events=events,markerMatrices=markers)
    out.mkdir();(out/'rukia.png').write_bytes(png);b=(json.dumps(m,ensure_ascii=False,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(b);print(sha(b),m['art'])
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for key in ('main','jar','out'):p.add_argument(key,type=Path)
    args=p.parse_args();export(args.main,args.jar,args.out)
