#!/usr/bin/env python3
"""Original Yamamoto assist: source child timeline, additive fire animation and exact PCM."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='e76830b290378f9c3c7b2c80f9486e540de41d56b618dd2c53c39b1afad1aec9'
def export(assets,jar,out):
    src=assets/'fighter/fz/yamamoto.swf';raw=src.read_bytes()
    assert len(raw)==400104 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='yamamoto']")
    assert ent.get('comic_type')=='0' and ent.find('file').attrib=={'url':'assets/fighter/fz/yamamoto.swf'}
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
            if f==50:
                assert i==57 and b[2:]==bytes.fromhex('0281c30000')
                d=g(14,57);assert d[2]==38 and struct.unpack_from('<I',d,3)[0]==12512 and 50049>12512*4
            else:
                assert b[2:]==b'\0';cues[f]=i
    assert f==77 and cues=={32:11}
    # PlaceObject3 depth2/symbol50 uses blendMode 8 (add); retain the
    # original child and transform, strip only this verified field before
    # reusing the ordinary placement parser.
    p3=[b for k,b in root if k==70];assert len(p3)==1 and p3[0].hex()=='160202003200c9faee5fd090f0398274200008'
    conv=[(26,bytes([b[0]])+b[2:-1]) if k==70 else (k,b) for k,b in root]
    states=J['tracked_frames'](conv,set(range(1,77)))
    assert states[1]==(None,{})
    assert W['rect'](g(32,53),2)[0]==(0,1319,0,810)
    assert W['frame_states'](W['tags'](g(39,54),4),1)[0][1]=={1:(53,W['IDENTITY'],None)}
    rows={};hit={};leaves=set();children={}
    for i,n in [(50,41)]:
        child=g(39,i);assert W['u16'](child,2)==n
        cells=[]
        for _,slots in J['tracked_frames'](W['tags'](child,4),set(range(1,n+1))).values():
            if not slots:cells.append(None);continue
            assert len(slots)==1
            sym,mat,name,col=slots[1];assert name is None and col==J['COLOR_IDENTITY'] and mat==W['IDENTITY']
            cells.append(sym);leaves.add(sym)
        children[i]=cells
    assert children[50]==[i for i in range(13,50,2) for _ in range(2)]+[None]*3
    for f in range(1,71):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            assert c==J['COLOR_IDENTITY']
            if name:
                assert sym==54 and name=='atm1' and m[1:3]==(0,0)
                hit[f]=[m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
            else:
                if sym not in children:leaves.add(sym)
                paint.append([sym,m])
        rows[f]=paint
    assert list(hit)==list(range(35,41)) and leaves==set(shapes)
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
            rasters[i]=(*im.size,im.tobytes(),None,(l,t))
    png,w,h,rects=W['build_atlas'](rasters);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,sha(px),sha(px[3::4])] for i,(_,_,px,_,xy) in rasters.items()}
    audio={}
    for i in [11]:
        d=g(14,i);assert d[2]==38;hz=11025;count,seek=struct.unpack_from('<Ih',d,3)
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
        assert (count+seek)*2<=len(pcm) and seek>=0
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((1,2,hz,0,'NONE','not compressed'));a.writeframes(pcm[seek*2:(seek+count)*2])
        audio[i]=dict(path=p.name,count=count,hz=hz,seek=seek,sha256=sha(p.read_bytes()))
    doc=(json.dumps(dict(schema='yamamoto-assist/v1',source=PIN,sourceMember='assets/fighter/fz/yamamoto.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,hit=hit,sourceProof=proof,
      children=children,childBlend={"50":"add"},sourceFrames=76,remove=70,skippedCue=dict(frame=50,id=57,inPoint44=50049,sourceSamples=12512,rate=11025),cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
