#!/usr/bin/env python3
"""Original Rangiku assist: detached stationary ash attacker and alpha-authored cues and real source PCM."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='a05d8fb27ba12cbe962a6da57c215ec64a054f0dbb631bc97f365ab2927fbd06'
def export(assets,jar,out):
    src=assets/'fighter/fz/rangiku.swf';raw=src.read_bytes()
    assert len(raw)==94261 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='rangiku']")
    assert ent.get('comic_type')=='0' and ent.find('file').attrib=={'url':'assets/fighter/fz/rangiku.swf'}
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
    assert f==111 and cues=={37:[15],45:[31]}
    states=J['tracked_frames'](root,set(range(1,111)));assert states[1]==(None,{})
    assert W['rect'](g(32,28),2)[0]==(0,1319,0,810)
    assert W['frame_states'](W['tags'](g(39,29),4),1)[0][1]=={1:(28,W['IDENTITY'],None)}
    rows={};leaves=set();spawnFrames=[]
    for f in range(1,110):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            assert c==J['COLOR_IDENTITY']
            if name:
                assert sym==30 and name=='atmmc' and m==(65536,0,0,65536,2044,-480)
                spawnFrames.append(f)
            else:
                leaves.add(sym);paint.append([sym,m])
        rows[f]=paint
    assert spawnFrames==list(range(45,49))
    child=g(39,30);assert W['u16'](child,2)==40
    tags=list(W['tags'](child,4));assert [b for k,b in tags if k==43]==[b'stop\0']
    poses=[];hits=[]
    states=J['tracked_frames'](tags,set(range(1,41)))
    for f,(_,slots) in states.items():
        if f==40:
            assert not slots;poses.append(None);continue
        sym,mat,name,col=slots[1];assert name is None and col[0][:3]==(256,256,256) and not any(col[1]) and mat==(65536,0,0,65536,-7,0)
        poses.append([sym,mat,col[0][3]]);leaves.add(sym)
        if len(slots)==2:
            assert slots[2]==(29,(78444,0,0,105240,-789,-650),'atm1',J['COLOR_IDENTITY']);hits.append(f)
    assert len(poses)==40 and hits==list(range(5,36)) and leaves==set(shapes)
    assert [poses[i-1][2] for i in [1,3,5,36,38,39]]==[0,128,256,179,102,102]
    attacker=dict(symbol=30,sourceFrames=40,remove=39,spawnFrame=45,placed=[2044/20,-480/20],targetOffset=[0,-25],applyG=False,
                  box=[-789/20,-650/20,1319*78444/65536/20,810*105240/65536/20],hits=hits,poses=poses)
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
    for i,expect in [(15,12964),(31,31505)]:
        d=g(14,i);assert d[2]==58;hz=22050;count=struct.unpack_from('<I',d,3)[0];assert count==expect and len(d)==7+count*2
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((1,2,hz,0,'NONE','not compressed'));a.writeframes(d[7:])
        audio[i]=dict(path=p.name,count=count,hz=hz,sourceFormat="PCM little-endian",sha256=sha(p.read_bytes()))
    doc=(json.dumps(dict(schema='rangiku-assist/v1',source=PIN,sourceMember='assets/fighter/fz/rangiku.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,attacker=attacker,sourceProof=proof,
      sourceFrames=110,remove=109,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
