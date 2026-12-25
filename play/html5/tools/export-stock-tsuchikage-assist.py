#!/usr/bin/env python3
"""Original Tsuchikage assist: three distinct contacts, rotating original actor child and original sound envelopes."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='a5d8862da86c861a0118d4d3f31f72ccd947bec57280644cdcafc3468cd8f846'
def export(assets,jar,out):
    src=assets/'fighter/fz/tsuchikage.swf';raw=src.read_bytes()
    assert len(raw)==57111 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='tsuchikage']")
    assert ent.get('comic_type')=='1' and ent.find('file').attrib=={'url':'assets/fighter/fz/tsuchikage.swf'}
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA');file=p.name.replace('_','-');(out/file).write_bytes(b)
        faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i);shapes={W['u16'](b):k for k,b in root if k in (2,22)}
    f=1;cues={};env={}
    for k,b in root:
        if k==1:f+=1
        if k in (15,89):
            i=W['u16'](b);assert k==15
            if i==18:assert b[2:]==b'\0'
            else:
                assert b[2:4]==bytes([8,1]);pos,l,r=struct.unpack_from('<IHH',b,4);assert pos==0;env[i]=[l,r]
            cues.setdefault(f,[]).append(i)
    assert f==67 and cues=={32:[18,19],50:[42]} and env=={19:[20369,20665],42:[15941,16236]}
    states=J['tracked_frames'](root,set(range(1,67)))
    assert states[1]==(None,{}) and W['rect'](g(32,22),2)[0]==(0,1319,0,810)
    assert W['frame_states'](W['tags'](g(39,23),4),1)[0][1]=={1:(22,W['IDENTITY'],None)}
    child=g(39,9);assert W['u16'](child,2)==36
    children=[]
    for _,slots in J['tracked_frames'](W['tags'](child,4),set(range(1,37))).values():
        sym,m,name,c=slots[1];assert len(slots)==1 and m==W['IDENTITY'] and not name and c==J['COLOR_IDENTITY'];children.append(sym)
    assert children==([2]*3+[4]*3+[6]*3+[8]*3)*3
    rows={};hit={};leaves=set(children)
    for f in range(1,66):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            assert c==J['COLOR_IDENTITY']
            if name:
                assert sym==23 and name in ('atm1','atm2','atm3') and m[1:3]==(0,0)
                hit[f]=[name,m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
            else:
                if sym==9:sym=children[(f-(2 if f<16 else 48))%36]
                leaves.add(sym);paint.append([sym,m])
        rows[f]=paint
    assert list(hit)==list(range(33,37))+list(range(37,49))+[51,52,53] and leaves==set(shapes)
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
    for i in [18,19,42]:
        d=g(14,i);assert d[2]==38;hz=11025;count,seek=struct.unpack_from('<Ih',d,3)
        assert (count,seek)=={18:(5236,1661),19:(4130,1661),42:(9216,0)}[i]
        payload=d[9:]
        if i==42:
            assert len(payload)==1671 and payload[-7:]==bytes.fromhex('ff030c000000ca');payload=payload[:-7]
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=payload,capture_output=True,check=True).stdout
        assert (count+seek)*2<=len(pcm) and seek>=0
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((1,2,hz,0,'NONE','not compressed'));a.writeframes(pcm[seek*2:(seek+count)*2])
        audio[i]=dict(path=p.name,count=count,hz=hz,seek=seek,sha256=sha(p.read_bytes()),**({'envelope':env[i]} if i in env else {}))
    doc=(json.dumps(dict(schema='tsuchikage-assist/v1',source=PIN,sourceMember='assets/fighter/fz/tsuchikage.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,hit=hit,sourceProof=proof,
      sourceFrames=66,remove=65,childTimeline=children,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
