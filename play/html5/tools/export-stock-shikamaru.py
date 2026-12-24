#!/usr/bin/env python3
"""Export the pinned original Shikamaru assist from the authorized archive member."""
import argparse,io,json,math,runpy,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha']
PIN='c6892c137aebfbea492ee2f263543e2a2d7fc3dff9a0e993b3c636c6956f292c'
def export(assets,jar,out):
    src=assets/'fighter/fz/shikamaru.swf';raw=src.read_bytes()
    assert sha(raw)==PIN and len(raw)==16544 and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='shikamaru']")
    assert ent.attrib=={'id':'shikamaru','name':'奈良·鹿丸','comic_type':'1'} and ent.find('file').get('url')=='assets/fighter/fz/shikamaru.swf'
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA')
        file=p.name.replace('_','-');(out/file).write_bytes(b);faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
    root=list(W['load_timeline'](raw));get=lambda k,i:W['definition'](root,k,i)
    f=1;cues={}
    for k,b in root:
        if k==1:f+=1
        if k in (15,89):assert k==15 and b[2:]==b'\0';cues[f]=W['u16'](b)
    assert f==151 and cues=={30:21,38:24,84:44}
    frames=J['tracked_frames'](root,set(range(1,151)))
    assert frames[1]==(None,{}) and frames[80][0]=='hit' and frames[81][1][3][:3]==(43,(65536,0,0,65536,3670,-20),'atmmc')
    child=get(39,43);assert W['u16'](child,2)==66
    childFrames=J['tracked_frames'](W['tags'](child,4),set(range(1,67)))
    marker=get(32,25);bounds=W['rect'](marker,2)[0]
    assert bounds==(0,1319,0,810) and J['tracked_frames'](W['tags'](get(39,26),4),[1])[1][1][1][0]==25
    leaves={};actor={};attacker={};check={};hit={}
    def add(rows,table,markers,markerName,first,last):
        for f in range(first,last+1):
            _,slots=rows[f];paint=[]
            for i,m,n,c in slots.values():
                assert m[1:3]==(0,0) and c==J['COLOR_IDENTITY']
                if n==markerName:
                    assert i==26
                    markers[f]=[m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
                elif n=='atmmc':
                    assert i==43 and 81<=f<=83
                else:
                    assert n is None
                    leaves[i]=None;paint.append([i,m[4]/20,m[5]/20,m[0]/65536,m[3]/65536])
            table[f]=paint
    add(frames,actor,check,'atm0',2,149)
    add(childFrames,attacker,hit,'atm1',1,65)
    assert list(check)==list(range(40,53)) and list(hit)==[4,5,6] and childFrames[66]==(None,{})
    with TemporaryDirectory() as tmp:
        d=Path(tmp);ids=','.join(map(str,sorted(leaves)))
        for fmt in ['png','svg']:T['ffdec'](jar,src,d/fmt,None,ids,'shape',fmt)
        for i in leaves:
            b=get(2,i);l,r,t,bottom=W['rect'](b,2)[0]
            assert T['translated_origin'](next((d/'svg').rglob(f'{i}.svg')))==(-l/20,-t/20)
            im=Image.open(next((d/'png').rglob(f'{i}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bottom-t)/20))
            bitmap=get(36,i-1);assert bitmap[2]==5
            w,h=struct.unpack_from('<HH',bitmap,3)
            argb=W['_idle']['inflate'](bitmap[7:],w*h*4)
            if i==34:
                # Source bitmap #33 is explicitly vertically scaled by
                # 13.75 twips/px: 56 source rows become a 38.5px shape.
                shape=get(2,i);_,at=W['rect'](shape,2);assert shape[at]==2
                _,at=W['matrix'](shape,at+4);matrix,_=W['matrix'](shape,at+3)
                assert matrix==(1310720,0,0,901120,-419,-770) and (w,h)==(47,56) and im.size==(47,39)
            else:
                assert (w,h)==im.size and im.tobytes()[3::4]==argb[::4]
            leaves[i]=(*im.size,im.tobytes(),i-1,(l,t))
    png,w,h,rects=W['build_atlas'](leaves);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,sha(px),sha(px[3::4])] for i,(_,_,px,_,xy) in leaves.items()}
    audio={}
    for i in sorted(set(cues.values())):
        d=get(14,i);assert d[2]==38;count,seek=struct.unpack_from('<Ih',d,3)
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
        assert (count+seek)*2<=len(pcm) and seek==1661
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as wav:wav.setparams((1,2,11025,0,'NONE','not compressed'));wav.writeframes(pcm[seek*2:(seek+count)*2])
        audio[i]=dict(path=p.name,count=count,hz=11025,sha256=sha(p.read_bytes()))
    doc=(json.dumps(dict(schema='shikamaru/v1',source=PIN,sourceMember='assets/fighter/fz/shikamaru.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,actor=actor,attacker=attacker,check=check,hit=hit,
        branch={'label':'hit','entry':80,'spawn':81,'missRemove':75,'hitRemove':149,'childRemove':65},cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
