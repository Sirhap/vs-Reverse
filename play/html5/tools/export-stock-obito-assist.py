#!/usr/bin/env python3
"""Extract original Obito assist root, nested cloak movie and fire marker."""
import argparse,io,json,math,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='13881d6ea244b376d8f13ec3d4df071584cc6a6a5ed88419ba4eb4459749beb7'
def export(assets,jar,out):
    src=assets/'fighter/fz/obito.swf';raw=src.read_bytes()
    assert len(raw)==34027 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='obito']")
    assert ent.get('comic_type')=='1' and ent.find('file').attrib=={'url':'assets/fighter/fz/obito.swf'}
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA')
        file=p.name.replace('_','-');(out/file).write_bytes(b);faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i)
    f=1;cues={}
    for k,b in root:
        if k==1:f+=1
        if k in (15,89):
            i=W['u16'](b);assert k==15
            if i==13:assert b.hex()=='0d000a0c63000001000000005d346d32'
            else:assert b[2:]==b'\0'
            cues[f]=i
    assert f==77 and cues=={21:10,29:13,44:24}
    states=J['tracked_frames'](root,set(range(1,77)))
    assert states[1]==(None,{}) and states[36]==(None,{}) and states[76]==(None,{})
    assert W['rect'](g(32,29),2)[0]==(0,1319,0,810)
    assert W['frame_states'](W['tags'](g(39,30),4),1)[0][1]=={1:(29,W['IDENTITY'],None)}
    child=g(39,9);assert W['u16'](child,2)==12;children=[]
    for _,slots in J['tracked_frames'](W['tags'](child,4),set(range(1,13))).values():
        assert len(slots)==1
        sym,mat,name,col=slots[1];assert name is None and col==J['COLOR_IDENTITY'];children.append([sym,mat])
    assert [x[0] for x in children]==[2]*3+[4]*3+[6]*3+[8]*3
    rows={};hit={};leaves={x[0] for x in children}
    for f in range(1,76):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            assert c==J['COLOR_IDENTITY']
            if name:
                assert sym==30 and name=='atm1' and m[1:3]==(0,0)
                hit[f]=[m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
            else:
                if sym!=9:leaves.add(sym)
                else:assert depth==1 and 4<=f<31
                paint.append([sym,m])
        rows[f]=paint
    assert list(hit)==[47,48,49] and len(leaves)==19
    rasters={}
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
        audio[i]=dict(path=p.name,count=count,hz=hz,seek=seek,sha256=sha(p.read_bytes()),**({'levels':[13405,12909],'outPoint44':25356} if i==13 else {}))
    doc=(json.dumps(dict(schema='obito-assist/v1',source=PIN,sourceMember='assets/fighter/fz/obito.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,hit=hit,
      child=children,sourceFrames=76,remove=75,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
