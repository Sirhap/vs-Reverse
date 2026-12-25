#!/usr/bin/env python3
"""Original Yoruichi assist: mirrored source cels and original fade transforms and real source PCM."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='c4f04f55f78ad08c828de8ebd5d9b5b97db9e072cffe2dfa11608767218eb5cc'
def export(assets,jar,out):
    src=assets/'fighter/fz/yoruichi.swf';raw=src.read_bytes()
    assert len(raw)==16257 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='yoruichi']")
    assert ent.get('comic_type')=='0' and ent.find('file').attrib=={'url':'assets/fighter/fz/yoruichi.swf'}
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
    assert f==21 and cues=={2:1}
    states=J['tracked_frames'](root,set(range(1,21)))
    assert states[1]==states[2]==(None,{})
    rows={};leaves=set();colors={}
    for f in range(1,20):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            assert name is None and m==(-65536,0,0,65536,4177,-1918)
            leaf=sym if c==J['COLOR_IDENTITY'] else f+1000
            if f>=12:
                expected=[(85,256),(170,256),(255,256),(255,171),(255,85),(255,0)][f-12]
                assert sym==9 and c==((256,256,256,expected[1]),(expected[0],expected[0],expected[0],0))
            else:assert c==J['COLOR_IDENTITY']
            colors[leaf]=(sym,c);leaves.add(sym);paint.append([leaf,m])
        rows[f]=paint
    assert leaves==set(shapes)=={3,5,7,9}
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
            bitmapIds=sorted(set(int(v) for v in re.findall(r'ffdec:fill-bitmapId="(\d+)"',svg.read_text()) if int(v)!=65535));assert bitmapIds,i
            proof[i]=dict(shapeType=shapes[i],shapeSha256=sha(shape),bitmaps={b:sha(g(36,b)) for b in bitmapIds},rasterSha256=sha(im.tobytes()),alphaSha256=sha(im.tobytes()[3::4]))
            px=im.tobytes()
            rasters[i]=(*im.size,px,None,(l,t))
    original=dict(rasters);rasters={}
    for leaf,(sym,c) in colors.items():
        w0,h0,px,_,xy=original[sym];rgba=bytearray(px)
        if c!=J['COLOR_IDENTITY']:
            for off in range(0,len(rgba),4):
                if rgba[off+3]:
                    for ch in range(4):rgba[off+ch]=max(0,min(255,rgba[off+ch]*c[0][ch]//256+c[1][ch]))
        rasters[leaf]=(w0,h0,bytes(rgba),None,xy)
    png,w,h,rects=W['build_atlas'](rasters);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,sha(px),sha(px[3::4])] for i,(_,_,px,_,xy) in rasters.items()}
    audio={}
    for i in [1]:
        d=g(14,i);assert d[2]==43;hz=(5512,11025,22050,44100)[(d[2]>>2)&3];count,seek=struct.unpack_from('<Ih',d,3)
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
        assert (count+seek)*4<=len(pcm) and seek>=0 and count==23040 and hz==22050
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((2,2,hz,0,'NONE','not compressed'));a.writeframes(pcm[seek*4:(seek+count)*4])
        audio[i]=dict(path=p.name,count=count,hz=hz,seek=seek,channels=2,sha256=sha(p.read_bytes()))
    doc=(json.dumps(dict(schema='yoruichi-assist/v1',source=PIN,sourceMember='assets/fighter/fz/yoruichi.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,sourceProof=proof,
      sourceFrames=20,remove=19,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
