#!/usr/bin/env python3
"""Original Grimmjow assist: multi-hit sequence, white color transform and real source PCM."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='f76958dbc23b018f53f527ba0ced391a441d59fdb2dc32d115a7505e2f458dea'
def export(assets,jar,out):
    src=assets/'fighter/fz/grimmjow.swf';raw=src.read_bytes()
    assert len(raw)==28579 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='grimmjow']")
    assert ent.get('comic_type')=='0' and ent.find('file').attrib=={'url':'assets/fighter/fz/grimmjow.swf'}
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA');file=p.name.replace('_','-');(out/file).write_bytes(b)
        faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i);shapes={W['u16'](b):k for k,b in root if k in (2,22)}
    f=1;cues={};env=None
    for k,b in root:
        if k==1:f+=1
        if k in (15,89):
            i=W['u16'](b);assert k==15
            if i==5:
                assert b[2:4]==bytes([8,2]);env=struct.unpack_from('<IHHIHH',b,4);assert env==(0,16532,15646,33366,0,0)
            elif i==14:assert b[2]==2 and struct.unpack_from('<I',b,3)[0]==5286
            else:assert b[2:]==b'\0'
            cues[f]=i
    assert f==119 and cues=={37:5,45:14,50:14,55:21,96:32}
    states=J['tracked_frames'](root,set(range(1,119)))
    assert states[1]==(None,{})
    assert W['rect'](g(32,12),2)[0]==(0,1319,0,810)
    assert W['frame_states'](W['tags'](g(39,13),4),1)[0][1]=={1:(12,W['IDENTITY'],None)}
    WHITE=((0,0,0,256),(255,255,255,0))
    rows={};hit={};leaves=set();white=set()
    for f in range(1,118):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            assert c in (J['COLOR_IDENTITY'],WHITE)
            if name:
                assert sym==13 and name in ('atm1','atm2','atm3') and m[1:3]==(0,0) and c==J['COLOR_IDENTITY']
                hit[f]=[name,m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
            else:
                leaves.add(sym);paint.append([sym,m]);white.update([sym] if c==WHITE else [])
        rows[f]=paint
    assert list(hit)==[45,46,50,51,52,*range(55,92),96,97,98] and leaves==set(shapes) and white=={31,34,36,38}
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
            if i in white:
                # Flash display ColorTransform RGB multipliers 0/add255;
                # preserve original alpha, no reconstructed silhouette.
                rgba=bytearray(px)
                for n in range(0,len(rgba),4):
                    if rgba[n+3]:rgba[n:n+3]=bytes([255,255,255])
                px=bytes(rgba)
            rasters[i]=(*im.size,px,None,(l,t))
    png,w,h,rects=W['build_atlas'](rasters);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,sha(px),sha(px[3::4])] for i,(_,_,px,_,xy) in rasters.items()}
    audio={}
    for i in [5,14,21,32]:
        d=g(14,i);assert d[2] in (38,46);hz=(5512,11025,22050,44100)[(d[2]>>2)&3];count,seek=struct.unpack_from('<Ih',d,3)
        payload=d[9:]
        if i==5:
            assert len(payload)==1775 and payload[1768:].hex()=='ff030c0000002b'
            assert all(payload[n:n+4]==bytes.fromhex('ffe320c0') for n in range(0,1768,104));payload=payload[:1768]
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=payload,capture_output=True,check=True).stdout
        assert (count+seek)*2<=len(pcm) and seek>=0
        if i==14:count=5286 # same source StartSound outPoint on F45 and F50
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((1,2,hz,0,'NONE','not compressed'));a.writeframes(pcm[seek*2:(seek+count)*2])
        audio[i]=dict(path=p.name,count=count,hz=hz,seek=seek,sha256=sha(p.read_bytes()),**({'envelope':[list(env[:3]),list(env[3:])]} if i==5 else {}))
    doc=(json.dumps(dict(schema='grimmjow-assist/v1',source=PIN,sourceMember='assets/fighter/fz/grimmjow.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,hit=hit,sourceProof=proof,
      sourceFrames=118,remove=117,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
