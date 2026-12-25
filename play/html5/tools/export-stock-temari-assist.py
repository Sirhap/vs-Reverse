#!/usr/bin/env python3
"""Original Temari assist: detached wind projectile and two simultaneous original cues and real source PCM."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='846c9f3441c5f4902b1fd90f0fa7ff5abe95a8bd6d5f9add58a5aa6d188dba59'
def export(assets,jar,out):
    src=assets/'fighter/fz/temari.swf';raw=src.read_bytes()
    assert len(raw)==34813 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='temari']")
    assert ent.get('comic_type')=='1' and ent.find('file').attrib=={'url':'assets/fighter/fz/temari.swf'}
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA');file=p.name.replace('_','-');(out/file).write_bytes(b)
        faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i);shapes={W['u16'](b):k for k,b in root if k in (2,22)}
    f=1;cues={}
    for k,b in root:
        if k==1:f+=1
        if k in (15,89):
            i=W['u16'](b);assert k==15 and b[2:]==b'\0';cues.setdefault(f,[]).append(i)
    assert f==81 and cues=={38:[84,85]}
    states=J['tracked_frames'](root,set(range(1,81)));assert states[1]==(None,{})
    assert W['rect'](g(32,17),2)[0]==(0,1319,0,810)
    assert W['frame_states'](W['tags'](g(39,18),4),1)[0][1]=={1:(17,W['IDENTITY'],None)}
    rows={};leaves=set();spawnFrames=[]
    for f in range(1,80):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            assert c==J['COLOR_IDENTITY']
            if name:
                assert sym==83 and name=='atm1' and m==(65536,0,0,65536,-1113,-4138)
                spawnFrames.append(f)
            else:
                leaves.add(sym);paint.append([sym,m])
        rows[f]=paint
    assert spawnFrames==list(range(38,43))
    child=g(39,83);assert W['u16'](child,2)==66
    tags=list(W['tags'](child,4));assert not any(k==43 for k,b in tags)
    poses=[]
    for f,(_,slots) in J['tracked_frames'](tags,set(range(1,67))).items():
        assert len(slots)==2
        sym,mat,name,col=slots[1];assert name is None and col==J['COLOR_IDENTITY'] and mat==W['IDENTITY']
        marker,mat,name,col=slots[2];assert (marker,name,mat,col)==(18,'main',(29789,0,0,340624,701,-64),J['COLOR_IDENTITY'])
        poses.append(sym);leaves.add(sym)
    assert len(poses)==66 and leaves==set(shapes)
    bullet=dict(symbol=83,sourceFrames=66,remove=65,spawnFrame=38,dx=-1113/20,dy=-4138/20,box=[701/20,-64/20,1319*29789/65536/20,810*340624/65536/20],poses=poses,start=20,hit=1,hits=-1)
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
    png,w,h,rects=W['build_atlas'](rasters);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,sha(px),sha(px[3::4])] for i,(_,_,px,_,xy) in rasters.items()}
    audio={}
    for i in [84,85]:
        d=g(14,i);assert d[2] in (38,42);hz=(5512,11025,22050,44100)[(d[2]>>2)&3];count,seek=struct.unpack_from('<Ih',d,3)
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
        assert (count+seek)*2<=len(pcm) and seek>=0
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((1,2,hz,0,'NONE','not compressed'));a.writeframes(pcm[seek*2:(seek+count)*2])
        audio[i]=dict(path=p.name,count=count,hz=hz,seek=seek,sha256=sha(p.read_bytes()))
    doc=(json.dumps(dict(schema='temari-assist/v1',source=PIN,sourceMember='assets/fighter/fz/temari.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,bullet=bullet,sourceProof=proof,
      sourceFrames=80,remove=79,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
