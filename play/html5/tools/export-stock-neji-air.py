#!/usr/bin/env python3
"""Export original #539 air J/U signed layers and short cues from user original."""
import argparse, json, math, runpy, struct, subprocess, tempfile, wave
from pathlib import Path
from PIL import Image

W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
J=runpy.run_path(str(Path(__file__).with_name('export-stock-first-j.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
SHA='50712038ac587694436def8c60e9be2bb44c0661b708f9af93be22538583efe9'
OUTER=(56320,0,0,56359,-10,-409); BODY=(20561,0,0,90287,-225,-638)
FRAMES=set(range(78,89))|set(range(94,106))
LABELS={78:'跳砍',94:'跳招'}
CUES={80:['3c0000','3d0002a6140000'],99:['500000'],100:['5500080100000000914fb950']}
HITS={80:'tk',81:'tk',98:'tz',99:'tz',100:'tz'}
MATRIX={'tk':(55391,0,0,44758,-406,-534),'tz':(65168,0,0,140672,-443,-826)}
SHAPES=(57,59,63,65,67,69,71,73,75,77,79,82,84,87,89,91)
AUDIO={60:(22050,3304,1633,'9d57971a5f3114de550915ffdbda5d0150eab0ea359fe5131e378da9d8f683b9'),61:(44100,8064,0,'369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826'),80:(22050,7224,1633,'7f08e0b38aaca146b74f894a99a3191e7b43ff078a690c3f5c2f87fe7d0b039f'),85:(22050,8261,1633,'aa640383ff8f8cbe1cf42541a72e6825ffbd731531d7a307f536c7807b7a3302')}

def export(swf,jar,out,j1):
    raw=swf.read_bytes();assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    root=W['load_timeline'](raw);get=lambda k,i:W['definition'](root,k,i)
    assert W['frame_states'](root,2)[1][1]=={1:(539,OUTER,'mc')}
    assert W['rect'](get(32,10),2)[0]==(0,1319,0,810)
    actor=get(39,539);assert W['u16'](actor,2)==1217
    tags=list(W['tags'](actor,4));f=1;labels={};cues={};identity=J['COLOR_IDENTITY']
    for k,data in tags:
        if f in FRAMES:
            assert k not in (70,89)
            if k==43:labels[f]=data.rstrip(b'\0').decode()
            if k==15:cues.setdefault(f,[]).append(data.hex())
            if k==26:assert not data[0]&64
        if k==1:f+=1
    assert labels==LABELS and cues==CUES
    rows={};attack_ids={};visible=set()
    for f,(_,slots) in J['tracked_frames'](tags,FRAMES).items():
        assert set(slots)<={1,23,24,25,28}
        assert slots[1]==(12,(65536,0,0,65536,10,9),'AImain',identity)
        assert slots[28]==(11,BODY,'bdmn',identity)
        layers=[];attack=None
        for depth in (23,24,25):
            if depth not in slots:continue
            sym,mat,name,color=slots[depth];assert color==identity
            if name is not None:
                action=HITS[f];assert sym==11 and name==action+'atm' and mat==MATRIX[action] and depth==(24 if action=='tk' else 25)
                attack_ids[f]=action;attack=mat;continue
            assert depth in (23,24);get(2,sym);visible.add(sym)
            layers.append(dict(depth=depth,symbol=sym,matrix=mat,color=color,cells=[[str(sym),W['IDENTITY']]]))
        assert layers and layers[0]['depth']==23
        rows[f]=dict(layers=layers,body=BODY,attack=attack)
    assert rows.keys()==FRAMES and attack_ids==HITS and visible==set(SHAPES)
    out.mkdir(parents=True,exist_ok=False); clips={};audio={}
    with tempfile.TemporaryDirectory() as tmp:
        t=Path(tmp);ids=','.join(map(str,SHAPES))
        for fmt in ('png','svg'):
            r=subprocess.run(['java','-Djava.awt.headless=true','-Xmx520m','-jar',str(jar),'-selectid',ids,'-zoom','1','-format','shape:'+fmt,'-export','shape',str(t/fmt),str(swf)],capture_output=True,check=True,timeout=180)
            assert b'Export finished.' in r.stdout
        for sym in SHAPES:
            l,r,top,bottom=W['rect'](get(2,sym),2)[0]
            assert T['translated_origin'](next((t/'svg').rglob(f'{sym}.svg')))==(-l/20,-top/20)
            im=Image.open(next((t/'png').rglob(f'{sym}.png'))).convert('RGBA');assert im.size==(math.ceil((r-l)/20),math.ceil((bottom-top)/20))
            clips[str(sym)]=(*im.size,im.tobytes(),None,(l,top))
        for sid,(hz,count,seek,source) in AUDIO.items():
            s=get(14,sid);assert s[2]>>4==2 and not s[2]&1 and W['sha'](s[9:])==source
            assert [5512,11025,22050,44100][(s[2]>>2)&3]==hz and struct.unpack_from('<Ih',s,3)==(count,seek)
            pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=s[9:],capture_output=True,check=True,timeout=30).stdout
            assert (count+seek)*2<=len(pcm)
            path=(t if sid in (60,61) else out)/f'sound-{sid}.wav'
            with wave.open(str(path),'wb') as wav:
                wav.setparams((1,2,hz,0,'NONE','not compressed'));wav.writeframes(pcm[seek*2:(seek+count)*2])
            pin=W['sha'](path.read_bytes());rel=path.name
            if sid in (60,61):
                assert pin==W['sha']((j1/path.name).read_bytes());rel='../stock-neji-j1/'+path.name
            audio[sid]=dict(id=sid,path=rel,hz=hz,count=count,seek=seek,source=source,sha256=pin)
    png,width,height,rects=W['build_atlas'](clips);(out/'actor.png').write_bytes(png)
    cells={key:[*rects[key],xy[0]/20,xy[1]/20,W['sha'](rgba[3::4]),W['sha'](rgba)] for key,(_,_,rgba,_,xy) in clips.items()}
    start_sounds={}
    for frame,hexes in cues.items():
        values=[]
        for h in hexes:
            d=bytes.fromhex(h);v=dict(id=W['u16'](d),tag=h)
            if d[2]==2:v['outPoint44']=struct.unpack_from('<I',d,3)[0]
            elif d[2]==8:
                assert d[3]==1;v.update(envelopePos44=struct.unpack_from('<I',d,4)[0],level=list(struct.unpack_from('<HH',d,8)))
            else:assert d[2]==0 and len(d)==3
            values.append(v)
        start_sounds[frame]=values
    manifest=dict(schema='neji-air/v1',actor=539,source=SHA,outer=OUTER,labels=labels,rows=rows,cells=cells,audio=audio,cues={f:[v['id'] for v in vl] for f,vl in start_sounds.items()},startSounds=start_sounds,attackIds=attack_ids,atlas=dict(path='actor.png',width=width,height=height,sha256=W['sha'](png)))
    data=(json.dumps(manifest,separators=(',',':'),ensure_ascii=False)+'\n').encode();(out/'manifest.json').write_bytes(data);print(W['sha'](data),width,height,len(rows),len(cells),audio)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for key in ('swf','ffdec','out','existing-j1'):p.add_argument('--'+key,type=Path,required=True)
    a=p.parse_args();export(a.swf.resolve(),a.ffdec.resolve(),a.out.resolve(),a.existing_j1.resolve())
