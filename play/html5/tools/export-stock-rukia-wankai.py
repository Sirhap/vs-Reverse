#!/usr/bin/env python3
"""Publish only the visible old/new transformation timelines, not both entire fighters."""
import argparse, io, json, runpy, struct, subprocess, tempfile, wave, zlib
from pathlib import Path
from PIL import Image

R=runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')))
A,W,T=R['AIR'],R['W'],R['TITLE']
J,BASE=A['J'],A['BASE'];need,sha,tag=W['require'],W['sha'],T['tag']
IDENT=(65536,0,0,65536,0,0)
MATRIX={281:bytes.fromhex('19c195a4'),800:bytes.fromhex('1558cac0'),925:bytes.fromhex('c55708ab843b3ebb4380')}
LIGHT=(43908,0,0,43908,-3093,-4850)
OLD=(65536,0,0,65536,-500,-1326)
NEW=(65536,0,0,65536,-335,-426)


def trace(root,actor,first,last):
    rec=list(W['tags'](W['definition'](root,39,actor),4));f=1;normalized=[];direct=[];visible=set();sound=[]
    for k,d in rec:
        # The unrelated #952 F296 PlaceObject3 has a blend mode. Retain
        # the symbol at that depth solely to track its subsequent removal.
        if k==70:
            need(actor==952 and f==296 and d.hex()=='1e021a008a02cb000025cb8c443c7fa4b6b77f8000270105','unexpected PlaceObject3')
            normalized.append((26,b'\x02'+d[2:6]))
        else:normalized.append((k,d))
        if first<=f<=last:
            if k in (15,89):sound.append([f,d.hex()])
            elif k in (26,28):
                z=W['u16'](d,1 if k==26 else 0)
                if z in (23,24):
                    if k==26:
                        if z not in visible:
                            need(d[0]&2 and d[0]&4,'start without full placement')
                            d=bytes([d[0]&~1])+d[1:];visible.add(z)
                        direct.append(tag(26,d))
                    else:
                        need(z in visible,'unexpected remove');direct.append(tag(28,d));visible.remove(z)
            elif k==1:direct.append(tag(1))
        if k==1:f+=1
    states=J['tracked_frames'](normalized,set(range(first,last+1)));poses=[]
    for f,(label,slots) in states.items():
        layers=[]
        for z,(sym,m,n,c) in sorted(slots.items()):
            if z==1:
                need(n=='AImain' and sym==(6 if actor==499 else 500),'unknown AI child');continue
            need(z in (23,24) and n is None and c==J['COLOR_IDENTITY'],'unexpected visual, body or hit marker')
            exp=(281,OLD) if actor==499 else (925+2*((f-1035)//2),LIGHT) if z==24 else (800 if f<1057 else 502+2*(((f-1055)//3)%4),NEW)
            need((sym,m)==exp and (z!=24 or 1035<=f<1051),'changed transformation composition')
            layers.append((z,sym))
        need(label==( ('万解' if actor==499 else '开场') if f==first else None),'changed transformation label')
        need(len(layers)==(2 if actor==952 and f<1051 else 1),'missing transformation layer');poses.append(tuple(layers))
    return poses,direct,visible,sound


def export(main,jar,out):
    need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'new private directory needed')
    raw=BASE['get_source'](main);need(sha(raw)==BASE['SOURCE_SHA'] and sha(jar.read_bytes())==T['FFDEC_SHA'],'unexpected sources')
    root=W['load_timeline'](raw);outer=J['tracked_frames'](root,{2,3})
    for f,id in [(2,499),(3,952)]:need(outer[f][1]=={1:(id,BASE['OUTER'],'mc',J['COLOR_IDENTITY'])},'wrong outer form')
    op,od,ov,os=trace(root,499,1077,1096);np,nd,nv,ns=trace(root,952,1035,1095)
    need(os==[] and ns==[[1037,'4a0103c07d0000f7f80100'],[1037,'8b0200']],'unexpected authored sound')
    sr=W['definition'](root,39,952);ss=J['tracked_frames'](list(W['tags'](sr,4)),{1})[1]
    need(ss[0]=='站立' and ss[1][23]==(509,NEW,None,J['COLOR_IDENTITY']),'wrong transformed idle')
    idle=J['tracked_frames'](list(W['tags'](W['definition'](root,39,509),4)),set(range(1,13)))
    ip=[]
    for f,(_,layers) in idle.items():
        s=502+2*((f-1)//3);need(layers=={1:(s,IDENT,None,J['COLOR_IDENTITY'])},'wrong idle child');ip.append(((23,s),))
    poses=op+np;unique=list(dict.fromkeys(poses));need(len(unique)==14 and all(k in unique for k in ip),'wrong source arrangements')
    # Independent FFDec bank and full F1077+F1035 playback (actual PlaceObject
    # deltas, not reconstruction via frame lookup). Match both world origins and all pixels.
    body=zlib.decompress(raw[8:]);at=W['rect'](body)[1]+4
    original=b''.join(tag(k,d) for k,d in W['tags'](body,at) if k)
    extra=b''
    for i,pose in enumerate(unique):
        placements=[R['place'](z,s,MATRIX[281 if s==281 else 925 if z==24 else 800]) for z,s in pose]
        extra+=tag(39,A['sprite'](64001+i,placements))
    extra+=tag(39,R['film'](65201,[64001+i for i in range(len(unique))]))
    records=od+[tag(28,struct.pack('<H',z)) for z in sorted(ov)]+nd
    extra+=tag(39,struct.pack('<HH',65202,len(poses))+b''.join(records)+tag(0))
    b=body[:at]+original+extra+tag(0)
    with tempfile.TemporaryDirectory() as tmp:
        tmp=Path(tmp);swf=tmp/'forms.swf';swf.write_bytes(raw[:4]+struct.pack('<I',8+len(b))+zlib.compress(b))
        samples=R['raster'](jar,swf,tmp/'lookup',65201,len(unique));direct=R['raster'](jar,swf,tmp/'frames',65202,len(poses))
        for i,(origin,im) in enumerate(direct):
            o,expected=samples[unique.index(poses[i])];need(origin==o and im.size==expected.size and im.tobytes()==expected.tobytes(),f'FFDec mismatch {i}')
    # The old authored #281 already shares underlying source shape with normal bisha,
    # but these frames are never accepted as normal-I owner states.
    cells=[];images={};coords={}
    for i,((ox,oy),im) in enumerate(samples):
        l,t,r,b=im.getbbox();crop=im.crop((l,t,r,b));images[i]=(crop.width,crop.height,crop.tobytes(),None,(0,0))
        coords[i]=round(l-.55-ox,8),round(t-23.7-oy,8)
    png,pw,ph,rects=W['build_atlas'](images)
    for i,ls in enumerate(unique):
        sx,sy,sw,sh=rects[i];x,y=coords[i];cells.append(dict(layers=ls,sx=sx,sy=sy,sw=sw,sh=sh,x=x,y=y))
    # MP3 #651 is independent of #330; synthesize neither. In/Out points use
    # Flash's 44100-unit clock even for the reused original 22050 Hz PCM.
    d=W['definition'](root,14,651);mp3=d[9:]
    need(d[2]==0x26 and struct.unpack_from('<Ih',d,3)==(13205,1633) and sha(mp3)=='3544681f9ef0a8e38bcd655be8bcf10f5b47c96d70257665ddd2cd6dd22b64d9','wrong #651')
    pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','-c:a','pcm_s16le','pipe:1'],input=mp3,capture_output=True,check=True).stdout
    need(len(pcm)==14976*2,'wrong decoded sample count');bio=io.BytesIO()
    with wave.open(bio,'wb') as wav:wav.setparams((1,2,11025,0,'NONE','not compressed'));wav.writeframes(pcm[1633*2:(1633+13205)*2])
    sound=bio.getvalue();out.mkdir();(out/'forms.png').write_bytes(png);(out/'form.wav').write_bytes(sound)
    m={'schema':'bvn33-rukia-wankai/v1','source':sha(raw),'old':{'outer':2,'actor':499,'first':1077,'last':1096,'nextFrame':1097},
       'new':{'outer':3,'actor':952,'first':1035,'last':1095,'resume':1085,'idleAt':1096,'standingChild':509},
       'art':{'width':pw,'height':ph,'sha256':sha(png)},'sound':{'symbol':651,'rate':11025,'samples':13205,'sha256':sha(sound)},
       'cells':cells,'oldFrames':[unique.index(p) for p in op],'newFrames':[unique.index(p) for p in np],'idleFrames':[unique.index(p) for p in ip],
       'cues':[[499,1080,4,0,59904],[952,1037,330,32192,129271],[952,1037,651,0,52820]]}
    data=(json.dumps(m,ensure_ascii=False,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data);print(sha(data),pw,ph,m['art'],m['sound'])

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('main','jar','out'):p.add_argument(k,type=Path)
    a=p.parse_args();export(a.main,a.jar,a.out)
