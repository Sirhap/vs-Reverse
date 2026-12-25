#!/usr/bin/env python3
"""Original Byakuya assist masked source and detached six-rod-light lock."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='c6a3108642df3438eb821b2b996c2a72d8aa59b2144a8282178842ad166247f3'
def export(assets,jar,out):
    src=assets/'fighter/fz/byakuya.swf';raw=src.read_bytes()
    assert len(raw)==390605 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='byakuya']")
    assert ent.get('comic_type')=='0' and ent.find('file').attrib=={'url':'assets/fighter/fz/byakuya.swf'}
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA');file=p.name.replace('_','-');(out/file).write_bytes(b)
        faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i)
    f=1;cues={};tags=[];clips=[]
    for k,b in root:
        if k==1:f+=1
        if k==15:
            i=W['u16'](b);assert b[2:]==b'\0';cues.setdefault(f,[]).append(i)
        if k==26 and b[0]&64:
            assert b[0]==70 and W['u16'](b,len(b)-2)==3 and W['u16'](b,1)==1
            clips.append(f);b=bytes([b[0]&~64])+b[1:-2]
        tags.append((k,b))
    assert f==86 and cues=={19:[4]} and clips==[2,19,21,50,52,56,60,64,67]
    states=J['tracked_frames'](tags,set(range(1,86)))
    assert states[1]==(None,{}) and states[52][0]=='success' and states[53][0]=='failure'
    assert W['rect'](g(2,1),2)[0]==(-5841,-5100,-5260,-3885)
    assert W['rect'](g(32,5),2)[0]==(0,1319,0,810)
    assert W['frame_states'](W['tags'](g(39,6),4),1)[0][1]=={1:(5,W['IDENTITY'],None)}
    rows={};check={}
    def rect(m):
        assert m[1:3]==(0,0)
        return [m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
    for f in range(1,86):
        st=states[f][1]
        if f==1:continue
        sym,mat,name,col=st[1];assert sym==1 and col==J['COLOR_IDENTITY'] and name is None and mat[1:3]==(0,0)
        art,am,an,ac=st[2];assert art==3 and ac==J['COLOR_IDENTITY'] and an is None
        rows[f]=[mat,am]
        if f==50:
            sym,m,name,c=st[4];assert sym==6 and name=='atm0';check[f]=rect(m)
        elif f==52:assert st[4][0]==16 and st[4][2]=='lzgl'
        else:assert len(st)==2
    child=g(39,16);assert W['u16'](child,2)==15
    children={};hit={};childCues={};leaves={3}
    for f,(label,slots) in J['tracked_frames'](W['tags'](child,4),set(range(1,16))).items():
        if f==15:assert not slots;break
        i,m,name,col=slots[1]
        assert name is None and col[1]==(0,0,0,0) and col[0][:3]==(256,256,256)
        children[f]=[i,m,col[0][3]/256];leaves.add(i)
        if 5<=f<=8:
            sym,hm,n,c=slots[2];assert sym==6 and n=='atm1';hit[f]=rect(hm)
        else:assert len(slots)==1
    f=1
    for k,b in W['tags'](child,4):
        if k==1:f+=1
        if k==15:assert b[2:]==b'\0';childCues.setdefault(f,[]).append(W['u16'](b))
    assert childCues=={1:[9]} and leaves=={3,8,11,13,15} and list(hit)==[5,6,7,8]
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
            bitmapTags={W["u16"](b):b for k,b in root if k==36}
            proof[i]=dict(shapeSha256=sha(shape),bitmaps={b:sha(bitmapTags[b]) for b in bitmapIds},rasterSha256=sha(im.tobytes()),alphaSha256=sha(im.tobytes()[3::4]))
            rasters[i]=(*im.size,im.tobytes(),i-1,(l,t))
    png,w,h,rects=W['build_atlas'](rasters);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,sha(px),sha(px[3::4])] for i,(_,_,px,_,xy) in rasters.items()}
    audio={}
    for i in [4,9]:
        d=g(14,i);assert d[2]==59
        declared=struct.unpack_from('<I',d,3)[0];pcm=d[7:];count=len(pcm)//4
        assert (declared,count)=={4:(27518,27516),9:(86700,86700)}[i]
        # The raw #4 header claims two extra sample frames; actual stored PCM and FFDec agree on 27516.
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((2,2,22050,0,'NONE','not compressed'));a.writeframes(pcm)
        audio[i]=dict(path=p.name,count=count,declared=declared,channels=2,hz=22050,sha256=sha(p.read_bytes()),sourcePCM=sha(pcm))
    doc=(json.dumps(dict(schema='byakuya-assist/v1',source=PIN,sourceMember='assets/fighter/fz/byakuya.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,hit=hit,check=check,child=children,childCues=childCues,cues=cues,
      sourceProof=proof,mask=dict(shape=1,shapeSha256=sha(g(2,1)),rect=[-5841/20,-5260/20,741/20,1375/20]),sourceFrames=85,branch=52,missBranch=53,remove=84,explicitFinish=85,childStop=9,childEnd=10,childRemove=14,childExplicitRemove=15,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
