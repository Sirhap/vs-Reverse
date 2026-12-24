#!/usr/bin/env python3
"""Extract the masked original ordinary Kenpachi F2/#503, private ZIP member."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha']
PIN='3cc7d6c3c9f40ade354bf09f2b574fbd6c7a7ee5803d860c2e8d59d68c2eaa4f'
OUTER=(65536,0,0,65582,-13,-478)
GROUPS={'dash':set(range(23,35)), 'motion':{1,*range(10,19),*range(43,68),*range(1145,1190)},
        'j1':set(range(136,149)), 'reactions':{*range(1036,1111),*range(1122,1133),*range(1202,1221),*range(1232,1247)}}
CUES={'dash':{}, 'motion':{1151:498},'j1':{138:55},'reactions':{1125:491,1206:277}}
# Original victory silhouettes are concave source polygons, not visible pixels.
MASK_POINTS={499:[(1085,432),(1085,512),(1052,512),(1052,752),(1255,752),(1255,1658),(0,1658),(0,280),(1255,280),(1255,432)],
             502:[(630,432),(630,512),(599,512),(599,752),(795,752),(795,1658),(-420,1658),(-420,1491),(-342,1491),(-342,1231),(-420,1231),(-420,280),(795,280),(795,432)]}
PROBES={1202,1205,1208,1220}
NESTED={12:12,43:6,50:9}
def tracked(root,wanted):
    slots={};rows={};cues={};f=1;filtered=set()
    for k,b in root:
        if k in (26,70):
            flag=b[0];assert not flag&128
            dep=W['u16'](b,1 if k==26 else 2);n=3 if k==26 else 4
            sym,mat,name,color,clip=slots[dep] if flag&1 else (None,W['IDENTITY'],None,J['COLOR_IDENTITY'],None)
            if flag&2:sym=W['u16'](b,n);n+=2
            if flag&4:mat,n=J['matrix'](b,n)
            if flag&8:color,n=J['color_transform'](b,n)
            if flag&16:n+=2
            if flag&32:end=b.index(0,n);name=b[n:end].decode();n=end+1
            if flag&64:clip=W['u16'](b,n);n+=2
            if k==70:
                # Unselected filtered super attacks; never silently remove a
                # filter from a requested pose. Preserve the display identity.
                assert f in (105,407,461,532,673,915,984)
                filtered.add(dep)
            else:
                assert n==len(b)
                if flag&2 and not flag&1:filtered.discard(dep)
            slots[dep]=(sym,mat,name,color,clip)
        elif k==28:
            dep=W['u16'](b);del slots[dep];filtered.discard(dep)
        elif k==15 and f in wanted:
            assert b[2:]==(bytes.fromhex('0ab8240000010000000007535555') if f==1125 else b'\0');cues[f]=W['u16'](b)
        elif k==1:
            if f in wanted:
                assert not filtered;rows[f]=dict(slots)
            f+=1
    assert f==1262 and len(rows)==len(wanted)
    assert cues=={f:i for c in CUES.values() for f,i in c.items()}
    return rows
def sound(g,i,path,clip=None):
    tag=g(14,i);assert tag[2]>>4==2
    hz=(5512,11025,22050,44100)[(tag[2]>>2)&3]; channels=(tag[2]&1)+1
    count,seek=struct.unpack_from('<Ih',tag,3);mp3=tag[9:]
    if i==491:
        tail=bytes.fromhex("3f0e0e00000001");assert mp3.endswith(tail);mp3=mp3[:-len(tail)]
    pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=mp3,capture_output=True,check=True).stdout
    assert 0<=seek and (seek+count)*2*channels<=len(pcm)
    count0=count
    if clip is not None:
        assert channels==1 and hz==22050 and clip%2==0
        count=clip//2;assert count<=count0
    with wave.open(str(path),'wb') as file:
        file.setparams((channels,2,hz,0,'NONE','not compressed'));file.writeframes(pcm[seek*2*channels:(seek+count)*2*channels])
    return dict(id=i,path=path.name,bytes=path.stat().st_size,hz=hz,channels=channels,count=count,sourceCount=count0,seek=seek,sha256=W['sha'](path.read_bytes()))
def polygon(path):
    coords=list(map(float,re.findall(r'[-+]?(?:\d+\.\d+|\d+)',path)))
    return list(zip(coords[::2],coords[1::2]))
def transform(m,x,y):
    a,b,c,d,tx,ty=m
    return ((a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20)
def export(assets,jar,out):
    source=assets/'fighter/kenpachi.swf';raw=source.read_bytes()
    assert sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/fighter.xml').read_bytes();assert sha(xml)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    fighter=ET.fromstring(xml).find("./fighter[@id='kenpachi']")
    assert fighter.find('file').attrib==dict(url='assets/fighter/kenpachi.swf',startFrame='1')
    assert fighter.find('bgm').attrib==dict(url='assets/bgm/bleach.mp3',rate='80')
    root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i)
    assert W['frame_states'](root,2)[1][1]=={1:(503,OUTER,'mc')}
    assert W['frame_states'](W['tags'](g(39,5),4),1)[0][1]=={1:(4,W['IDENTITY'],None)}
    assert W['rect'](g(32,4),2)[0]==(0,1319,0,810)
    wanted=set.union(*GROUPS.values());states=tracked(W['tags'](g(39,503),4),wanted)
    rows={};children={};leaves=set()
    for f,slots in states.items():
        visual=[];marks={};masks=[]
        for dep,(sym,mat,name,color,clip) in sorted(slots.items()):
            if name:
                assert name in ('AImain','bdmn','k1atm') and (name=='AImain' or sym==5) and clip is None
                if name!='AImain':marks[name]=mat
                continue
            assert color[0][:3]==(256,256,256) and color[1]==(0,0,0,0) and 0<=color[0][3]<=256
            if clip is not None:
                assert dep==23 and clip==25 and sym in MASK_POINTS
                masks.append([dep,clip,sym,mat,color[0][3]]);continue
            if color[0][3]==0:continue
            visual.append([dep,sym,mat,color[0][3]])
            if sym not in children:
                if sym in NESTED:
                    nested=g(39,sym);count=NESTED[sym];assert W['u16'](nested,2)==count
                    anim=[]
                    for _,layers in J['tracked_frames'](W['tags'](nested,4),set(range(1,count+1))).values():
                        assert set(layers)=={1};leaf,cm,n,c=layers[1];assert n is None and c==J['COLOR_IDENTITY'];anim.append([leaf,cm])
                else:g(2,sym);anim=[[sym,W['IDENTITY']]]
                children[sym]=anim;leaves.update(leaf for leaf,_ in anim)
        assert bool(visual)==(f not in (26,27,28,29))
        assert not masks or len(masks)==1 and all(dep==24 for dep,*_ in visual)
        rows[f]=[visual,marks.get('bdmn'),marks.get('k1atm'),masks]
    assert sorted(f for f in wanted if rows[f][2] is not None)==[137,138]
    assert rows[137][2]==(92668,0,0,55313,-775,-376) and rows[137][1]==(26443,0,0,101731,-281,-797)
    rasters={}
    with TemporaryDirectory() as tmp:
        tmp=Path(tmp);ids=','.join(map(str,sorted(leaves|set(MASK_POINTS))))
        def ffdec(path,select,fmt,item,frames=None):
            cmd=['java','-Djava.awt.headless=true','-Xmx480m','-jar',str(jar),'-selectid',select]
            if frames:cmd+=['-select',frames]
            proc=subprocess.run(cmd+['-zoom','1','-format',item+':'+fmt,'-export',item,str(path),str(source)],capture_output=True,check=True,timeout=180)
            assert b'Export finished.' in proc.stdout
        ffdec(tmp/'svg',ids,'svg','shape');ffdec(tmp/'png',','.join(map(str,sorted(leaves))),'png','shape')
        for sym,points in MASK_POINTS.items():
            svg=next((tmp/'svg').rglob(f'{sym}.svg'));x=ET.parse(svg).getroot();paths=list(x.iter('{http://www.w3.org/2000/svg}path'))
            assert len(paths)==1 and paths[0].get('fill')=='#ffffff' and paths[0].get('stroke')=='none'
            coords=polygon(paths[0].get('d'));assert coords[0]==coords[-1] and [(round(x*20),round(y*20)) for x,y in coords[:-1]]==points
        ffdec(tmp/'reference','503','svg','sprite','503:'+','.join(map(str,sorted(PROBES))))
        # Independent FFDec sprite ClipPath validates the raw-tag projection
        # against original rendered masks, including both concave masks.
        for f in sorted(PROBES):
            ref=ET.parse(next((tmp/'reference').rglob(f'{f}.svg'))).getroot()
            clips=list(ref.iter('{http://www.w3.org/2000/svg}clipPath'));assert len(clips)==1
            refpoints=polygon(list(clips[0])[0].get('d'))
            if refpoints[0]==refpoints[-1]:refpoints=refpoints[:-1]
            _,_,sym,m,_=rows[f][3][0]
            actual=[transform(m,x/20,y/20) for x,y in MASK_POINTS[sym]]
            assert len(refpoints)==len(actual) and all(min(math.dist(p,q) for q in refpoints)<.02 for p in actual),(f,actual,refpoints)
        for sym in sorted(leaves):
            l,r,top,bot=W['rect'](g(2,sym),2)[0]
            assert T['translated_origin'](next((tmp/'svg').rglob(f'{sym}.svg')))==(-l/20,-top/20)
            im=Image.open(next((tmp/'png').rglob(f'{sym}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
            rasters[sym]=(*im.size,im.tobytes(),None,(l,top))
    for group,frames in GROUPS.items():
        dest=out/('stock-kenpachi-'+group);dest.mkdir(parents=True,exist_ok=True)
        used={sym for f in frames for _,sym,_,_ in rows[f][0]}
        tiles={l:rasters[l] for l in sorted({l for sym in used for l,_ in children[sym]})}
        png,w,h,rects=W['build_atlas'](tiles);(dest/'actor.png').write_bytes(png)
        cells={l:[*rects[l],xy[0]/20,xy[1]/20] for l,(_,_,_,_,xy) in tiles.items()};faces={}
        if group=='motion':
            for role,key in [('small','url'),('big','big_url'),('bar','bar_url'),('win','win_url')]:
                name=fighter.find('face').get(key);buf=(assets.parent/name).read_bytes();im=Image.open(io.BytesIO(buf))
                path=Path(name).name.replace('_','-');(dest/path).write_bytes(buf)
                faces[role]=dict(path=path,width=im.width,height=im.height,sha256=sha(buf),source=name)
        audio={f:sound(g,i,dest/f'sound-{i}.wav',9400 if f==1125 else None) for f,i in CUES[group].items()}
        if group=='reactions':audio[1125]['levels']=[0x5307,0x5555]
        voices={'hurt':sound(g,1,dest/'sound-1.wav')} if group=='reactions' else {}
        masks={i:MASK_POINTS[i] for i in sorted({s for f in frames for _,_,s,_,_ in rows[f][3]})}
        doc=(json.dumps(dict(schema='kenpachi-'+group+'/v1',actor=503,source=PIN,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},masks=masks,
             children={sym:children[sym] for sym in sorted(used)},cells=cells,faces=faces,audio=audio,voices=voices,
             atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
        (dest/'manifest.json').write_bytes(doc);print(group,sha(doc),w,h,len(png),len(doc))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for name in ('assets','jar','out'):p.add_argument(name,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
