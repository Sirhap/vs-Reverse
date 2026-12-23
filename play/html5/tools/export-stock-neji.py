#!/usr/bin/env python3
"""Reproduce original base Neji (fighter.xml startFrame=1 → outer F2/#539) media."""
import argparse, io, json, math, runpy, struct, subprocess, wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
J=T['_SPRITES'];SHA='50712038ac587694436def8c60e9be2bb44c0661b708f9af93be22538583efe9'
OUT=(56320,0,0,56359,-10,-409)
def opaque(rgba):
    return W['sha'](b''.join(rgba[i:i+3] for i in range(0,len(rgba),4) if rgba[i+3]==255))
def export(assets,jar,out,group):
    out.mkdir(parents=True,exist_ok=True)
    src=assets/'fighter/neji.swf';raw=src.read_bytes()
    assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    config=(assets/'config/fighter.xml').read_bytes();assert W['sha'](config)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    ch=ET.fromstring(config).find("./fighter[@id='neji']");assert ch.find('file').attrib==dict(url='assets/fighter/neji.swf',startFrame='1')
    assert ch.find('bgm').attrib==dict(url='assets/bgm/naruto.mp3',rate='70')
    faces={}
    if group=='motion':
        for role,key in [('small','url'),('big','big_url'),('bar','bar_url'),('win','win_url')]:
            name=ch.find('face').get(key);p=assets.parent/name;data=p.read_bytes();im=Image.open(io.BytesIO(data)).convert('RGBA')
            release=p.name.replace('_','-');(out/release).write_bytes(data)
            faces[role]=dict(path=release,source=name,width=im.width,height=im.height,sha256=W['sha'](data),alpha=W['sha'](im.tobytes()[3::4]),opaque=opaque(im.tobytes()))
    root=W['load_timeline'](raw); get=lambda kind,sid:W['definition'](root,kind,sid)
    outer=W['frame_states'](root,2);assert outer[1][1]=={1:(539,OUT,'mc')} and W['u16'](get(39,539),2)==1217
    assert W['frame_states'](W['tags'](get(39,11),4),1)[0][1]=={1:(10,W['IDENTITY'],None)}
    assert W['rect'](get(32,10),2)[0]==(0,1319,0,810)
    wanted=set([1,*range(10,23),*range(45,70),*range(1050,1139)] if group=='motion' else range(122,137) if group=='j1' else [*range(962,970),975,*range(980,990),990,999,*range(1008,1016),*range(1030,1041),*range(1158,1173),*range(1188,1209)])
    labels={};cues={};ts=[];f=1;envelopes={}
    voices={}
    if group=='reactions':
        # MainTimeline.frame2 registers voice classes in this order; SymbolClass gives their exact IDs.
        names={}
        for k,b in root:
            if k!=76:continue
            offset=2
            for _ in range(W['u16'](b)):
                start=offset+2;end=b.index(0,start);names[b[start:end].decode()]=W['u16'](b,offset);offset=end+1
        voices={key:[names[name] for name in ordered] for key,ordered in {'hurt':['snd_hurt1','snd_hurt2','snd_hurt3'],
            'hurtFly':['snd_hurtfly1','snd_hurtfly2'],'die':['snd_die','snd_die2']}.items()}
        assert voices=={'hurt':[2,4,3],'hurtFly':[1,7],'die':[5,6]}
    for k,b in W['tags'](get(39,539),4):
        if f in wanted and k in (15,89):
            assert k==15
            info=b[2:]
            if info!=bytes(1):
                assert group=='reactions' and (f,info.hex()) in [(1031,'080100000000e433bd32'),(1040,'0ab8240000010000000007535555')]
                outpoint=struct.unpack_from('<I',info,1)[0] if info[0]&2 else None
                offset=5 if outpoint is not None else 1
                assert info[offset]==1 and struct.unpack_from('<I',info,offset+1)[0]==0
                envelopes[f]=dict(level=struct.unpack_from('<HH',info,offset+5),outPoint44=outpoint,source=info.hex())
            cues.setdefault(f,[]).append(W['u16'](b))
        if f in wanted and k==43:labels[f]=b.rstrip(b'\0').decode()
        ts.append((k,b))
        if k==1:f+=1
    assert cues==({1052:[516]} if group=='motion' else {124:[60,61]} if group=='j1' else {1031:[508],1040:[513],1161:[525]})
    states=J['tracked_frames'](ts,wanted);leaves={};rows={}
    for f,(_,slots) in states.items():
        sid,m,name,col=slots[23];assert name is None and col==J['COLOR_IDENTITY'] and m[1:3]==(0,0)
        assert all(n in ['AImain','bdmn','k1atm'] for d,(_,_,n,_) in slots.items() if d!=23)
        if sid in (25,48,53,536):
            clip=get(39,sid);count=W['u16'](clip,2);assert count=={25:18,48:4,53:4,536:8}[sid];ids=[]
            for _,layer in W['frame_states'](W['tags'](clip,4),count):
                leaf,mat,name=W['visual_slot'](layer);assert mat==W['IDENTITY'] and name is None;ids.append(leaf)
        else:ids=[sid]
        marker=lambda n:next((v[1] for v in slots.values() if v[0]==11 and v[2]==n),None)
        rows[f]=[m[0]/65536,m[3]/65536,m[4]/20,m[5]/20,ids,marker('bdmn'),marker('k1atm')]
        for i in ids:leaves[i]=None
    with TemporaryDirectory() as temp:
        d=Path(temp);ids=','.join(map(str,sorted(leaves)))
        for fmt in ['png','svg']:T['ffdec'](jar,src,d/fmt,None,ids,'shape',fmt)
        for i in leaves:
            (l,r,t,b),_=W['rect'](get(2,i),2)
            assert T['translated_origin'](next((d/'svg').rglob(f'{i}.svg')))==(-l/20,-t/20)
            im=Image.open(next((d/'png').rglob(f'{i}.png'))).convert('RGBA');assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
            leaves[i]=(*im.size,im.tobytes(),None,(l,t))
    png,w,h,rects=W['build_atlas'](leaves);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,W['sha'](px[3::4]),opaque(px)] for i,(_,_,px,_,xy) in leaves.items()}
    audio={}
    for i in dict.fromkeys(i for ids in [*cues.values(),*voices.values()] for i in ids):
        d=get(14,i);assert d[2]>>4==2 and not d[2]&1
        hz=[5512,11025,22050,44100][(d[2]>>2)&3];count,seek=struct.unpack_from('<Ih',d,3)
        mp3=d[9:]
        trailer={508:bytes.fromhex('ff030c00000026'),513:bytes.fromhex('3f0e0e00000001')}.get(i)
        if trailer:
            assert seek==0 and mp3.endswith(trailer)
            mp3=mp3[:-len(trailer)]
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=mp3,capture_output=True,check=True).stdout
        assert 0<=seek and (count+seek)*2<=len(pcm)
        path=out/f'sound-{i}.wav'
        with wave.open(str(path),'wb') as wav:
            wav.setparams((1,2,hz,0,'NONE','not compressed'));wav.writeframes(pcm[seek*2:(seek+count)*2])
        audio[i]=dict(id=i,path=path.name,hz=hz,count=count,seek=seek,source=W['sha'](d[9:]),sha256=W['sha'](path.read_bytes()))
    doc=(json.dumps(dict(schema='neji-'+group+'/v1',actor=539,source=SHA,outer=OUT,rows=rows,labels=labels,cells=cells,faces=faces,audio=audio,cues=cues,
                         **({'voices':voices,'envelopes':envelopes} if group=='reactions' else {}),atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png))),separators=(',',':'),ensure_ascii=False)+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(group,W['sha'](doc),len(rows),len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for name in ('assets','jar','out'):p.add_argument(name,type=Path)
    p.add_argument('group',choices=['motion','j1','reactions']);a=p.parse_args();export(a.assets,a.jar,a.out,a.group)
