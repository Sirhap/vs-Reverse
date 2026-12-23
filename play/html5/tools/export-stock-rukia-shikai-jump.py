#!/usr/bin/env python3
"""#952's authored jump body and native #172 additive mid-air jump effect.
Normal ground launch/landing and both launch sounds use the shared source pack.
"""
import argparse,json,runpy,struct,tempfile,zlib
from pathlib import Path
R=runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')));W,A,T=R['W'],R['AIR'],R['TITLE']
D=runpy.run_path(str(Path(__file__).with_name('export-stock-ground-dash-fx.py')))
need,sha,tag=W['require'],W['sha'],T['tag'];u16=W['u16']
def sheet(rows,dx,dy):
    clips={};origins=[]
    for i,((ox,oy),im) in enumerate(rows):
        l,t,r,b=im.getbbox();im=im.crop((l,t,r,b));origins.append((round(l-ox+dx,8),round(t-oy+dy,8)));clips[i]=(im.width,im.height,im.tobytes(),None,None)
    png,w,h,rects=W['build_atlas'](clips);cells=[]
    for i,(x,y) in enumerate(origins):
        sx,sy,sw,sh=rects[i];cells.append(dict(sx=sx,sy=sy,sw=sw,sh=sh,x=x,y=y,rgba=sha(clips[i][2])))
    return png,dict(width=w,height=h,cells=cells,sha256=sha(png))
def export(main,jar,out):
    need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'fresh private output required')
    raw=A['BASE']['get_source'](main);need(sha(raw)==A['BASE']['SOURCE_SHA'] and sha(jar.read_bytes())==T['FFDEC_SHA'],'wrong sources')
    root=W['load_timeline'](raw);need(W['frame_states'](root,3)[2][1]=={1:(952,A['BASE']['OUTER'],'mc')},'wrong form')
    get=lambda id:list(W['tags'](W['definition'](root,39,id),4))
    frames=list(range(53,78));act=get(952);states=A['J']['tracked_frames'](act,set(frames))
    expect={53:'起跳',58:'跳',63:'跳中',68:'落',73:'落地'}
    b=[0]*25;native=[];banks=[];units=[];f=1;placement=None
    for k,d in act:
        if f in frames:
            if k==26 and u16(d,1)==23:
                if d[0] in (6,22):placement=d
                elif d[0]==3:placement=placement[:3]+d[3:5]+placement[5:]
                else:raise ValueError('unknown jump layer')
            if k==1:
                label,s=states[f];sym,mat,name,color=s[23]
                need(label==expect.get(f) and set(s)=={1,23,28} and s[28][:3]==(510,A['BASE']['BODY_MATRIX'],'bdmn') and
                    s[1][0]==500 and color==A['J']['COLOR_IDENTITY'] and name is None,'bad body layout')
                need(sym==(530 if f<55 or 75<=f<77 else 532 if f<68 else 537 if f<73 else 539 if f<75 else 541) and
                    mat[4:]==((-536,-952) if sym==537 else (-690,-1122)),'pose registration')
                if sym!=537:
                    native.append((f,0,placement,sym))
                elif f==68:
                    # Fully replay the actual nested actor clip at all six
                    # phases (not the first raster frozen for the entire fall).
                    child=W['frame_states'](iter(get(537)),6)
                    for j,(_,slots) in enumerate(child,1):
                        leaf,m,n=slots[1];need(leaf==(534 if j<=3 else 536) and m==W['IDENTITY'] and n is None,'fall child')
                        wrap=63000+j;banks.append((39,A['sprite'](wrap,[R['place'](1,leaf)])))
                        native.append((f,j,placement[:3]+struct.pack('<H',wrap)+placement[5:],leaf))
            need(k not in (15,89),'unexpected embedded actor sound')
        if k==1:f+=1
    keys=list(dict.fromkeys(sym for _,_,_,sym in native));need(keys==[530,532,534,536,539,541],'new form assets')
    for i,sym in enumerate(keys):
        matrix=bytes.fromhex('177a2240' if sym in (534,536) else '19a9d73c')
        banks.append((39,A['sprite'](64000+i,[R['place'](23,sym,matrix)])))
    for i,(_,_,place,_) in enumerate(native):banks.append((39,A['sprite'](64500+i,[place])))
    banks += [(39,R['film'](65200,list(range(64000,64000+len(keys))))),(39,R['film'](65201,list(range(64500,64500+len(native)))))]
    rawBody=zlib.decompress(raw[8:]);p=W['rect'](rawBody)[1]+4
    body=rawBody[:p]+b''.join(tag(k,d) for k,d in W['tags'](rawBody,p) if k)+b''.join(tag(k,d) for k,d in banks)+tag(0)
    effect,_,_=D['source'](main);fx=W['load_timeline'](effect)
    need(sha(effect)=='4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc' and
         any(k==76 and b'\xac\x00XG_jump_air\0' in d and b'\x07\x00snd_jump\0' in d for k,d in fx),'wrong jump-air effect')
    with tempfile.TemporaryDirectory() as tmp:
        td=Path(tmp);swf=td/'jump.swf';swf.write_bytes(raw[:4]+struct.pack('<I',len(body)+8)+zlib.compress(body))
        rows=R['raster'](jar,swf,td/'resolved',65200,len(keys));actual=R['raster'](jar,swf,td/'native',65201,len(native))
        for (_,_,_,sym),(o,im) in zip(native,actual):
            other,ref=rows[keys.index(sym)];need(other==o and im.size==ref.size and im.tobytes()==ref.tobytes(),'original registered pixels')
        ep=td/'effect.swf';ep.write_bytes(effect);need(u16(W['definition'](fx,39,172),2)==10,'native effect length')
        effects=R['raster'](jar,ep,td/'air',172,8) # caches 1–9; removes before drawing 9.
    png,art=sheet(rows,-.55,-23.7);air,ae=sheet(effects,0,0)
    m=dict(schema='bvn33-rukia-shikai-jump/v1',actor=952,outerFrame=3,labels=expect,symbols=keys,art=art,air=ae,
        frames=[[f,j,keys.index(sym)] for f,j,_,sym in native],effects={'launch':[181,7],'air':[172,7],'land':[196,17]})
    data=(json.dumps(m,ensure_ascii=False,separators=(',',':'))+'\n').encode()
    out.mkdir();(out/'jump.png').write_bytes(png);(out/'air.png').write_bytes(air);(out/'jump.json').write_bytes(data)
    print(len(data),sha(data),len(png),len(air),[(s['width'],s['height']) for s in (art,ae)])
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for a in ['main','jar','out']:p.add_argument(a,type=Path)
    a=p.parse_args();export(a.main,a.jar,a.out)
