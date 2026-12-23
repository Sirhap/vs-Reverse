#!/usr/bin/env python3
"""Reconstruct the visible F10–26 runway of the transformed #952 from
original native shape placements and independently compare all 17 frames."""
import argparse,json,runpy,struct,tempfile,zlib
from pathlib import Path
R=runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')))
W,A,T=R['W'],R['AIR'],R['TITLE']
need,sha,tag=W['require'],W['sha'],T['tag']
def export(main,jar,out):
    need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'fresh isolated output required')
    raw=A['BASE']['get_source'](main)
    need(sha(raw)==A['BASE']['SOURCE_SHA'] and sha(jar.read_bytes())==T['FFDEC_SHA'],'wrong original')
    root=W['load_timeline'](raw)
    need(W['frame_states'](root,3)[2][1]=={1:(952,A['BASE']['OUTER'],'mc')},'original F3')
    actor=list(W['tags'](W['definition'](root,39,952),4))
    trace=W['frame_states'](iter(actor),27);ids=list(range(512,527,2));frames=[]
    for i,(label,s) in enumerate(trace[9:26],10):
        need(label==('走' if i==10 else None) and s=={1:(500,(65536,0,0,65536,10,9),'AImain'),23:(ids[min((i-10)//2,7)],A['BASE']['WALK_MATRIX'],None),28:(510,A['BASE']['BODY_MATRIX'],'bdmn')},'walk placement/body')
        frames.append(s[23][0])
    cut=[];n=1
    for k,d in actor:
        if 10<=n<=26:
            if k==26 and W['u16'](d,1)==23:cut.append(tag(26,d))
            if k==28 and W['u16'](d)==23 and cut:cut.append(tag(28,d))
            if k==1:cut.append(tag(1))
            need(k not in (15,89),'unexpected timeline sound (footsteps register via AS)')
        if k==1:n+=1
        if n>26:break
    clip=lambda i,v:A['sprite'](i,[R['place'](23,v,bytes.fromhex('1776b438'))])
    bank=[(39,clip(64000+i,v)) for i,v in enumerate(ids)]
    bank.extend([(39,R['film'](65200,list(range(64000,64008)))),(39,struct.pack('<HH',65201,17)+b''.join(cut)+tag(0))])
    rawbody=zlib.decompress(raw[8:]);p=W['rect'](rawbody)[1]+4
    body=rawbody[:p]+b''.join(tag(k,d) for k,d in W['tags'](rawbody,p) if k)+b''.join(tag(k,d) for k,d in bank)+tag(0)
    with tempfile.TemporaryDirectory() as tmp:
        td=Path(tmp);swf=td/'walk.swf';swf.write_bytes(raw[:4]+struct.pack('<I',len(body)+8)+zlib.compress(body))
        sample=R['raster'](jar,swf,td/'samples',65200,8)
        actual=R['raster'](jar,swf,td/'native',65201,17)
        for sym,(o,im) in zip(frames,actual):
            ro,ri=sample[ids.index(sym)];need(ro==o and im.size==ri.size and ri.tobytes()==im.tobytes(),'native controls differ')
    clips={};origins=[]
    for sym,((ox,oy),im) in zip(ids,sample):
        l,t,r,b=im.getbbox();crop=im.crop((l,t,r,b));origins.append((round(l-ox-11/20,8),round(t-oy-474/20,8)))
        clips[sym]=(crop.width,crop.height,crop.tobytes(),None,None)
    png,w,h,rects=W['build_atlas'](clips);cells=[]
    for sym,(x,y) in zip(ids,origins):
        sx,sy,sw,sh=rects[sym];cells.append(dict(shape=sym,sx=sx,sy=sy,sw=sw,sh=sh,x=x,y=y,rgbaSha256=sha(clips[sym][2])))
    m=dict(schema='bvn33-rukia-shikai-walk/v1',source=sha(raw),form=3,actor=952,walk=10,loop=27,walkSounds=[12,20],frames=frames,cells=cells,
        image=dict(file='walk.png',width=w,height=h,sha256=sha(png)))
    b=(json.dumps(m,separators=(',',':'))+'\n').encode();out.mkdir();(out/'walk.json').write_bytes(b);(out/'walk.png').write_bytes(png)
    print(len(b),sha(b),len(png),w,h)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for a in ('main','jar','out'):p.add_argument(a,type=Path)
    a=p.parse_args();export(a.main,a.jar,a.out)
