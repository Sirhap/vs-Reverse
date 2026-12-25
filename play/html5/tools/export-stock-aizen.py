#!/usr/bin/env python3
"""Extract the masked original ordinary Aizen F2/#638, private ZIP member."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha']
PIN='d3a9d5cb18acc3757b35eacaf6589ddb64f7c4c63bdf6f716a686e443199433c'
OUTER=(62543,0,0,62543,-13,-474)
GROUPS={'dash':set(range(39,48)), 'motion':{1,*range(10,27),*range(53,78),*range(1550,1608)},
        'j1':set(range(177,196)), 'reactions':{*range(1446,1464),*range(1464,1518),*range(1526,1537),*range(1627,1673),*range(1690,1717)}}
CUES={'dash':{}, 'motion':{1553:623,1566:636},'j1':{180:97},'reactions':{1526:611,1536:618,1630:454}}
MASK_POINTS={31:[(1039,-215),(1039,1210),(239,1210),(239,-215)],
             34:[(1393,-2),(1393,1708),(233,1708),(233,-2)]}
NESTED={13:9,37:4,598:8,382:7}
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
                if f==1631:
                    assert b[1]==2 and b[n:]==b'\3';blend="multiply"
                else:
                    filtered.add(dep)
            else:
                assert n==len(b)
                if flag&2 and not flag&1:filtered.discard(dep)
            slots[dep]=(sym,mat,name,color,clip,blend,start)
        elif k==28:
            dep=W['u16'](b);del slots[dep];filtered.discard(dep)
        elif k==15 and f in wanted:
            assert b[2:]=={1526:bytes.fromhex('080100000000e433bd32'),1536:bytes.fromhex('0ab8240000010000000007535555')}.get(f,b'\0');cues[f]=W['u16'](b)
        elif k==1:
            if f in wanted:
                assert not filtered;rows[f]=dict(slots)
            f+=1
    assert f==1731 and len(rows)==len(wanted)
    assert cues=={f:i for c in CUES.values() for f,i in c.items()}
    return rows
def sound(g,i,path,clip=None):
    tag=g(14,i);assert tag[2]>>4==2
    hz=(5512,11025,22050,44100)[(tag[2]>>2)&3]; channels=(tag[2]&1)+1
    count,seek=struct.unpack_from('<Ih',tag,3);mp3=tag[9:]
    if i in (611,618):
        tail=bytes.fromhex({611:"ff030c00000026",618:"3f0e0e00000001"}[i]);assert mp3.endswith(tail);mp3=mp3[:-len(tail)]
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
    source=assets/'fighter/aizen.swf';raw=source.read_bytes()
    assert sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/fighter.xml').read_bytes();assert sha(xml)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    fighter=ET.fromstring(xml).find("./fighter[@id='aizen']")
    assert fighter.find('file').attrib==dict(url='assets/fighter/aizen.swf',startFrame='1')
    assert fighter.find('bgm').attrib==dict(url='assets/bgm/bleachboss.mp3',rate='100')
    root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i)
    assert W['frame_states'](root,2)[1][1]=={1:(638,OUTER,'mc')}
    assert W['frame_states'](W['tags'](g(39,14),4),1)[0][1]=={1:(4,W['IDENTITY'],None)}
    assert W['rect'](g(32,4),2)[0]==(0,1319,0,810)
    wanted=set.union(*GROUPS.values());states=tracked(W['tags'](g(39,638),4),wanted)
    rows={};children={};leaves=set()
    for f,slots in states.items():
        visual=[];marks={};masks=[]
        for dep,(sym,mat,name,color,clip,blend,start) in sorted(slots.items()):
            if name:
                assert name in ('AImain','bdmn','k1atm') and (name=='AImain' or sym==14) and clip is None
                if name!='AImain':marks[name]=mat
                continue
            assert color[0][:3]==(256,256,256) and color[1]==(0,0,0,0) and 0<=color[0][3]<=256
            if clip is not None:
                assert dep in (25,26) and clip in (27,28,29) and sym in MASK_POINTS
                masks.append([dep,clip,sym,mat,color[0][3]]);continue
            if color[0][3]==0:continue
            visual.append([dep,sym,mat,color[0][3],blend,max(0,f-start)])
            if sym not in children:
                if sym==37:
                    nested=g(39,sym);assert W['u16'](nested,2)==4
                    tags=list(W['tags'](nested,4))
                    assert [k for k,b in tags if k!=45]==[26,26,1,1,26,1,1,0]
                    def placement(b):
                        return J['matrix'](b,5 if b[0]&2 else 3)[0]
                    assert tags[1][1][0]==70 and W['u16'](tags[1][1],3)==34 and W['u16'](tags[1][1],len(tags[1][1])-2)==3
                    mask=placement(tags[1][1]);assert W['u16'](tags[2][1],3)==36
                    first=placement(tags[2][1]);second=placement(tags[5][1])
                    anim=[[36,first,mask],[36,first,mask],[36,second,mask],[36,second,mask]]
                elif sym in NESTED:
                    nested=g(39,sym);count=NESTED[sym];assert W['u16'](nested,2)==count
                    anim=[]
                    for _,layers in J['tracked_frames'](W['tags'](nested,4),set(range(1,count+1))).values():
                        assert set(layers)=={1};leaf,cm,n,c=layers[1];assert n is None and c==J['COLOR_IDENTITY'];anim.append([leaf,cm])
                else:
                    g(2,sym);anim=[[sym,W['IDENTITY']]]
                children[sym]=anim;leaves.update(v[0] for v in anim)
        assert bool(visual)==(f not in (41,42,43))
        rows[f]=[visual,marks.get('bdmn'),marks.get('k1atm'),masks]
    assert sorted(f for f in wanted if rows[f][2] is not None)==[180,181]
    assert rows[180][2]==(90356,0,0,100259,-696,-937)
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
            assert len(paths)==(2 if sym==31 else 1) and paths[0].get('fill')=='#ffffff' and paths[0].get('stroke')=='none'
            coords=polygon(paths[0].get('d'));assert coords[0]==coords[-1] and [(round(x*20),round(y*20)) for x,y in coords[:-1]]==points
        probes={39,40,45,53,55,68,73,177,180}
        ffdec(tmp/'reference','638','svg','sprite','638:'+','.join(map(str,sorted(probes))))
        for f in sorted(probes):
            ref=ET.parse(next((tmp/'reference').rglob(f'{f}.svg'))).getroot()
            clips=list(ref.iter('{http://www.w3.org/2000/svg}clipPath'))
            enclosing=[]
            for depth,end,sym,m,_ in rows[f][3]:
                actual=[transform(m,x/20,y/20) for x,y in MASK_POINTS[sym]]
                xs=[v[0] for v in actual];ys=[v[1] for v in actual]
                left,right,top,bot=min(xs),max(xs),min(ys),max(ys)
                for lo,hi,l,r,t,b in enclosing:
                    if lo<depth<=hi:left,right,top,bot=max(left,l),min(right,r),max(top,t),min(bot,b)
                enclosing.append((depth,end,left,right,top,bot))
                actual=[(left,top),(right,top),(right,bot),(left,bot)]
                matches=[polygon(list(c)[0].get('d')) for c in clips]
                assert any(len(v)==4 and all(min(math.dist(p,q) for q in v)<.03 for p in actual) for v in matches),(f,actual,matches)
        for sym in sorted(leaves):
            l,r,top,bot=W['rect'](g(2,sym),2)[0]
            assert T['translated_origin'](next((tmp/'svg').rglob(f'{sym}.svg')))==(-l/20,-top/20)
            im=Image.open(next((tmp/'png').rglob(f'{sym}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
            rasters[sym]=(*im.size,im.tobytes(),None,(l,top))
    for group,frames in GROUPS.items():
        dest=out/('stock-aizen-'+group);dest.mkdir(parents=True,exist_ok=True)
        used={sym for f in frames for _,sym,*_ in rows[f][0]}
        tiles={l:rasters[l] for l in sorted({l for sym in used for l,*_ in children[sym]})}
        png,w,h,rects=W['build_atlas'](tiles);(dest/'actor.png').write_bytes(png)
        cells={l:[*rects[l],xy[0]/20,xy[1]/20] for l,(_,_,_,_,xy) in tiles.items()};faces={}
        if group=='motion':
            for role,key in [('small','url'),('big','big_url'),('bar','bar_url'),('win','win_url')]:
                name=fighter.find('face').get(key);buf=(assets.parent/name).read_bytes();im=Image.open(io.BytesIO(buf))
                path=Path(name).name.replace('_','-');(dest/path).write_bytes(buf)
                faces[role]=dict(path=path,width=im.width,height=im.height,sha256=sha(buf),source=name)
        audio={f:sound(g,i,dest/f'sound-{i}.wav',9400 if f==1536 else None) for f,i in CUES[group].items()}
        if group=="reactions":audio[1536]['levels']=[0x5307,0x5555]
        if group=="reactions":audio[1526]["levels"]=[0x33e4,0x32bd]
        voices={'hurt':sound(g,1,dest/'sound-1.wav')} if group=='reactions' else {}
        masks={i:MASK_POINTS[i] for i in sorted({s for f in frames for _,_,s,_,_ in rows[f][3]})}
        doc=(json.dumps(dict(schema='aizen-'+group+'/v1',actor=638,source=PIN,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},masks=masks,
             children={sym:children[sym] for sym in sorted(used)},cells=cells,faces=faces,audio=audio,voices=voices,
             atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
        (dest/'manifest.json').write_bytes(doc);print(group,sha(doc),w,h,len(png),len(doc))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for name in ('assets','jar','out'):p.add_argument(name,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
