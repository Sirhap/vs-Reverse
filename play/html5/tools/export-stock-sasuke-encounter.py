#!/usr/bin/env python3
"""Base Sasuke #548: reproducible face, intro, guard/hurt, down/get-up and round poses."""
import argparse, io, json, math, runpy, struct, subprocess, wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
S=runpy.run_path(str(Path(__file__).with_name('export-stock-sasuke-movement.py')))
W,T,J=S['W'],S['T'],S['J']
ranges=[(780,849),(864,874),(889,949),(969,991),(999,1019)]
def export(assets,jar,out):
    out.mkdir(parents=True,exist_ok=True)
    src=assets/'fighter/sasuke.swf'; raw=src.read_bytes()
    assert W['sha'](raw)==S['SHA'] and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    config=(assets/'config/fighter.xml').read_bytes()
    assert W['sha'](config)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    ch=ET.fromstring(config).find("./fighter[@id='sasuke']")
    assert ch.find('file').attrib==dict(url='assets/fighter/sasuke.swf',startFrame='1')
    assert ch.find('bgm').attrib==dict(url='assets/bgm/sasuke.mp3',rate='100')
    faces={}
    for role,key in [('small','url'),('big','big_url'),('bar','bar_url'),('win','win_url')]:
        name=ch.find('face').get(key);path=assets.parent/name;buf=path.read_bytes();im=Image.open(io.BytesIO(buf)).convert('RGBA')
        release=path.name.replace('_','-')
        (out/release).write_bytes(buf);faces[role]=dict(path=release,member=name,width=im.width,height=im.height,sha256=W['sha'](buf),alpha=W['sha'](im.tobytes()[3::4]))
    root=W['load_timeline'](raw); get=lambda kind,sid:W['definition'](root,kind,sid)
    assert W['frame_states'](root,3)[1][1]=={1:(548,S['OUT'],'mc')}
    selected={f for a,b in ranges for f in range(a,b+1)}
    tags=[];sounds={};labels={};frame=1
    for k,b in W['tags'](get(39,548),4):
        if k==70:
            # Two pre-selected-range glow placements F684/688 at depth 23. Retain the PlaceObject2 fields,
            # discard only the source filter list; a fresh unfiltered art placement supersedes both.
            assert frame in (684,688) and b[:4]==bytes.fromhex('1e011700')
            b=b[:1]+b[2:];q=5;_,q=W['matrix'](b,q);_,q=J['color_transform'](b,q)
            k,b=26,b[:q+2]
        if k==43 and frame in selected:labels[frame]=b.rstrip(b'\0').decode()
        if k in (15,89) and frame in selected:sounds[frame]=b.hex()
        tags.append((k,b))
        if k==1:frame+=1
    assert sounds=={864:'4100080100000000e433bd32',874:'be010ab8240000010000000007535555',972:'d10100'}
    states=J['tracked_frames'](tags,selected);cells={};rows={}
    for f,(_,slots) in states.items():
        sid,m,name,col=slots[23];assert name is None and col==J['COLOR_IDENTITY'] and m[1:3]==(0,0)
        assert all(n in ('AImain','bdmn') for d,(_,_,n,_) in slots.items() if d!=23)
        if sid in (424,476):
            clip=get(39,sid);frames=W['frame_states'](W['tags'](clip,4),W['u16'](clip,2));ids=[]
            for _,layer in frames:
                leaf,mat,name=W['visual_slot'](layer);assert mat==W['IDENTITY'] and name is None;ids.append(leaf)
        else:ids=[sid]
        body=next((v for v in slots.values() if v[2]=='bdmn'),None)
        if body:assert body[0]==6 and body[1][1:3]==(0,0)
        row=[m[0]/65536,m[3]/65536,m[4]/20,m[5]/20,ids,body[1] if body else None]
        rows[f]=row
        for i in ids:cells[i]=None
    with TemporaryDirectory() as d:
        d=Path(d);ids=','.join(map(str,sorted(cells)))
        for fmt in ('png','svg'):T['ffdec'](jar,src,d/fmt,None,ids,'shape',fmt)
        for i in cells:
            (l,r,t,b),_=W['rect'](get(2,i),2)
            assert T['translated_origin'](next((d/'svg').rglob(f'{i}.svg')))==(-l/20,-t/20)
            im=Image.open(next((d/'png').rglob(f'{i}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
            cells[i]=(*im.size,im.tobytes(),None,(l,t))
    png,w,h,rects=W['build_atlas'](cells);(out/'actor.png').write_bytes(png)
    leaves={i:[*rects[i],lt[0]/20,lt[1]/20,W['sha'](pixels[3::4])] for i,(_,_,pixels,_,lt) in cells.items()}
    # frame2 MainTimeline binds the same sound class to all three controller events.
    assert sum(k==76 and b'\x01\x00snd_hurt1\x00' in data for k,data in root)==1
    sounds['voice']='010000'
    audio={}
    for f,cue in sounds.items():
        b=bytes.fromhex(cue);sid=W['u16'](b);payload=get(14,sid)
        assert payload[2]>>4==2
        ch=1+(payload[2]&1);hz=[5512,11025,22050,44100][(payload[2]>>2)&3]
        count,seek=struct.unpack_from('<Ih',payload,3);assert seek==0
        mp3=payload[9:]
        trailer={65:bytes.fromhex('ff030c00000026'),446:bytes.fromhex('3f0e0e00000001')}.get(sid)
        if trailer:
            assert mp3.endswith(trailer)
            mp3=mp3[:-len(trailer)]
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=mp3,capture_output=True,check=True).stdout
        assert len(pcm)==count*2*ch,(sid,count,len(pcm),ch)
        path=out/f'sound-{sid}.wav'
        with wave.open(str(path),'wb') as wav:
            wav.setparams((ch,2,hz,0,'NONE','not compressed'));wav.writeframes(pcm)
        audio[f]=dict(id=sid,path=path.name,hz=hz,ch=ch,count=count,info=cue[4:],sha256=W['sha'](path.read_bytes()))
    manifest=dict(schema='sasuke-encounter/v1',actor=548,source=S['SHA'],outer=S['OUT'],rows=rows,leaves=leaves,labels=labels,faces=faces,audio=audio,
                  atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
    doc=(json.dumps(manifest,separators=(',',':'),ensure_ascii=False)+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(W['sha'](doc),w,h,len(cells),faces,audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('assets','jar','out'):p.add_argument(k,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
