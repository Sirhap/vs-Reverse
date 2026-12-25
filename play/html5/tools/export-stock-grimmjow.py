#!/usr/bin/env python3
"""Extract the masked original ordinary Grimmjow F2/#515, private ZIP member."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha']
PIN='b8700d6077f980ba5c26f0b5b47708ebc77d5616fb75b7fadc45a54f07b78596'
OUTER=(65536,0,0,65536,20,-479)
GROUPS={'dash':set(range(34,47)), 'motion':{1,*range(10,18),*range(52,77),*range(921,982)},
        'j1':set(range(133,145)), 'reactions':{*range(813,837),*range(837,893),*range(901,912),*range(1001,1053),*range(1060,1081)}}
CUES={'dash':{},'motion':{922:[503]},'j1':{138:[86]},'reactions':{901:[501],911:[502],1002:[513,514]}}
NESTED={20:12,47:4,52:4,488:10,512:8}
def tracked(root,wanted):
    slots={};rows={};cues={};f=1;filtered=set()
    for k,b in root:
        if k in (26,70):
            flag=b[0];assert not flag&128
            dep=W['u16'](b,1 if k==26 else 2);n=3 if k==26 else 4
            sym,mat,name,color,clip,blend,start=slots[dep] if flag&1 else (None,W['IDENTITY'],None,J['COLOR_IDENTITY'],None,None,f)
            if flag&2:
                nextsym=W['u16'](b,n);n+=2
                if nextsym!=sym:start=f
                sym=nextsym
            if flag&4:mat,n=J['matrix'](b,n)
            if flag&8:color,n=J['color_transform'](b,n)
            if flag&16:n+=2
            if flag&32:end=b.index(0,n);name=b[n:end].decode();n=end+1
            if flag&64:clip=W['u16'](b,n);n+=2
            if k==70:
                if f==1001:
                    assert b[1]==2 and b[n:]==b'\10';blend="lighter"
                else:
                    filtered.add(dep)
            else:
                assert n==len(b)
                if flag&2 and not flag&1:filtered.discard(dep)
            slots[dep]=(sym,mat,name,color,clip,blend,start)
        elif k==28:
            dep=W['u16'](b);del slots[dep];filtered.discard(dep)
        elif k==15 and f in wanted:
            assert b[2:]=={901:bytes.fromhex('080100000000e433bd32'),911:bytes.fromhex('0ab8240000010000000007535555')}.get(f,b'\0');cues.setdefault(f,[]).append(W['u16'](b))
        elif k==1:
            if f in wanted:
                assert not filtered;rows[f]=dict(slots)
            f+=1
    assert f==1090 and len(rows)==len(wanted)
    assert cues=={f:i for c in CUES.values() for f,i in c.items()}
    return rows
def sound(g,i,path,clip=None):
    tag=g(14,i);assert tag[2]>>4==2
    hz=(5512,11025,22050,44100)[(tag[2]>>2)&3]; channels=(tag[2]&1)+1
    count,seek=struct.unpack_from('<Ih',tag,3);mp3=tag[9:]
    if i in (501,502):
        tail=bytes.fromhex({501:"ff030c00000026",502:"3f0e0e00000001"}[i]);assert mp3.endswith(tail);mp3=mp3[:-len(tail)]
    pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=mp3,capture_output=True,check=True).stdout
    assert 0<=seek and (seek+count)*2*channels<=len(pcm)
    count0=count
    if clip is not None:
        assert channels==1 and hz==22050 and clip%2==0
        count=clip//2;assert count<=count0
    with wave.open(str(path),'wb') as file:
        file.setparams((channels,2,hz,0,'NONE','not compressed'));file.writeframes(pcm[seek*2*channels:(seek+count)*2*channels])
    return dict(id=i,path=path.name,bytes=path.stat().st_size,hz=hz,channels=channels,count=count,sourceCount=count0,seek=seek,sha256=W['sha'](path.read_bytes()))
def export(assets,jar,out):
    source=assets/'fighter/grimmjow.swf';raw=source.read_bytes()
    assert sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/fighter.xml').read_bytes();assert sha(xml)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    fighter=ET.fromstring(xml).find("./fighter[@id='grimmjow']")
    assert fighter.find('file').attrib==dict(url='assets/fighter/grimmjow.swf',startFrame='1')
    assert fighter.find('bgm').attrib==dict(url='assets/bgm/bleach.mp3',rate='70')
    root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i)
    assert W['frame_states'](root,2)[1][1]=={1:(515,OUTER,'mc')}
    assert W['frame_states'](W['tags'](g(39,10),4),1)[0][1]=={1:(9,W['IDENTITY'],None)}
    assert W['rect'](g(32,9),2)[0]==(0,1319,0,810)
    wanted=set.union(*GROUPS.values());states=tracked(W['tags'](g(39,515),4),wanted)
    rows={};children={};leaves=set()
    for f,slots in states.items():
        visual=[];marks={}
        for dep,(sym,mat,name,color,clip,blend,start) in sorted(slots.items()):
            if name:
                assert name in ('AImain','bdmn','k1atm') and (name=='AImain' or sym==10) and clip is None
                if name!='AImain':marks[name]=mat
                continue
            assert color[0][:3]==(256,256,256) and color[1]==(0,0,0,0) and 0<=color[0][3]<=256
            assert clip is None
            if color[0][3]==0:continue
            visual.append([dep,sym,mat,color[0][3],blend,max(0,f-start)])
            if sym not in children:
                if sym in NESTED:
                    nested=g(39,sym);count=NESTED[sym];assert W['u16'](nested,2)==count
                    anim=[]
                    for _,layers in J['tracked_frames'](W['tags'](nested,4),set(range(1,count+1))).values():
                        assert set(layers)=={1};leaf,cm,n,c=layers[1];assert n is None and c==J['COLOR_IDENTITY'];anim.append([leaf,cm])
                else:
                    g(2,sym);anim=[[sym,W['IDENTITY']]]
                children[sym]=anim;leaves.update(v[0] for v in anim)
        assert bool(visual)==(f not in (37,38,39,40,41))
        rows[f]=[visual,marks.get('bdmn'),marks.get('k1atm')]
    assert sorted(f for f in wanted if rows[f][2] is not None)==[136,137]
    assert rows[136][2]==(43735,0,0,16185,-2,-150)
    rasters={}
    with TemporaryDirectory() as tmp:
        tmp=Path(tmp);ids=','.join(map(str,sorted(leaves)))
        def ffdec(path,select,fmt,item,frames=None):
            cmd=['java','-Djava.awt.headless=true','-Xmx480m','-jar',str(jar),'-selectid',select]
            if frames:cmd+=['-select',frames]
            proc=subprocess.run(cmd+['-zoom','1','-format',item+':'+fmt,'-export',item,str(path),str(source)],capture_output=True,check=True,timeout=180)
            assert b'Export finished.' in proc.stdout
        ffdec(tmp/'svg',ids,'svg','shape');ffdec(tmp/'png',','.join(map(str,sorted(leaves))),'png','shape')
        ffdec(tmp/'reference','515','svg','sprite','515:1001,1052,1060')
        for f in (1001,1052,1060):
            ref=ET.parse(next((tmp/'reference').rglob(f'{f}.svg'))).getroot()
            # FFDec SVG does not emit BlendMode.ADD. Independently check its
            # symbol and affine placement; raw PlaceObject3 above pins ADD=8.
            u=next(u for u in ref.iter('{http://www.w3.org/2000/svg}use') if u.get('{https://www.free-decompiler.com/flash}characterId')=='512')
            matrix=list(map(float,re.findall(r'[-+]?(?:\d+\.\d+|\d+)',u.get('transform'))))
            row=next(v for v in rows[f][0] if v[1]==512)
            assert row[3]==205 and row[4]=='lighter'
            assert all(abs(x-y)<.001 for x,y in zip(matrix,[v/65536 if n<4 else v/20 for n,v in enumerate(row[2])]))
        for sym in sorted(leaves):
            l,r,top,bot=W['rect'](g(2,sym),2)[0]
            assert T['translated_origin'](next((tmp/'svg').rglob(f'{sym}.svg')))==(-l/20,-top/20)
            im=Image.open(next((tmp/'png').rglob(f'{sym}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
            rasters[sym]=(*im.size,im.tobytes(),None,(l,top))
    for group,frames in GROUPS.items():
        dest=out/('stock-grimmjow-'+group);dest.mkdir(parents=True,exist_ok=True)
        used={sym for f in frames for _,sym,*_ in rows[f][0]}
        tiles={l:rasters[l] for l in sorted({l for sym in used for l,*_ in children[sym]})}
        png,w,h,rects=W['build_atlas'](tiles);(dest/'actor.png').write_bytes(png)
        cells={l:[*rects[l],xy[0]/20,xy[1]/20] for l,(_,_,_,_,xy) in tiles.items()};faces={}
        if group=='motion':
            for role,key in [('small','url'),('big','big_url'),('bar','bar_url'),('win','win_url')]:
                name=fighter.find('face').get(key);buf=(assets.parent/name).read_bytes();im=Image.open(io.BytesIO(buf))
                path=Path(name).name.replace('_','-');(dest/path).write_bytes(buf)
                faces[role]=dict(path=path,width=im.width,height=im.height,sha256=sha(buf),source=name)
        audio={}
        for f,ids in CUES[group].items():
            for j,i in enumerate(ids):
                key=str(f) if j==0 else f'{f}-{j+1}'
                audio[key]=sound(g,i,dest/f'sound-{i}.wav',9400 if f==911 else None)
                if f==911:audio[key]['levels']=[0x5307,0x5555]
                if f==901:audio[key]['levels']=[0x33e4,0x32bd]
        voices={key:sound(g,i,dest/f'sound-{i}.wav') for key,i in {'hurt1':1,'hurt2':2,'die':3,'fly1':4,'fly2':5}.items()} if group=='reactions' else {}
        doc=(json.dumps(dict(schema='grimmjow-'+group+'/v1',actor=515,source=PIN,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},
             children={sym:children[sym] for sym in sorted(used)},cells=cells,faces=faces,audio=audio,voices=voices,
             atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
        (dest/'manifest.json').write_bytes(doc);print(group,sha(doc),w,h,len(png),len(doc))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for name in ('assets','jar','out'):p.add_argument(name,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
