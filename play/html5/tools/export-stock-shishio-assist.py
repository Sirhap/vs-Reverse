#!/usr/bin/env python3
"""Original Shishio assist, conditional target-check and independent strike/shadow."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='ff4796e6cc415af261962db3b959209eceb9dd930546b9e65ed0262439cb6466'
SHADOW=(0,0,200)
def export(assets,jar,out):
    src=assets/'fighter/fz/shishio.swf';raw=src.read_bytes()
    assert len(raw)==171438 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='shishio']")
    assert ent.get('comic_type')=='0' and ent.find('file').attrib=={'url':'assets/fighter/fz/shishio.swf'}
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA');file=p.name.replace('_','-');(out/file).write_bytes(b)
        faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i)
    f=1;cues={};tags=[];blend=[]
    for k,b in root:
        if k==1:f+=1
        if k in (15,89):
            i=W['u16'](b);assert k==15 and b[2:]==b'\0';cues.setdefault(f,[]).append(i)
        if k==70:
            flag=b[0];n=4+(2 if flag&2 else 0)
            assert b[1]==2 and flag==22
            if flag&4:_,n=W['matrix'](b,n)
            if flag&8:_,n=J['color_transform'](b,n)
            if flag&16:n+=2
            assert b[n:]==bytes([4]);blend.append((f,W['u16'](b,2)))
            k,b=26,bytes([flag])+b[2:n]
        tags.append((k,b))
    assert f==118 and cues=={37:[15],81:[22]} and blend==[(83,2)]
    states=J['tracked_frames'](tags,set(range(1,118)))
    assert states[1]==(None,{}) and states[65][0]=='攻击2'
    assert W['rect'](g(32,11),2)[0]==(0,1319,0,810)
    assert W['frame_states'](W['tags'](g(39,12),4),1)[0][1]=={1:(11,W['IDENTITY'],None)}
    child=g(39,53);assert W['u16'](child,2)==50;children=[]
    for f,(label,slots) in J['tracked_frames'](W['tags'](child,4),set(range(1,51))).items():
        if f>=29:assert not slots;children.append(None);continue
        sym,mat,name,col=slots[1];assert len(slots)==1 and mat==W['IDENTITY'] and name is None and col==J['COLOR_IDENTITY'];children.append(sym)
    assert children==[i for i in range(26,53,2) for _ in range(2)]+[None]*22
    rows={};hit={};check={};leaves={x for x in children if x}
    for f in range(1,117):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            assert c==J['COLOR_IDENTITY']
            if name:
                assert sym==12 and name in ('atm1','atm2','atm3','ckmc') and m[1:3]==(0,0)
                values=[m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
                if name=='ckmc':check[f]=values
                else:hit[f]=[name,*values]
            else:
                blendMode="normal"
                if sym==53:
                    assert depth==2 and 83<=f<=112 and m==(63903,-14318,14318,63903,-2329,-6474)
                    sym=children[f-83];blendMode="screen"
                    if sym is None:continue
                leaves.add(sym);paint.append([sym,m,blendMode])
        rows[f]=paint
    assert list(hit)==[67,68,81,82,86,87,88] and list(check)==list(range(35,55)) and len(leaves)==33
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
            bitmapIds=sorted(set(int(v) for v in re.findall(r'ffdec:fill-bitmapId="(\d+)"',svg.read_text()) if int(v)!=65535));
            bitmapTags={W["u16"](b):b for k,b in root if k in (35,36)}
            proof[i]=dict(shapeSha256=sha(shape),bitmaps={b:sha(bitmapTags[b]) for b in bitmapIds},rasterSha256=sha(im.tobytes()),alphaSha256=sha(im.tobytes()[3::4]))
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
    for i in [15,22]:
        d=g(14,i);assert d[2]==47;hz=44100;count,seek=struct.unpack_from('<Ih',d,3)
        assert (count,seek)=={15:(40320,0),22:(62208,0)}[i]
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
        assert len(pcm)==count*4
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((2,2,hz,0,'NONE','not compressed'));a.writeframes(pcm)
        audio[i]=dict(path=p.name,count=count,channels=2,hz=hz,seek=seek,sha256=sha(p.read_bytes()))
    doc=(json.dumps(dict(schema='shishio-assist/v1',source=PIN,sourceMember='assets/fighter/fz/shishio.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,hit=hit,check=check,child=children,
      sourceProof=proof,sourceFrames=117,missRemove=60,remove=116,branch=65,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png)),
      shadow=dict(path='shadow.png',width=w,height=h,sha256=sha(pngShadow),offset=SHADOW,cells={i:[sha(px),sha(px[3::4])] for i,(_,_,px,_,_) in shadowRasters.items()})),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
