#!/usr/bin/env python3
"""Extract the signed original assist Itachi movie, distinctly from its fighter SWF."""
import argparse, io, json, math, runpy, struct, subprocess, wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha']
PIN='0dd9fe08c38fadfee37dc5aa14133442a2ac281fb3f7dbca254b0fd55b6560df'
def export(assets,jar,out):
    source=assets/'fighter/fz/itachi.swf';raw=source.read_bytes()
    assert len(raw)==24736 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes()
    assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='itachi']")
    assert ent.attrib=={'id':'itachi','name':'宇智波·鼬','comic_type':'1'} and ent.find('file').attrib=={'url':'assets/fighter/fz/itachi.swf'}
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b))
        file=p.name.replace('_','-');(out/file).write_bytes(b);faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b))
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i)
    f=1;cues={}
    for k,b in root:
        if k==1:f+=1
        if k in (15,89):assert k==15 and b[2:]==b'\0';cues[f]=W['u16'](b)
    assert f==200 and cues=={92:34,127:43,143:43,159:43,175:43}
    states=J['tracked_frames'](root,set(range(1,200)))
    assert states[1]==(None,{}) and states[76]==(None,{}) and states[92][0]=='攻击2' and states[198]==(None,{})
    assert W['rect'](g(32,13),2)[0]==(0,1319,0,810)
    assert W['frame_states'](W['tags'](g(39,14),4),1)[0][1]=={1:(13,W['IDENTITY'],None)}
    leaves=set();children={};rows={};hit={}
    def visual(sym,mat,color):
        if sym in (23,32,33) and sym not in children:
            s=g(39,sym);count=W['u16'](s,2);assert count=={23:8,32:8,33:1}[sym]
            children[sym]=[]
            for _,slots in J['tracked_frames'](W['tags'](s,4),set(range(1,count+1))).values():
                frame=[]
                for _,(n,m,name,c) in sorted(slots.items()):
                    assert name is None;frame.append(visual(n,m,c))
                children[sym].append(frame)
        elif sym not in (23,32,33):
            g(2,sym);leaves.add(sym)
        assert color[0][0]==color[0][1]==color[0][2] and color[0][3]==256 and color[1]==(0,0,0,0)
        return [sym,mat,color[0][0]]
    for f in [*range(1,77),*range(92,199)]:
        paint=[]
        for _,(sym,m,name,c) in sorted(states[f][1].items()):
            if name:
                assert sym==14 and m[1:3]==(0,0) and c==J['COLOR_IDENTITY']
                hit[f]=[name,m[4]/20,m[5]/20,m[0]/65536*1319/20,m[3]/65536*810/20]
            else:paint.append(visual(sym,m,c))
        rows[f]=paint
    assert {f:x[0] for f,x in hit.items()}=={48:'atm1',49:'atm1',128:'atm2',129:'atm2',144:'atm2',145:'atm2',160:'atm2',161:'atm2',176:'atm3',177:'atm3'}
    rasters={}
    with TemporaryDirectory() as tmp:
        tmp=Path(tmp);ids=','.join(map(str,sorted(leaves)))
        for fmt in ('svg','png'):T['ffdec'](jar,source,tmp/fmt,None,ids,'shape',fmt)
        for sym in sorted(leaves):
            l,r,top,bot=W['rect'](g(2,sym),2)[0]
            assert T['translated_origin'](next((tmp/'svg').rglob(f'{sym}.svg')))==(-l/20,-top/20)
            im=Image.open(next((tmp/'png').rglob(f'{sym}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
            rasters[sym]=(*im.size,im.tobytes(),None,(l,top))
    png,w,h,rects=W['build_atlas'](rasters);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20] for i,(_,_,_,_,xy) in rasters.items()}
    audio={}
    for i in sorted(set(cues.values())):
        d=g(14,i);assert d[2] in (0x26,0x2a)
        hz=(5512,11025,22050,44100)[(d[2]>>2)&3];count,seek=struct.unpack_from('<Ih',d,3)
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
        assert (count+seek)*2<=len(pcm) and seek>=0
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((1,2,hz,0,'NONE','not compressed'));a.writeframes(pcm[seek*2:(seek+count)*2])
        audio[i]=dict(path=p.name,count=count,hz=hz,seek=seek,sha256=sha(p.read_bytes()))
    doc=(json.dumps(dict(schema='itachi-assist/v1',source=PIN,sourceMember='assets/fighter/fz/itachi.swf',sourceAssistXml=sha(xml),faces=faces,children=children,cells=cells,rows=rows,hit=hit,
        cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
