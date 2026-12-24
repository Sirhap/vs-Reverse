#!/usr/bin/env python3
"""Extract exact original Tsunate assist, additive heal movie and both markers."""
import argparse,io,json,math,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='5783253239a888ef5d685af4f1ac499afe22a7b90d3754bac0001bd83fc42d93'
def export(assets,jar,out):
    src=assets/'fighter/fz/tsunate.swf';raw=src.read_bytes()
    assert len(raw)==40227 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='tsunate']")
    assert ent.attrib=={'id':'tsunate','name':'纲手','comic_type':'1'} and ent.find('file').attrib=={'url':'assets/fighter/fz/tsunate.swf'}
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA')
        file=p.name.replace('_','-');(out/file).write_bytes(b);faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i)
    f=1;cues={};placed=[]
    for k,b in root:
        if k==1:f+=1
        if k in (15,89):
            i=W['u16'](b);assert k==15
            if i==39:assert b.hex()=='2700080100000000e433bd32'
            else:assert b[2:]==b'\0'
            cues[f]=i
        if k==70:
            # Actual PlaceObject3 depth2 has ratio5 and blend 8 (add).
            assert f==6 and b.hex()=='160202000d00c5e924f49233216470050008'
            k,b=26,bytes([b[0]])+b[2:-1]
        placed.append((k,b))
    assert f==80 and cues=={6:16,35:39,42:46,44:51}
    states=J['tracked_frames'](placed,set(range(1,80)))
    assert states[1]==(None,{}) and states[39]==(None,{})
    assert W['rect'](g(32,14),2)[0]==(0,1319,0,810)
    for symbol in [15,56]:
        assert W['frame_states'](W['tags'](g(39,symbol),4),1)[0][1]=={1:(14,W['IDENTITY'],None)}
    child=g(39,13);assert W['u16'](child,2)==3
    children=[]
    for _,slots in J['tracked_frames'](W['tags'](child,4),{1,2,3}).values():
        assert len(slots)==1
        sym,mat,name,col=slots[1];assert name is None and col==J['COLOR_IDENTITY'];children.append([sym,mat])
    assert [x[0] for x in children]==[8,10,12]
    rows={};heal={};hit={};leaves={x[0] for x in children}
    for f in range(1,79):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            assert c==J['COLOR_IDENTITY']
            if name:
                assert sym in (15,56) and name in ('main','atm1') and m[1:3]==(0,0)
                (heal if name=='main' else hit)[f]=[m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
            else:
                if sym!=13:leaves.add(sym)
                else:assert depth==2 and 6<=f<30
                paint.append([sym,m])
        rows[f]=paint
    assert list(heal)==list(range(6,30)) and list(hit)==[46,47,48] and len(leaves)==24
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
        d=g(14,i);assert d[2]==38
        count,seek=struct.unpack_from('<Ih',d,3)
        payload=d[9:]
        if i==39:
            # This SWF has fourteen complete MPEG2.5 Layer III frames
            # (576×14=8064 declared PCM samples), then seven non-frame bytes.
            assert len(payload)==1463 and payload[1456:].hex()=='ff030c00000026'
            assert all(payload[n:n+4]==bytes.fromhex('ffe320c0') for n in range(0,1456,104))
            payload=payload[:1456]
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=payload,capture_output=True,check=True).stdout
        assert (count+seek)*2<=len(pcm) and seek>=0
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((1,2,11025,0,'NONE','not compressed'));a.writeframes(pcm[seek*2:(seek+count)*2])
        audio[i]=dict(path=p.name,count=count,hz=11025,seek=seek,sha256=sha(p.read_bytes()),**({'levels':[13284,12989]} if i==39 else {}))
    doc=(json.dumps(dict(schema='tsunate-assist/v1',source=PIN,sourceMember='assets/fighter/fz/tsunate.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,heal=heal,hit=hit,
      child=children,childBlend='add',sourceFrames=79,remove=78,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
