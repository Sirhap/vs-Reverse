#!/usr/bin/env python3
"""Original Yachiru assist, conditional target-check and independent strike/shadow."""
import argparse,io,json,math,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='01c694ea438077d72c8860c4d29e209f18f9456990fdc2fa5827d511d618145e'
SHADOW=(200,-50,100)
def export(assets,jar,out):
    src=assets/'fighter/fz/yachiru.swf';raw=src.read_bytes()
    assert len(raw)==9493 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='yachiru']")
    assert ent.get('comic_type')=='0' and ent.find('file').attrib=={'url':'assets/fighter/fz/yachiru.swf'}
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA');file=p.name.replace('_','-');(out/file).write_bytes(b)
        faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i)
    f=1;cues={}
    for k,b in root:
        if k==1:f+=1
        if k in (15,89):i=W['u16'](b);assert k==15 and b[2:]==b'\0';cues[f]=i
    assert f==99 and cues=={65:26}
    states=J['tracked_frames'](root,set(range(1,99)))
    assert states[1]==(None,{}) and states[62][0]=='攻击2'
    assert W['rect'](g(32,20),2)[0]==(0,1319,0,810)
    assert W['frame_states'](W['tags'](g(39,21),4),1)[0][1]=={1:(20,W['IDENTITY'],None)}
    child=g(39,19);assert W['u16'](child,2)==16;children=[]
    for _,slots in J['tracked_frames'](W['tags'](child,4),set(range(1,17))).values():
        assert len(slots)==1
        sym,mat,name,col=slots[1];assert name is None and col==J['COLOR_IDENTITY'];children.append([sym,mat])
    assert [x[0] for x in children]==[i for i in range(4,19,2) for _ in range(2)]
    rows={};hit={};check={};leaves={x[0] for x in children}
    for f in range(1,98):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            assert c==J['COLOR_IDENTITY']
            if name:
                assert sym==21 and name in ('atm1','atmck') and m[1:3]==(0,0)
                (check if name=='atmck' else hit)[f]=[m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
            else:
                if sym!=19:leaves.add(sym)
                else:assert depth==1 and 36<=f<52
                paint.append([sym,m])
        rows[f]=paint
    assert list(hit)==[67,68,69] and list(check)==list(range(37,52)) and len(leaves)==14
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
    def tint(px):
        out=bytearray(px)
        for i in range(0,len(out),4):
            if out[i+3]:
                for j in range(3):out[i+j]=min(255,max(0,out[i+j]+SHADOW[j]))
        return bytes(out)
    shadowRasters={i:(iw,ih,tint(px),bi,xy) for i,(iw,ih,px,bi,xy) in rasters.items()}
    pngShadow,sw,sh,srects=W['build_atlas'](shadowRasters);assert (sw,sh,srects)==(w,h,rects);(out/'shadow.png').write_bytes(pngShadow)
    audio={}
    for i in [26]:
        d=g(14,i);assert d[2]==38;hz=11025;count,seek=struct.unpack_from('<Ih',d,3)
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
        assert (count+seek)*2<=len(pcm) and seek>=0
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((1,2,hz,0,'NONE','not compressed'));a.writeframes(pcm[seek*2:(seek+count)*2])
        audio[i]=dict(path=p.name,count=count,hz=hz,seek=seek,sha256=sha(p.read_bytes()))
    doc=(json.dumps(dict(schema='yachiru-assist/v1',source=PIN,sourceMember='assets/fighter/fz/yachiru.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,hit=hit,check=check,child=children,
      sourceFrames=98,missRemove=58,remove=97,branch=62,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png)),
      shadow=dict(path='shadow.png',width=w,height=h,sha256=sha(pngShadow),offset=SHADOW,cells={i:[sha(px),sha(px[3::4])] for i,(_,_,px,_,_) in shadowRasters.items()})),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
