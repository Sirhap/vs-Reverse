#!/usr/bin/env python3
"""Export original Orihime assist actor, translucent heal field and owner marker."""
import argparse,io,json,math,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='9ff4c143a10b2e6c06fc5fd36398beea58ac7725ff45b98517a76564787edd20'
def export(assets,jar,out):
    src=assets/'fighter/fz/orihime.swf';raw=src.read_bytes()
    assert len(raw)==22123 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='orihime']")
    assert ent.get('comic_type')=='0' and ent.find('file').attrib=={'url':'assets/fighter/fz/orihime.swf'}
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA')
        file=p.name.replace('_','-');(out/file).write_bytes(b);faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i)
    f=1;cues={}
    for k,b in root:
        if k==1:f+=1
        if k in (15,89):
            i=W['u16'](b);assert k==15 and b[2:]==b'\0';cues[f]=i
    assert f==79 and cues=={28:17,31:20}
    states=J['tracked_frames'](root,set(range(1,79)))
    assert states[1]==(None,{}) and states[78]==(None,{})
    assert W['rect'](g(32,35),2)[0]==(0,1319,0,810)
    assert W['frame_states'](W['tags'](g(39,36),4),1)[0][1]=={1:(35,W['IDENTITY'],None)}
    rows={};heal={};leaves=set()
    for f in range(1,78):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            assert c[1]==(0,0,0,0) and c[0][:3]==(256,256,256)
            if name:
                assert sym==36 and name=='main' and m[1:3]==(0,0) and c[0][3]==256
                heal[f]=[m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
            else:
                leaves.add(sym);paint.append([sym,m,c[0][3]])
        rows[f]=paint
    assert list(heal)==list(range(48,70)) and len(leaves)==20
    # #37 is a differently clipped fill of the same source bitmap #33 as
    # #34; retain one original bitmap, both exact matrix and shape bounds.
    b=g(2,37);r,p=W['rect'](b,2);assert r==(-313,313,-626,627) and b[p:p+2]==b'\x02\x41'
    ph,p=W['matrix'](b,p+4);assert ph==(1310720,0,0,1310720,0,0)
    assert W['u16'](b,p+1)==33
    mat,p=W['matrix'](b,p+3);assert mat==(1282560,0,0,1282560,-313,-626)
    rasters={};leaves.remove(37)
    with TemporaryDirectory() as tmp:
        d=Path(tmp);ids=','.join(map(str,sorted(leaves)))
        for fmt in ['png','svg']:T['ffdec'](jar,src,d/fmt,None,ids,'shape',fmt)
        for i in sorted(leaves):
            l,r,t,bottom=W['rect'](g(2,i),2)[0]
            assert T['translated_origin'](next((d/'svg').rglob(f'{i}.svg')))==(-l/20,-t/20)
            im=Image.open(next((d/'png').rglob(f'{i}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bottom-t)/20))
            # SWF #34… source bitmap #33; other painter shapes are previous symbol.
            bitmap=g(36,i-1);assert bitmap[2] in (3,5)
            w,h=struct.unpack_from('<HH',bitmap,3)
            if bitmap[2]==5:
                argb=W['_idle']['inflate'](bitmap[7:],w*h*4);alpha=argb[::4]
            else:
                n=bitmap[7]+1;raw=zlib.decompress(bitmap[8:]);palette=raw[:n*4];idx=raw[n*4:];stride=(w+3)&~3
                assert len(idx)==stride*h
                alpha=bytes(palette[idx[y*stride+x]*4+3] for y in range(h) for x in range(w))
            assert (w,h)==im.size and im.tobytes()[3::4]==alpha,(i,w,h,im.size)
            rasters[i]=(*im.size,im.tobytes(),i-1,(l,t))
    png,w,h,rects=W['build_atlas'](rasters);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,sha(px),sha(px[3::4])] for i,(_,_,px,_,xy) in rasters.items()}
    audio={}
    for i in sorted(set(cues.values())):
        d=g(14,i);assert d[2] in (38,42)
        hz=(5512,11025,22050,44100)[(d[2]>>2)&3];count,seek=struct.unpack_from('<Ih',d,3)
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
        assert (count+seek)*2<=len(pcm) and seek>=0
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((1,2,hz,0,'NONE','not compressed'));a.writeframes(pcm[seek*2:(seek+count)*2])
        audio[i]=dict(path=p.name,count=count,hz=hz,seek=seek,sha256=sha(p.read_bytes()))
    doc=(json.dumps(dict(schema='orihime-assist/v1',source=PIN,sourceMember='assets/fighter/fz/orihime.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,heal=heal,
      scaledAlias=dict(symbol=37,source=34,fill=[*mat],bounds=[-313,313,-626,627]),sourceFrames=78,remove=77,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
