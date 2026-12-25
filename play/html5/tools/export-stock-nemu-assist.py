#!/usr/bin/env python3
"""Original Nemu assist, conditional target-check and independent strike/shadow."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='d7e901d782d574fef01b4a0181802e97395ce837122f521143965beb31b3db09'
SHADOW=(100,-50,100)
def export(assets,jar,out):
    src=assets/'fighter/fz/nemu.swf';raw=src.read_bytes()
    assert len(raw)==15872 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='nemu']")
    assert ent.get('comic_type')=='0' and ent.find('file').attrib=={'url':'assets/fighter/fz/nemu.swf'}
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA');file=p.name.replace('_','-');(out/file).write_bytes(b)
        faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i)
    f=1;cues={}
    for k,b in root:
        if k==1:f+=1
        if k in (15,89):
            i=W['u16'](b);assert k==15
            assert b[2:]==(bytes.fromhex('02a6140000') if i==17 else b'\0')
            cues.setdefault(f,[]).append(i)
    assert f==102 and cues=={33:[14],51:[17],57:[17],84:[36,37]}
    states=J['tracked_frames'](root,set(range(1,102)))
    assert states[1]==(None,{}) and states[50][0]=='攻击2' and states[75][0]=='attack2'
    assert W['rect'](g(32,12),2)[0]==(0,1319,0,810)
    assert W['frame_states'](W['tags'](g(39,13),4),1)[0][1]=={1:(12,W['IDENTITY'],None)}
    child=g(39,11);assert W['u16'](child,2)==8;children=[]
    for _,slots in J['tracked_frames'](W['tags'](child,4),set(range(1,9))).values():
        assert len(slots)==1
        sym,mat,name,col=slots[1];assert name is None and col==J['COLOR_IDENTITY'];children.append([sym,mat])
    assert [x[0] for x in children]==[i for i in range(4,11,2) for _ in range(2)]
    rows={};hit={};check={};leaves={x[0] for x in children}
    for f in range(1,101):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            assert c==J['COLOR_IDENTITY']
            if name:
                assert sym==13 and name in ('atm1','atm2','ckm') and m[1:3]==(0,0)
                values=[m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
                if name=='ckm':check[f]=values
                else:hit[f]=[name,*values]
            else:
                if sym!=11:leaves.add(sym)
                else:assert depth==1 and 31<=f<50
                paint.append([sym,m])
        rows[f]=paint
    assert list(hit)==[51,52,53,57,58,59,84,85,86] and list(check)==list(range(32,50)) and len(leaves)==17
    rasters={};proof={}
    with TemporaryDirectory() as tmp:
        d=Path(tmp);ids=','.join(map(str,sorted(leaves)))
        for fmt in ['png','svg']:T['ffdec'](jar,src,d/fmt,None,ids,'shape',fmt)
        for i in sorted(leaves):
            l,r,t,bottom=W['rect'](g(2,i),2)[0]
            assert T['translated_origin'](next((d/'svg').rglob(f'{i}.svg')))==(-l/20,-t/20)
            im=Image.open(next((d/'png').rglob(f'{i}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bottom-t)/20))
            shape=g(2,i);svg=next((d/'svg').rglob(f'{i}.svg'))
            bitmapIds=sorted(set(int(v) for v in re.findall(r'ffdec:fill-bitmapId="(\d+)"',svg.read_text()) if int(v)!=65535));assert bitmapIds
            proof[i]=dict(shapeSha256=sha(shape),bitmaps={b:sha(g(36,b)) for b in bitmapIds},rasterSha256=sha(im.tobytes()),alphaSha256=sha(im.tobytes()[3::4]))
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
    for i in [14,17,36,37]:
        d=g(14,i);assert d[2]==(46 if i==17 else 38);hz=44100 if i==17 else 11025;count,seek=struct.unpack_from('<Ih',d,3)
        assert (count,seek)=={14:(2205,1661),17:(8064,0),36:(2541,1661),37:(4130,1661)}[i]
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
        assert (count+seek)*2<=len(pcm)
        outPoint=5286 if i==17 else count
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((1,2,hz,0,'NONE','not compressed'));a.writeframes(pcm[seek*2:(seek+outPoint)*2])
        audio[i]=dict(path=p.name,count=outPoint,sourceCount=count,hz=hz,seek=seek,sha256=sha(p.read_bytes()),**({'outPoint44':5286} if i==17 else {}))
    doc=(json.dumps(dict(schema='nemu-assist/v1',source=PIN,sourceMember='assets/fighter/fz/nemu.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,hit=hit,check=check,child=children,
      sourceProof=proof,sourceFrames=101,missRemove=72,remove=100,branch=50,combo=75,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png)),
      shadow=dict(path='shadow.png',width=w,height=h,sha256=sha(pngShadow),offset=SHADOW,cells={i:[sha(px),sha(px[3::4])] for i,(_,_,px,_,_) in shadowRasters.items()})),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
