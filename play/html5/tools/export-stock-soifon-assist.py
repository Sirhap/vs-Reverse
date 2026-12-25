#!/usr/bin/env python3
"""Original Soifon assist: original color-transformed rocket and independent impact child and real source PCM."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='cae0dae3004e863dbcf621db3fa349c78a0a74a4d2bd6f71b582caae375112a4'
def export(assets,jar,out):
    src=assets/'fighter/fz/soifon.swf';raw=src.read_bytes()
    assert len(raw)==308167 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='soifon']")
    assert ent.get('comic_type')=='0' and ent.find('file').attrib=={'url':'assets/fighter/fz/soifon.swf'}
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
    assert f==86 and cues=={23:[9],47:[34]}
    states=J['tracked_frames'](root,set(range(1,86)));assert states[1]==(None,{})
    assert W['rect'](g(32,45),2)[0]==(0,1319,0,810)
    assert W['frame_states'](W['tags'](g(39,46),4),1)[0][1]=={1:(45,W['IDENTITY'],None)}
    rows={};leaves=set();spawnFrames=[];colors={};AMBER=((256,256,256,205),(255,0,-255,0))
    for f in range(1,77):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            assert c in (J['COLOR_IDENTITY'],AMBER)
            if name:
                assert sym==73 and name=='atm1' and m==(65536,0,0,65536,961,-499)
                spawnFrames.append(f)
            else:
                leaves.add(sym);colors[sym]=c;paint.append([sym,m])
        rows[f]=paint
    assert spawnFrames==list(range(49,52))
    child=g(39,73);assert W['u16'](child,2)==12
    tags=list(W['tags'](child,4));assert [b for k,b in tags if k==43]==[b'loop\0',b'hit\0']
    assert [b.hex() for k,b in tags if k==70]==['0e0203002c001b50eed6806900401002cc08','1602010047001d3d1d2a60040005']
    assert [b for k,b in tags if k==15]==[bytes.fromhex('480000')]
    converted=[(26,bytes([b[0]])+b[2:-1]) if k==70 else (k,b) for k,b in tags]
    states=J['tracked_frames'](converted,set(range(1,13)))
    pos39=(-979,-161);pos44=(-2802,-595);pos71=(-6237,-5805)
    for f,(_,slots) in states.items():
        if f<=4:
            assert slots[1]==(39,(*W['IDENTITY'][:4],*pos39),None,J['COLOR_IDENTITY'])
            assert slots[3]==(44,(*W['IDENTITY'][:4],*pos44),None,((256,256,256,179),(0,0,0,0)))
            assert slots[5]==(46,(166856,0,0,70044,-2455,-461),'main',J['COLOR_IDENTITY'])
        else:assert slots=={1:(71,(*W['IDENTITY'][:4],*pos71),None,J['COLOR_IDENTITY'])}
    children={}
    for i,n in [(39,4),(44,4),(71,60)]:
        child=g(39,i);assert W['u16'](child,2)==n
        poses=[]
        for _,slots in J['tracked_frames'](W['tags'](child,4),set(range(1,n+1))).values():
            if not slots:poses.append(None);continue
            sym,mat,name,col=slots[1];assert mat==W['IDENTITY'] and name is None and col==J['COLOR_IDENTITY']
            poses.append(sym);leaves.add(sym)
        children[i]=poses
    assert children[39]==[36,36,38,38] and children[44]==[41,41,43,43] and children[71]==[i for i in range(48,71,2) for _ in range(2)]+[None]*36
    assert leaves==set(shapes)
    bullet=dict(symbol=73,sourceFrames=12,remove=11,spawnFrame=49,dx=961/20,dy=-499/20,box=[-2455/20,-461/20,1319*166856/65536/20,810*70044/65536/20],
                start=0,add=2,rawAdd=4,max=50,hits=1,hp=300,hold=150,loop=4,hit=5,hitCue=72,children=children,
                placements={39:[*pos39,256,'normal'],44:[*pos44,179,'add'],71:[*pos71,256,'lighten']})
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
            proof[i]=dict(shapeType=shapes[i],shapeSha256=sha(shape),bitmaps={b:sha(g(next(k for k,d in root if k in (35,36) and W['u16'](d)==b),b)) for b in bitmapIds},rasterSha256=sha(im.tobytes()),alphaSha256=sha(im.tobytes()[3::4]))
            px=im.tobytes()
            rasters[i]=(*im.size,px,None,(l,t))
    for i,c in colors.items():
        if c==J['COLOR_IDENTITY']:continue
        xw,xh,px,_,xy=rasters[i];rgba=bytearray(px)
        for off in range(0,len(rgba),4):
            if rgba[off+3]:
                for ch in range(4):rgba[off+ch]=max(0,min(255,rgba[off+ch]*c[0][ch]//256+c[1][ch]))
        rasters[i]=(xw,xh,bytes(rgba),None,xy)
    png,w,h,rects=W['build_atlas'](rasters);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,sha(px),sha(px[3::4])] for i,(_,_,px,_,xy) in rasters.items()}
    audio={}
    for i in [9,34,72]:
        d=g(14,i);assert d[2] in (38,42);hz=(5512,11025,22050,44100)[(d[2]>>2)&3];count,seek=struct.unpack_from('<Ih',d,3)
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
        assert (count+seek)*2<=len(pcm) and seek>=0
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((1,2,hz,0,'NONE','not compressed'));a.writeframes(pcm[seek*2:(seek+count)*2])
        audio[i]=dict(path=p.name,count=count,hz=hz,seek=seek,sha256=sha(p.read_bytes()))
    doc=(json.dumps(dict(schema='soifon-assist/v1',source=PIN,sourceMember='assets/fighter/fz/soifon.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,bullet=bullet,sourceProof=proof,
      sourceFrames=85,remove=76,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
