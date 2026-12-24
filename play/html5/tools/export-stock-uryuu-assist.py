#!/usr/bin/env python3
"""Original fz/uryuu root arrow, authored tint, child and independent PCM."""
import argparse,io,json,math,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='6391857b8dda30b96cbf76d302577e0d1b11d469dcce1a43807e30c48a71e36c'
TINT=((128,128,128,128),(51,128,128,0))
def export(assets,jar,out):
    src=assets/'fighter/fz/uryuu.swf';raw=src.read_bytes()
    assert len(raw)==59634 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='uryuu']")
    assert ent.get('comic_type')=='0' and ent.find('file').attrib=={'url':'assets/fighter/fz/uryuu.swf'}
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA');file=p.name.replace('_','-');(out/file).write_bytes(b)
        faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i)
    f=1;cues={};envelope=None
    for k,b in root:
        if k==1:f+=1
        if k in (15,89):
            i=W['u16'](b);assert k==15
            if i==10:
                assert b[2:4]==bytes([8,2]);v=struct.unpack_from('<IHHIHH',b,4);assert v==(0,16532,15646,33366,0,0);envelope=[list(v[:3]),list(v[3:])]
            else:assert b[2:]==b'\0'
            cues.setdefault(f,[]).append(i)
    assert f==64 and cues=={15:[10],40:[35,36]}
    states=J['tracked_frames'](root,set(range(1,64)))
    assert states[1]==(None,{}) and states[16]==(None,{}) and states[17]==(None,{}) and states[63]==(None,{})
    assert W['rect'](g(32,41),2)[0]==(0,1319,0,810)
    assert W['frame_states'](W['tags'](g(39,42),4),1)[0][1]=={1:(41,W['IDENTITY'],None)}
    child=g(39,7);assert W['u16'](child,2)==6;children=[]
    for _,slots in J['tracked_frames'](W['tags'](child,4),set(range(1,7))).values():
        assert len(slots)==1
        sym,mat,name,col=slots[1];assert name is None and col==J['COLOR_IDENTITY'];children.append([sym,mat])
    assert [x[0] for x in children]==[2,2,4,4,6,6]
    rows={};hit={};leaves={x[0] for x in children};tinted=set()
    for f in range(1,63):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            assert c in (J['COLOR_IDENTITY'],TINT)
            if name:
                assert sym==42 and name=='atm1' and m[1:3]==(0,0) and c==J['COLOR_IDENTITY']
                hit[f]=[m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
            else:
                if sym!=7:leaves.add(sym)
                else:assert depth==1 and 2<=f<15
                if c==TINT:tinted.add(sym)
                paint.append([sym,m])
        rows[f]=paint
    assert list(hit)==[42,43] and tinted=={44,50,56,58,60,62,64,66,68} and len(leaves)==32
    rasters={};sourcePixels={}
    with TemporaryDirectory() as tmp:
        d=Path(tmp);ids=','.join(map(str,sorted(leaves)))
        for fmt in ['png','svg']:T['ffdec'](jar,src,d/fmt,None,ids,'shape',fmt)
        for i in sorted(leaves):
            l,r,t,bottom=W['rect'](g(2,i),2)[0]
            assert T['translated_origin'](next((d/'svg').rglob(f'{i}.svg')))==(-l/20,-t/20)
            im=Image.open(next((d/'png').rglob(f'{i}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bottom-t)/20))
            bitmap=g(36,i-1);assert bitmap[2] in (3,5)
            w,h=struct.unpack_from('<HH',bitmap,3)
            if bitmap[2]==5:
                argb=W['_idle']['inflate'](bitmap[7:],w*h*4);alpha=argb[::4]
            else:
                n=bitmap[7]+1;raw=zlib.decompress(bitmap[8:]);palette=raw[:n*4];idx=raw[n*4:];stride=(w+3)&~3
                assert len(idx)==stride*h
                alpha=bytes(palette[idx[y*stride+x]*4+3] for y in range(h) for x in range(w))
            assert (w,h)==im.size and im.tobytes()[3::4]==alpha,(i,w,h,im.size)
            px=im.tobytes();sourcePixels[i]=[sha(px),sha(alpha)]
            if i in tinted:
                # Original Flash ColorTransform at this display depth,
                # applied to straight source channels before atlas packing.
                rgba=bytearray(px)
                for n in range(0,len(rgba),4):
                    if rgba[n+3]:
                        for j in range(4):rgba[n+j]=min(255,max(0,rgba[n+j]*TINT[0][j]//256+TINT[1][j]))
                px=bytes(rgba)
            rasters[i]=(*im.size,px,i-1,(l,t))
    png,w,h,rects=W['build_atlas'](rasters);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,sha(px),sha(px[3::4])] for i,(_,_,px,_,xy) in rasters.items()}
    audio={}
    for i in [10,35,36]:
        d=g(14,i);assert d[2] in (38,42);hz=(5512,11025,22050,44100)[(d[2]>>2)&3];count,seek=struct.unpack_from('<Ih',d,3)
        payload=d[9:]
        if i==10:
            # Seventeen complete MPEG2.5 frames followed by seven non-frame
            # bytes. SWF's declared 9792 sample count equals 17*576.
            assert len(payload)==1775 and payload[1768:].hex()=='ff030c0000002b'
            assert all(payload[n:n+4]==bytes.fromhex('ffe320c0') for n in range(0,1768,104));payload=payload[:1768]
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=payload,capture_output=True,check=True).stdout
        assert (count+seek)*2<=len(pcm) and seek>=0
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((1,2,hz,0,'NONE','not compressed'));a.writeframes(pcm[seek*2:(seek+count)*2])
        audio[i]=dict(path=p.name,count=count,hz=hz,seek=seek,sha256=sha(p.read_bytes()),**({'envelope':envelope} if i==10 else {}))
    doc=(json.dumps(dict(schema='uryuu-assist/v1',source=PIN,sourceMember='assets/fighter/fz/uryuu.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,hit=hit,sourcePixels=sourcePixels,
      child=children,tint=dict(symbols=sorted(tinted),multiply=list(TINT[0]),add=list(TINT[1])),sourceFrames=63,remove=62,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
