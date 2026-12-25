#!/usr/bin/env python3
"""Original Kimimaro assist, conditional target-check and source rotating alpha cels."""
import argparse,io,json,math,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='43bc607635ca483e483f5b9e44d106493dbd6b851f7bc8acc8177a60940c8425'
def export(assets,jar,out):
    src=assets/'fighter/fz/kimimaro.swf';raw=src.read_bytes()
    assert len(raw)==381836 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='kimimaro']")
    assert ent.get('comic_type')=='1' and ent.find('file').attrib=={'url':'assets/fighter/fz/kimimaro.swf'}
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA');file=p.name.replace('_','-');(out/file).write_bytes(b)
        faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i)
    f=1;cues={}
    for k,b in root:
        if k==1:f+=1
        if k in (15,89):i=W['u16'](b);assert k==15 and b[2:]==b'\0';cues[f]=i
    assert f==131 and cues=={}
    states=J['tracked_frames'](root,set(range(1,131)))
    assert states[1]==(None,{}) and states[70][0]=='动作2'
    assert W['rect'](g(32,13),2)[0]==(0,1319,0,810)
    assert W['frame_states'](W['tags'](g(39,14),4),1)[0][1]=={1:(13,W['IDENTITY'],None)}
    rows={};hit={};check={};leaves=set()
    for f in range(1,130):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            assert c[0][:3]==(256,256,256) and c[1]==(0,0,0,0)
            if name:
                assert sym==14 and name in ('atm1','atm0') and m[1:3]==(0,0)
                (check if name=='atm0' else hit)[f]=[m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
            else:
                leaves.add(sym)
                paint.append([sym,m,c[0][3]])
        rows[f]=paint
    assert list(hit)==list(range(70,101)) and list(check)==list(range(34,50)) and len(leaves)==10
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
    proof={i:dict(shape=sha(g(2,i)),bitmap=sha(g(36,i-1))) for i in sorted(leaves)}
    doc=(json.dumps(dict(schema='kimimaro-assist/v1',source=PIN,sourceMember='assets/fighter/fz/kimimaro.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,hit=hit,check=check,
      sourceFrames=130,missRemove=65,remove=129,branch=70,cues=cues,audio={},sourceProof=proof,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
