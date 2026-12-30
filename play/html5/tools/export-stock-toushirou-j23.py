#!/usr/bin/env python3
"""Export the original first-form Toushirou F2 #612 J2/J3 from the supplied ZIP."""
import argparse, json, math, runpy, struct, subprocess, wave
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image

BASE=Path(__file__).with_name('export-stock-toushirou.py')
R=runpy.run_path(str(BASE))
W,J,T=R['W'],R['J'],R['T']
OUTER=(65536,0,0,65582,-10,-469)
FRAMES=set(range(168,192))|set(range(193,214))
HITS={172:('k2atm',(66330,0,0,117888,-201,-968)),173:('k2atm',(66330,0,0,117888,-201,-968)),
      196:('k3atm',(82722,0,0,125394,-360,-1189)),197:('k3atm',(82722,0,0,125394,-360,-1189))}
CUES={172:'300000',194:'3b0001fc080000',195:'8100080100000000914fb950'}
SHAPES={114,116,118,120,122,124,126,128,131,133,135,137}

def actor_tags(source,jar):
    raw=source.read_bytes();assert W['sha'](raw)==R['SHA'] and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i)
    assert W['frame_states'](root,2)[1][1]=={1:(612,OUTER,'mc')}
    assert W['frame_states'](W['tags'](g(39,7),4),1)[0][1]=={1:(6,W['IDENTITY'],None)}
    assert W['rect'](g(32,6),2)[0]==(0,1319,0,810)
    tags=list(W['tags'](g(39,612),4));assert W['u16'](g(39,612),2)==1210
    return g,tags

def rasterize(source,jar,out,g,shapes,*,shadow=False):
    rasters={}
    with TemporaryDirectory() as td:
        tmp=Path(td);ids=','.join(map(str,sorted(shapes)))
        for fmt in ('svg','png'):
            p=subprocess.run(['java','-Djava.awt.headless=true','-Xmx480m','-jar',str(jar),'-selectid',ids,'-zoom','1',
                              '-format','shape:'+fmt,'-export','shape',str(tmp/fmt),str(source)],capture_output=True,check=True,timeout=180)
            assert b'Export finished.' in p.stdout
        for i in sorted(shapes):
            l,r,top,bot=W['rect'](g(2,i),2)[0]
            assert T['translated_origin'](next((tmp/'svg').rglob(f'{i}.svg')))==(-l/20,-top/20)
            im=Image.open(next((tmp/'png').rglob(f'{i}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
            rasters[i]=(*im.size,im.tobytes(),None,(l,top))
    png,width,height,rects=W['build_atlas'](rasters);out.mkdir(parents=True,exist_ok=True)
    (out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20] for i,(_,_,_,_,xy) in rasters.items()}
    if shadow:return png,width,height,cells,R["write_shadow"](rasters,width,height,rects,out)
    return png,width,height,cells

def export(source,jar,out):
    g,tags=actor_tags(source,jar)
    f=1; sounds={}
    for k,b in tags:
        if f in FRAMES:
            assert k!=70
            if k in (15,89):assert k==15 and f not in sounds;sounds[f]=b.hex()
        if k==1:f+=1
    assert f==1211 and sounds==CUES
    states=J['tracked_frames'](tags,FRAMES);rows={};leaves=set()
    for f,(label,slots) in states.items():
        assert label=={168:'砍2',193:'砍3'}.get(f)
        visual=[];body=None;attack=None
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            assert color==J['COLOR_IDENTITY']
            if name=='AImain':assert sym==8;continue
            if name=='bdmn':assert body is None and sym==7;body=mat;continue
            if name:
                assert attack is None and sym==7 and (name,mat)==HITS[f]
                attack=mat;continue
            assert sym in SHAPES
            visual.append([sym,mat,256]);leaves.add(sym)
        assert len(visual)==1 and body is not None and (attack is not None)==(f in HITS)
        rows[f]=[visual,body,attack]
    assert leaves==SHAPES
    png,width,height,cells=rasterize(source,jar,out,g,SHAPES)
    # F172 shares the previously signed original J1 #48; don't add another WAV.
    assert W['sha'](g(14,48)[9:])=='369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826'
    with TemporaryDirectory() as td:
        q=R['decode_sound'](g,48,Path(td)/'sound-48.wav')
        assert (q['count'],q['hz'],q['channels'],q['sha256'])==(8064,44100,1,'aea0cc09bcad43244dcbcaa9de1776fa149b653f30a98132b05781d72ac92b29')
        q['path']='../stock-toushirou-j1/sound-48.wav'
    p=out/'sound-59.wav';audio={172:q,194:R['decode_sound'](g,59,p)}
    # StartSound InPoint is 2300 at 44100, so skip exactly 1150 22050 stereo samples.
    a=audio[194];assert (a['hz'],a['channels'],a['count'],a['seek'])==(22050,2,20160,0)
    assert struct.unpack_from('<I',bytes.fromhex(CUES[194]),3)[0]==2300
    with wave.open(str(p),'rb') as f:params=f.getparams();f.setpos(1150);pcm=f.readframes(f.getnframes()-1150)
    with wave.open(str(p),'wb') as f:f.setparams(params);f.writeframes(pcm)
    a.update(count=19010,inPoint44=2300,bytes=p.stat().st_size,sha256=W['sha'](p.read_bytes()))
    a=R['decode_sound'](g,129,out/'sound-129.wav');assert (a['hz'],a['channels'],a['count'],a['seek'])==(11025,1,4130,1661)
    assert struct.unpack('<HH',bytes.fromhex(CUES[195])[-4:])==(0x4f91,0x50b9)
    a['levels']=[0x4f91,0x50b9];audio[195]=a
    manifest=dict(schema='toushirou-j23/v1',actor=612,source=R['SHA'],outer=OUTER,rows=rows,
      children={i:[[i,W['IDENTITY']]] for i in sorted(leaves)},cells=cells,faces={},voices={},audio=audio,
      reuse={'172':{'j1':152,'soundId':48,'sha256':'aea0cc09bcad43244dcbcaa9de1776fa149b653f30a98132b05781d72ac92b29'}},
      atlas=dict(path='actor.png',width=width,height=height,sha256=W['sha'](png)))
    data=(json.dumps(manifest,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data)
    print(W['sha'](data),len(data),width,height,len(png),flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for name in ('source','jar','out'):p.add_argument(name,type=Path)
    args=p.parse_args();export(args.source,args.jar,args.out)
