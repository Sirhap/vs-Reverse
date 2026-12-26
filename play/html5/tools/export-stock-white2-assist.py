#!/usr/bin/env python3
"""Original White Ichigo second-stage assist: nested body clock, multiply strike, source-only cues."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='8070ae929eba4f1376a3b8b6ad7b6ef23fe212f0c2f1d5004b3fbdc671d9a2fe'
def export(assets,jar,out):
    src=assets/'fighter/fz/ichigo_white2.swf';raw=src.read_bytes()
    assert len(raw)==78644 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='ichigo_white2']")
    assert ent.get('comic_type')=='0' and ent.find('file').attrib=={'url':'assets/fighter/fz/ichigo_white2.swf'}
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
            assert b[n:]==bytes([3]);blend.append((f,W['u16'](b,2)))
            k,b=26,bytes([flag])+b[2:n]
        tags.append((k,b))
    assert f==98 and cues=={35:[14],62:[14],77:[44],79:[45]} and blend==[(76,2)]
    states=J['tracked_frames'](tags,set(range(1,98)))
    assert states[1]==(None,{}) and states[69][0]=='act1'
    assert W['rect'](g(32,19),2)[0]==(0,1319,0,810)
    ident=W['IDENTITY'];c0=J['COLOR_IDENTITY']
    def child(i):
        b=g(39,i);n=W['u16'](b,2);seq=[]
        for label,slots in J['tracked_frames'](W['tags'](b,4),set(range(1,n+1))).values():
            if not slots:seq.append(None);continue
            sym,m,name,c=slots[1];assert len(slots)==1 and m==ident and name is None and c==c0;seq.append(sym)
        return seq
    idle=child(7);slash=child(41);assert idle==[2]*4+[4]*4+[6]*4 and slash==[34,34,36,36,38,38,40,40]+[None]*7
    assert child(20)==[19] and child(26)==[25]
    rows={};hit={};leaves=set()
    for f in range(1,98):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            if sym==26:assert 59<=f<=61 and c==((256,256,256,0),(0,0,0,0));continue
            assert c==c0
            if name:
                assert sym==20 and name in ('atm1','atm2','atm3')
                pts=[((m[0]*x+m[2]*y)/65536/20+m[4]/20,(m[1]*x+m[3]*y)/65536/20+m[5]/20) for x in (0,1319) for y in (0,810)]
                left,right=min(x for x,y in pts),max(x for x,y in pts);top,bottom=min(y for x,y in pts),max(y for x,y in pts)
                hit[f]=[name,left,top,right-left,bottom-top];continue
            blendMode='normal'
            if sym==7:
                first=2 if f<30 else 50;assert (2<=f<=29 or 50<=f<=58) and depth==1;sym=idle[(f-first)%12]
            if sym==41:
                assert depth==2 and 76<=f<=86;sym=slash[min(8,f-76)];blendMode='multiply'
                if sym is None:continue
            leaves.add(sym);paint.append([sym,m,blendMode])
        rows[f]=paint
    assert list(hit)==[40,41,61,62,63,79,80,81,82]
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
    audio={}
    for i,hz,fmt,count,end in [(14,22050,42,10944,'3f090e03000011'),(44,11025,38,8640,'3f096f0b000088'),(45,22050,42,24768,'3f09cb0200005f')]:
        d=g(14,i);assert d[2]==fmt and struct.unpack_from('<Ih',d,3)==(count,0)
        data=d[9:];pos=0;frames=0
        while pos<len(data)-7:
            header=int.from_bytes(data[pos:pos+4],'big')
            assert header>>21==2047 and (header>>17)&3==1 and (header>>6)&3==3 and (header>>19)&3 in (0,2)
            kb=(0,8,16,24,32,40,48,56,64,80,96,112,128,144,160,0)[(header>>12)&15]
            rate=(44100,48000,32000)[(header>>10)&3]//(4 if (header>>19)&3==0 else 2)
            assert kb and rate==hz;pos+=72000*kb//hz+((header>>9)&1);frames+=1
        assert frames*576==count and data[pos:]==bytes.fromhex(end)
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=data[:pos],capture_output=True,check=True).stdout
        assert len(pcm)==count*2
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((1,2,hz,0,'NONE','not compressed'));a.writeframes(pcm)
        audio[i]=dict(path=p.name,count=count,hz=hz,channels=1,sha256=sha(p.read_bytes()))
    doc=(json.dumps(dict(schema='white2-assist/v1',source=PIN,sourceMember='assets/fighter/fz/ichigo_white2.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,hit=hit,cues=cues,
      sourceProof=proof,sourceFrames=97,branch=69,missFinish=55,endAct=93,remove=96,idle=idle,slash=slash,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
