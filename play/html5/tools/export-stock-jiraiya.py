#!/usr/bin/env python3
"""Extract the masked original ordinary Jiraiya F2/#371, private ZIP member."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha']
PIN='143b5c8d337e29fd94bfdb2155fdb15aa8332b26a70659f97b962f101ae925f1'
OUTER=(47114,0,0,49323,-13,-338)
GROUPS={'dash':set(range(25,40)), 'motion':{1,*range(10,23),*range(45,70),*range(1095,1179)},
        'j1':set(range(133,147)), 'reactions':{*range(984,1014),*range(1014,1054),*range(1072,1080),*range(1198,1221),*range(1228,1249)}}
CUES={'dash':{},'motion':{1097:369},'j1':{134:37},'reactions':{1200:370}}
# These two solid fill masks are source polygons, not visible pixels.
MASK_POINTS={32:[(826,1131),(-84,1131),(-84,-718),(826,-718)],
             368:[(2612,-117),(2612,1842),(1192,1798),(1192,-161)]}
PROBES={25,32,45,50,65,986,1001,1047,1097,1204}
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
                assert (f,dep,b[1]) in [(778,23,1),(778,25,1),(781,23,1),(781,25,1),(886,28,2)]
                filtered.add(dep)
            else:
                assert n==len(b)
                if flag&2 and not flag&1:filtered.discard(dep)
            slots[dep]=(sym,mat,name,color,clip)
        elif k==28:
            dep=W['u16'](b);del slots[dep];filtered.discard(dep)
        elif k==15 and f in wanted:
            assert b[2:]==b'\0';cues[f]=W['u16'](b)
        elif k==1:
            if f in wanted:
                assert not filtered;rows[f]=dict(slots)
            f+=1
    assert f==1258 and len(rows)==len(wanted)
    assert cues=={f:i for c in CUES.values() for f,i in c.items()}
    return rows
def sound(g,i,path):
    tag=g(14,i);assert tag[2] in (0x26,0x2e)
    hz=(5512,11025,22050,44100)[(tag[2]>>2)&3];count,seek=struct.unpack_from('<Ih',tag,3)
    pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=tag[9:],capture_output=True,check=True).stdout
    assert 0<=seek and (seek+count)*2<=len(pcm)
    with wave.open(str(path),'wb') as out:
        out.setparams((1,2,hz,0,'NONE','not compressed'));out.writeframes(pcm[seek*2:(seek+count)*2])
    return dict(id=i,path=path.name,bytes=path.stat().st_size,hz=hz,count=count,seek=seek,sha256=sha(path.read_bytes()))
def polygon(path):
    coords=list(map(float,re.findall(r'[-+]?(?:\d+\.\d+|\d+)',path)))
    return list(zip(coords[::2],coords[1::2]))
def transform(m,x,y):
    a,b,c,d,tx,ty=m
    return ((a*x+c*y)/65536+tx/20,(b*x+d*y)/65536+ty/20)
def export(assets,jar,out):
    source=assets/'fighter/jiraiya.swf';raw=source.read_bytes()
    assert sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/fighter.xml').read_bytes();assert sha(xml)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    fighter=ET.fromstring(xml).find("./fighter[@id='jiraiya']")
    assert fighter.find('file').attrib==dict(url='assets/fighter/jiraiya.swf',startFrame='1')
    root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i)
    assert W['frame_states'](root,2)[1][1]=={1:(371,OUTER,'mc')}
    assert W['frame_states'](W['tags'](g(39,5),4),1)[0][1]=={1:(4,W['IDENTITY'],None)}
    assert W['rect'](g(32,4),2)[0]==(0,1319,0,810)
    wanted=set.union(*GROUPS.values());states=tracked(W['tags'](g(39,371),4),wanted)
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
                if sym==19:
                    nested=g(39,19);assert W['u16'](nested,2)==18
                    anim=[]
                    for _,layers in J['tracked_frames'](W['tags'](nested,4),set(range(1,19))).values():
                        assert set(layers)=={1};leaf,cm,n,c=layers[1];assert n is None and c==J['COLOR_IDENTITY'];anim.append([leaf,cm])
                else:g(2,sym);anim=[[sym,W['IDENTITY']]]
                children[sym]=anim;leaves.update(leaf for leaf,_ in anim)
        assert visual or 28<=f<=31
        assert not masks or len(masks)==1 and all(dep==24 for dep,*_ in visual)
        rows[f]=[visual,marks.get('bdmn'),marks.get('k1atm'),masks]
    assert sorted(f for f in wanted if rows[f][2] is not None)==[134,135]
    assert rows[134][2]==(38192,0,0,40426,462,-636) and rows[134][1]==(42591,0,0,119662,-330,-980)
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
            assert len(paths)==1 and paths[0].get('fill')=='#0000ff' and paths[0].get('stroke')=='none'
            coords=polygon(paths[0].get('d'));assert coords[0]==coords[-1] and [(round(x*20),round(y*20)) for x,y in coords[:-1]]==points
        ffdec(tmp/'reference','371','svg','sprite','371:'+','.join(map(str,sorted(PROBES))))
        # Independent FFDec sprite ClipPath validates the raw-tag projection
        # against original rendered masks, including the slanted #368 shape.
        for f in sorted(PROBES):
            ref=ET.parse(next((tmp/'reference').rglob(f'{f}.svg'))).getroot()
            clips=list(ref.iter('{http://www.w3.org/2000/svg}clipPath'));assert len(clips)==1
            refpoints=polygon(list(clips[0])[0].get('d'))
            if len(refpoints)>4:refpoints=refpoints[:-1]
            _,_,sym,m,_=rows[f][3][0]
            actual=[transform(m,x/20,y/20) for x,y in MASK_POINTS[sym]]
            assert len(refpoints)==4 and all(min(math.dist(p,q) for q in refpoints)<.02 for p in actual),(f,actual,refpoints)
        for sym in sorted(leaves):
            l,r,top,bot=W['rect'](g(2,sym),2)[0]
            assert T['translated_origin'](next((tmp/'svg').rglob(f'{sym}.svg')))==(-l/20,-top/20)
            im=Image.open(next((tmp/'png').rglob(f'{sym}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
            rasters[sym]=(*im.size,im.tobytes(),None,(l,top))
    for group,frames in GROUPS.items():
        dest=out/('stock-jiraiya-'+group);dest.mkdir(parents=True,exist_ok=True)
        used={sym for f in frames for _,sym,_,_ in rows[f][0]}
        tiles={l:rasters[l] for l in sorted({l for sym in used for l,_ in children[sym]})}
        png,w,h,rects=W['build_atlas'](tiles);(dest/'actor.png').write_bytes(png)
        cells={l:[*rects[l],xy[0]/20,xy[1]/20] for l,(_,_,_,_,xy) in tiles.items()};faces={}
        if group=='motion':
            for role,key in [('small','url'),('big','big_url'),('bar','bar_url'),('win','win_url')]:
                name=fighter.find('face').get(key);buf=(assets.parent/name).read_bytes();im=Image.open(io.BytesIO(buf))
                path=Path(name).name.replace('_','-');(dest/path).write_bytes(buf)
                faces[role]=dict(path=path,width=im.width,height=im.height,sha256=sha(buf),source=name)
        audio={f:sound(g,i,dest/f'sound-{i}.wav') for f,i in CUES[group].items()}
        voices={'hurt':sound(g,1,dest/'sound-1.wav')} if group=='reactions' else {}
        masks={i:MASK_POINTS[i] for i in sorted({s for f in frames for _,_,s,_,_ in rows[f][3]})}
        doc=(json.dumps(dict(schema='jiraiya-'+group+'/v1',actor=371,source=PIN,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},masks=masks,
             children={sym:children[sym] for sym in sorted(used)},cells=cells,faces=faces,audio=audio,voices=voices,
             atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
        (dest/'manifest.json').write_bytes(doc);print(group,sha(doc),w,h,len(png),len(doc))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for name in ('assets','jar','out'):p.add_argument(name,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
