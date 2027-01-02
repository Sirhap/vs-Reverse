#!/usr/bin/env python3
"""Original #561 ground super F787–887; F888–913 shares the signed air-I tail."""
import argparse, io, json, runpy, struct, subprocess, wave, zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image

B = runpy.run_path(str(Path(__file__).with_name('export-stock-konan.py')))
W, J, T, PIN, OUTER = (B[k] for k in ('W', 'J', 'T', 'PIN', 'OUTER'))
FRAMES = set(range(787, 888))
SOUND_TAGS = {796: [410], 824: [357], 887: [197]}
ALIASES = {
    197: ('stock-konan-ground-u', '3a8df83169b06443a7d2c514a72558dd4ab17c954093332cebc1bb8676904cdc'),
    357: ('stock-konan-bisha', '465d240a706193baa17cde0aacb54d0f4817656b594dab7a38a06c5002e973bb'),
}

def export(assets, jar, out):
    src = assets / 'fighter/konan.swf'; raw = src.read_bytes()
    assert W['sha'](raw) == PIN and W['sha'](jar.read_bytes()) == T['FFDEC_SHA']
    root = W['load_timeline'](raw); get = lambda k, i: W['definition'](root, k, i)
    assert W['frame_states'](root, 2)[1][1] == {1:(561,OUTER,'mc')}
    assert W['frame_states'](W['tags'](get(39,5),4),1)[0][1] == {1:(4,W['IDENTITY'],None)}
    assert W['rect'](get(32,4),2)[0] == (0,1319,0,810)
    assert sum(k==76 and b'\x02\x00bsface2\0' in b for k,b in root)==1
    ts=[]; sounds={}; f=1; blend=None
    for k,b in W['tags'](get(39,561),4):
        if k==70:
            # PlaceObject3's second flags byte has HasBlendMode, not a filter.
            assert f==888 and b.hex()=='16021800d501c56a0ab505c56a0b4afb684e646e770304'
            _,off=W['matrix'](b,6); off+=2 # ratio, then blendMode 4 (screen)
            assert b[off:]==b'\x04'; blend=(f,W['u16'](b,2),4)
            k,b=26,b[:1]+b[2:off]
        if k in (15,89) and f in FRAMES:
            assert k==15 and b[2:]==b'\0'; sounds.setdefault(f,[]).append(W['u16'](b))
        ts.append((k,b)); f+=k==1
    assert sounds==SOUND_TAGS and blend==(888,24,4)
    states=J['tracked_frames'](ts,FRAMES); rows={}; leaves=set()
    for f,(label,slots) in states.items():
        paint=[]; body=None; hit=None
        for depth,(sid,m,name,color) in sorted(slots.items()):
            assert color==J['COLOR_IDENTITY']
            if name:
                assert name in ('AImain','bdmn','cbs1atm') and sid==(6 if name=='AImain' else 5)
                if name=='bdmn': body=m
                if name=='cbs1atm': hit=m
                continue
            assert m[1]==m[2]==0
            leaves.add(sid)
            paint.append([depth,sid,*[v/65536 for v in m[:4]],m[4]/20,m[5]/20,1,'source-over'])
        rows[f]={'paint':paint,'body':body,'hit':hit,**({'hitId':'cbs1'} if hit else {}),**({'label':label} if label else {})}
    assert rows[787]['label']=='超必杀'
    assert all(rows[f]['body'] is None for f in range(787,826))
    assert all(rows[f]['body']==(34310,0,0,84736,-330,-1039) for f in range(826,888))
    assert [f for f,r in rows.items() if r['hit']]==list(range(826,883))
    for lo,hi,mat in [(826,829,(80824,0,0,220094,-285,-816)),(830,832,(143700,0,0,325452,-297,-836)),(833,882,(214884,0,0,348316,-547,-57))]:
        assert all(rows[f]['hit']==mat for f in range(lo,hi+1))
    assert leaves=={399,401,403,405,407,409,412,414,416,418,420,422,424,426,428,430,432,434,436,438,440,442,444,446,448}
    out.mkdir(parents=True,exist_ok=False)
    with TemporaryDirectory() as tmp:
        t=Path(tmp);ids=','.join(map(str,sorted(leaves)));clips={}
        for fmt in ('png','svg'):T['ffdec'](jar,src,t/fmt,None,ids,'shape',fmt)
        for i in sorted(leaves):
            shape=[b for k,b in root if k in (2,22,32,83) and W['u16'](b)==i]; assert len(shape)==1
            (l,r,top,bot),_=W['rect'](shape[0],2);assert T['translated_origin'](next((t/'svg').rglob(f'{i}.svg')))==(-l/20,-top/20)
            im=Image.open(next((t/'png').rglob(f'{i}.png'))).convert('RGBA');assert im.size==((r-l+19)//20,(bot-top+19)//20)
            clips[i]=(*im.size,im.tobytes(),None,(l,top))
        png,w,h,rects=W['build_atlas'](clips);(out/'actor.png').write_bytes(png)
        cells={i:[*rects[i],xy[0]/20,xy[1]/20,W['sha'](rgba)] for i,(_,_,rgba,_,xy) in clips.items()}
    audio={}; cues={ '796':410,'824':357,'887':197 }
    for f,i in cues.items():
        hz,n,seek,digest,trailer=B['AUDIO'].get(i,(22050,16699,1669,'11b006dd8baaec231f54f107993e4b1dad0100ece53c978ccf5d595aaea0b936',None))
        d=get(14,i);assert d[2]>>4==2 and not d[2]&1 and struct.unpack_from('<Ih',d,3)==(n,seek) and W['sha'](d[9:])==digest
        assert trailer is None
        b=subprocess.run(['ffmpeg','-v','error','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
        pcm=b[seek*2:(seek+n)*2];assert len(pcm)==n*2
        data=io.BytesIO()
        with wave.open(data,'wb') as wav:wav.setparams((1,2,hz,0,'NONE','not compressed'));wav.writeframes(pcm)
        wav=data.getvalue();file=f'sound-{i}.wav';sha=W['sha'](wav)
        if i in ALIASES:
            group,pin=ALIASES[i];assert sha==pin;file='../'+group+'/'+file
        else:(out/file).write_bytes(wav)
        audio[f]=dict(path=file,id=i,hz=hz,count=n,sha256=sha,source=digest)
    m=dict(schema='konan-super-bisha/v1',source=PIN,actor=561,outer=OUTER,rootAffine=True,rows=rows,children={},cells=cells,faces={},audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
    b=(json.dumps(m,separators=(',',':'),ensure_ascii=False)+'\n').encode();(out/'manifest.json').write_bytes(b);print('super-bisha',W['sha'](b),len(rows),len(cells),w,h,len(png))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('assets','jar','out'):p.add_argument(k,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
