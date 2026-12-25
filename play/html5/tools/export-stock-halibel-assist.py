#!/usr/bin/env python3
"""Original Halibel assist: cyan alpha transform and hidden marker and real source PCM."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='0b1ba4cc7414ce99b74aac876e925c66aaefc7ac89c67152d4182a14268b2ac6'
def export(assets,jar,out):
    src=assets/'fighter/fz/harribel.swf';raw=src.read_bytes()
    assert len(raw)==34684 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='halibel']")
    assert ent.get('comic_type')=='0' and ent.find('file').attrib=={'url':'assets/fighter/fz/harribel.swf'}
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA');file=p.name.replace('_','-');(out/file).write_bytes(b)
        faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i);shapes={W['u16'](b):k for k,b in root if k in (2,22)}
    f=1;cues={}
    for k,b in root:
        if k==1:f+=1
        if k in (15,89):
            i=W['u16'](b);assert k==15 and b[2:]==b'\0';cues[f]=i
    assert f==62 and cues=={33:13}
    states=J['tracked_frames'](root,set(range(1,62)))
    assert states[1]==(None,{})
    assert W['rect'](g(32,7),2)[0]==(0,1319,0,810)
    for sprite,shape in [(8,7),(10,9)]:
        assert W['frame_states'](W['tags'](g(39,sprite),4),1)[0][1]=={1:(shape,W['IDENTITY'],None)}
    rows={};hit={};leaves=set();colors={};hidden=[];CYAN=((256,256,256,164),(0,510,510,0));HIDDEN=((256,256,256,0),(0,0,0,0))
    for f in range(1,61):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            assert c in (J['COLOR_IDENTITY'],CYAN,HIDDEN)
            if name:
                assert sym==8 and name=='atm1' and m[1:3]==(0,0) and c==J['COLOR_IDENTITY']
                hit[f]=[name,m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
            elif c==HIDDEN:
                assert sym==10;hidden.append(f)
            else:
                leaves.add(sym);colors[sym]=c;paint.append([sym,m])
        rows[f]=paint
    assert list(hit)==list(range(32,43)) and leaves==set(shapes)-{9}
    assert hidden==list(range(32,43))
    leaves.add(9);colors[9]=J['COLOR_IDENTITY']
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
            bitmapIds=sorted(set(int(v) for v in re.findall(r'ffdec:fill-bitmapId="(\d+)"',svg.read_text()) if int(v)!=65535));assert bitmapIds or i==9,i
            proof[i]=dict(shapeType=shapes[i],shapeSha256=sha(shape),bitmaps={b:sha(g(36,b)) for b in bitmapIds},rasterSha256=sha(im.tobytes()),alphaSha256=sha(im.tobytes()[3::4]))
            px=im.tobytes()
            rasters[i]=(*im.size,px,None,(l,t))
    for sym,c in colors.items():
        if c==J['COLOR_IDENTITY']:continue
        w0,h0,px,_,xy=rasters[sym];rgba=bytearray(px)
        for off in range(0,len(rgba),4):
            if rgba[off+3]:
                for ch in range(4):rgba[off+ch]=max(0,min(255,rgba[off+ch]*c[0][ch]//256+c[1][ch]))
        rasters[sym]=(w0,h0,bytes(rgba),None,xy)
    png,w,h,rects=W['build_atlas'](rasters);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,sha(px),sha(px[3::4])] for i,(_,_,px,_,xy) in rasters.items()}
    audio={}
    for i in [13]:
        d=g(14,i);assert d[2] in (38,46);hz=(5512,11025,22050,44100)[(d[2]>>2)&3];count,seek=struct.unpack_from('<Ih',d,3)
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
        assert (count+seek)*2<=len(pcm) and seek>=0
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((1,2,hz,0,'NONE','not compressed'));a.writeframes(pcm[seek*2:(seek+count)*2])
        audio[i]=dict(path=p.name,count=count,hz=hz,seek=seek,sha256=sha(p.read_bytes()))
    doc=(json.dumps(dict(schema='halibel-assist/v1',source=PIN,sourceMember='assets/fighter/fz/harribel.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,hit=hit,sourceProof=proof,
      sourceFrames=61,remove=60,hiddenFrames=hidden,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
