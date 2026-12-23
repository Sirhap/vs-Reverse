#!/usr/bin/env python3
"""Reproduce the signed Tenten assist root and the detached atm1/atm2 movie clips."""
import argparse,io,json,math,runpy,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')));T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')));J=T['_SPRITES']
def export(assets,jar,out):
    src=assets/'fighter/fz/tenten.swf';sha=W['sha'](src.read_bytes());assert sha=='b72d738081991556d13d37714806796db646b533be72c6d279e0991ec235b530'
    assert W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert W['sha'](xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='tenten']");assert ent.get('comic_type')=='1' and ent.find('file').get('url')=='assets/fighter/fz/tenten.swf'
    out.mkdir(parents=True,exist_ok=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA')
        file=p.name.replace('_','-');(out/file).write_bytes(b);faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=W['sha'](b),alpha=W['sha'](im.tobytes()[3::4]))
    root=list(W['load_timeline'](src.read_bytes()));get=lambda k,i:W['definition'](root,k,i);f=1;cues={}
    for k,b in root:
        if k==1:f+=1
        if k in (15,89):assert k==15 and b[2:]==b'\0';cues[f]=W['u16'](b)
    assert f==119 and cues=={18:5,40:17,46:17,52:17,58:17,64:17,78:32}
    frames=J['tracked_frames'](root,set(range(1,118)));actor={};spawn={};leaves={}
    for f,(_,slots) in frames.items():
        if f==1:assert not slots;continue
        data=[v for v in slots.values() if v[2] is None];assert len(data)==1
        i,m,_,c=data[0];assert m[:4]==W['IDENTITY'][:4] and c==J['COLOR_IDENTITY'];actor[f]=[i,m[4]/20,m[5]/20];leaves[i]=None
        if f in [40,46,52,58,64,78]:
            i,m,n,c=slots[2];assert (i,n)==((31,'atm2') if f==78 else (16,'atm1')) and m[:4]==W['IDENTITY'][:4];spawn[f]=[n,m[4]/20,m[5]/20]
    bullets={}
    for i,key,n,loop,hit in [(16,'atm1',10,4,5),(31,'atm2',12,3,7)]:
        tags=W['tags'](get(39,i),4);fs=J['tracked_frames'](tags,set(range(1,n+1)));assert fs[loop][0]=='loop' and fs[hit][0]=='hit';rows=[]
        for f,(_,slots) in fs.items():
            if f>=hit:assert not slots;rows.append(None);continue
            sid,m,_,c=slots[1];assert m==W['IDENTITY'] and c==J['COLOR_IDENTITY'];rows.append(sid);leaves[sid]=None
        if i==16:
            marker,m,name,c=fs[1][1][2];assert (marker,name)==(11,'main') and m==(29936,0,0,29936,29,-50)
            assert W['frame_states'](W['tags'](get(39,11),4),1)[0][1]=={1:(10,W['IDENTITY'],None)}
            assert W['rect'](get(32,10),2)[0]==(0,1319,0,810)
            box=[m[4]/20,m[5]/20,m[0]/65536*1319/20,m[3]/65536*810/20]
        else:
            l,r,t,b=W['rect'](get(2,rows[0]),2)[0];box=[l/20,t/20,(r-l)/20,(b-t)/20]
        bullets[key]=dict(symbol=i,poses=rows,loop=loop,hit=hit,remove=n-1,box=box)
    with TemporaryDirectory() as tmp:
        d=Path(tmp);ids=','.join(map(str,sorted(leaves)))
        for fmt in ['png','svg']:T['ffdec'](jar,src,d/fmt,None,ids,'shape',fmt)
        for i in leaves:
            b=next(b for k,b in root if k in (2,22) and W['u16'](b)==i)
            l,r,t,b=W['rect'](b,2)[0];assert T['translated_origin'](next((d/'svg').rglob(f'{i}.svg')))==(-l/20,-t/20)
            im=Image.open(next((d/'png').rglob(f'{i}.png'))).convert('RGBA');assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
            leaves[i]=(*im.size,im.tobytes(),None,(l,t))
    png,w,h,rects=W['build_atlas'](leaves);(out/'actor.png').write_bytes(png);cells={i:[*rects[i],xy[0]/20,xy[1]/20,W['sha'](px[3::4])] for i,(_,_,px,_,xy) in leaves.items()}
    audio={}
    for i in sorted(set(cues.values())):
        d=get(14,i);assert d[2]==38;count,seek=struct.unpack_from('<Ih',d,3)
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
        assert (count+seek)*2<=len(pcm) and seek==1661
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as wav:wav.setparams((1,2,11025,0,'NONE','not compressed'));wav.writeframes(pcm[seek*2:(seek+count)*2])
        audio[i]=dict(path=p.name,count=count,hz=11025,sha256=W['sha'](p.read_bytes()))
    doc=(json.dumps(dict(schema='tenten/v1',source=sha,faces=faces,cells=cells,actor=actor,spawn=spawn,bullets=bullets,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(W['sha'](doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    args=p.parse_args();export(args.assets,args.jar,args.out)
