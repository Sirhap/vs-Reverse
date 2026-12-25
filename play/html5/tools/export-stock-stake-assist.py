#!/usr/bin/env python3
"""Original Stake assist: three-hit sequence, original rotated slash and real source PCM."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='e1b81c0880306cc1c7c44392afb8372450fa64b9269eec9f8ad30b90fca5bfb5'
def export(assets,jar,out):
    src=assets/'fighter/fz/stake.swf';raw=src.read_bytes()
    assert len(raw)==47333 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='stake']")
    assert ent.get('comic_type')=='0' and ent.find('file').attrib=={'url':'assets/fighter/fz/stake.swf'}
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA');file=p.name.replace('_','-');(out/file).write_bytes(b)
        faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i);shapes={W['u16'](b):k for k,b in root if k in (2,22)}
    f=1;cues={}
    for k,b in root:
        if k==1:f+=1
        if k in (15,89):
            i=W['u16'](b);assert k==15
            assert b[2:]==(bytes.fromhex('0200990000') if i==32 else b'\0');cues[f]=i
    assert f==85 and cues=={34:13,43:13,54:32}
    states=J['tracked_frames'](root,set(range(1,85)))
    assert states[1]==(None,{})
    assert W['rect'](g(32,11),2)[0]==(0,1319,0,810)
    for sprite in [12,45]:
        assert W['frame_states'](W['tags'](g(39,sprite),4),1)[0][1]=={1:(11,W['IDENTITY'],None)}
    rows={};hit={};leaves=set();colors={};WHITE=((0,0,0,256),(255,255,255,0));RED=((256,256,256,256),(255,-115,-255,0))
    for f in range(1,84):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            assert c in (J['COLOR_IDENTITY'],WHITE,RED)
            if name:
                assert (sym,name) in [(12,'atm1'),(12,'atm2'),(45,'atm3')] and m[1:3]==(0,0)
                hit[f]=[name,m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
            else:
                leaves.add(sym);cell=sym if c==J['COLOR_IDENTITY'] else sym+1000 if c==WHITE else sym+2000;colors[cell]=(sym,c);paint.append([cell,m])
        rows[f]=paint
    assert list(hit)==[34,35,36,43,44,45,59,60,61] and leaves==set(shapes)
    rasters={};proof={}
    with TemporaryDirectory() as tmp:
        d=Path(tmp);ids=','.join(map(str,sorted(leaves)))
        for fmt in ['png','svg']:T['ffdec'](jar,src,d/fmt,None,ids,'shape',fmt)
        for i in sorted(leaves):
            shape=g(shapes[i],i);l,r,t,bottom=W['rect'](shape,2)[0]
            svg=next((d/'svg').rglob(f'{i}.svg'))
            assert T['translated_origin'](svg)==(-l/20,-t/20)
            im=Image.open(next((d/'png').rglob(f'{i}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bottom-t)/20))
            # Composite slash shapes are real DefineShape2 layered bitmaps,
            # verify every FFDec fill bitmap reference against this SWF.
            bitmapIds=sorted(set(int(v) for v in re.findall(r'ffdec:fill-bitmapId="(\d+)"',svg.read_text()) if int(v)!=65535));assert bitmapIds
            proof[i]=dict(shapeType=shapes[i],shapeSha256=sha(shape),bitmaps={b:sha(g(36,b)) for b in bitmapIds},rasterSha256=sha(im.tobytes()),alphaSha256=sha(im.tobytes()[3::4]))
            px=im.tobytes()
            rasters[i]=(*im.size,px,None,(l,t))
    original=dict(rasters)
    rasters={}
    for cell,(sym,c) in colors.items():
        w0,h0,px,_,xy=original[sym];rgba=bytearray(px)
        if c!=J['COLOR_IDENTITY']:
            for off in range(0,len(rgba),4):
                if rgba[off+3]:
                    for ch in range(3):rgba[off+ch]=max(0,min(255,rgba[off+ch]*c[0][ch]//256+c[1][ch]))
        rasters[cell]=(w0,h0,bytes(rgba),None,xy)
    png,w,h,rects=W['build_atlas'](rasters);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,sha(px),sha(px[3::4])] for i,(_,_,px,_,xy) in rasters.items()}
    audio={}
    for i in [13,32]:
        d=g(14,i);assert d[2] in (38,46);hz=(5512,11025,22050,44100)[(d[2]>>2)&3];count,seek=struct.unpack_from('<Ih',d,3)
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
        assert (count+seek)*2<=len(pcm) and seek>=0
        if i==32:assert count==9792 and hz==11025 # F54 outPoint 39168 at 44.1kHz units
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((1,2,hz,0,'NONE','not compressed'));a.writeframes(pcm[seek*2:(seek+count)*2])
        audio[i]=dict(path=p.name,count=count,hz=hz,seek=seek,sha256=sha(p.read_bytes()))
    doc=(json.dumps(dict(schema='stake-assist/v1',source=PIN,sourceMember='assets/fighter/fz/stake.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,hit=hit,sourceProof=proof,
      sourceFrames=84,remove=83,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
