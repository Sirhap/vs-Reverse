#!/usr/bin/env python3
"""Extract ordinary Didala #524 from the supplied BVN3.3 ZIP's original members."""
import argparse, io, json, math, runpy, struct, subprocess, wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image

TOOLS = Path(__file__).parent
W = runpy.run_path(str(TOOLS / 'export-stock-walk.py'))
T = runpy.run_path(str(TOOLS / 'export-stock-title-menu.py'))
J = T['_SPRITES']
SHA = '3af9755efc048c4d68229105d9faf77080d98df4e7abd94d87d1e3c796ef78c7'
OUTER = (65536, 0, 0, 65582, -13, -478)
GROUPS={'throw1':set(range(411,427)), 'throw2':set(range(433,471)),
        'air-u':set(range(97,116)), 'air-j':set(range(80,92)), 'dash':set(range(29,44)), 'motion':{1,*range(10,27),*range(45,70),*range(989,1074)},
        'j1':set(range(125,136)), 'reactions':{*range(883,907),*range(907,957),*range(969,982),*range(1090,1116),*range(1120,1144)},
        'chain':{*range(141,159),*range(160,180),*range(182,210)},
        'direction-j':{*range(215,246),*range(250,270),*range(271,290)},
        'ground-u':{*range(301,326),*range(334,379),*range(380,404)},
        'bisha':set(range(478,583)),'bisha-up':set(range(583,709)),'bisha-super':set(range(709,844))}
CUES={'throw1':{416:[100,101]},'throw2':{440:74,448:279},
      'air-u':{},'air-j':{82:46},'ground-u':{302:100,304:75,339:205,343:101,355:62,381:100,382:32},'direction-j':{216:74,219:130,252:100,253:101,272:46},'chain':{145:46,162:100,163:101,184:110,186:101},'dash':{30:32},'motion':{993:358,1004:522,1057:358},'j1':{128:46},'reactions':{971:32,1095:523},
      'bisha':{501:[338,339],533:[347],539:[279]},
      'bisha-up':{593:[358],622:[338,379],649:[347],656:[279]},
      'bisha-super':{716:[384],730:[358],749:[402],774:[347],778:[279],800:[279],804:[279],808:[279]}}
THROW_MARKS={'throw1':{412:'sh1atm',413:'sh1atm',419:'sh12atm',420:'sh12atm'},
             'throw2':{434:'sh2atm',435:'sh2atm',448:'sh22atm',449:'sh22atm'}}
BISHA_GROUPS=('bisha','bisha-up','bisha-super')
BISHA_MARKS={'bisha':{**{f:'bsatm' for f in range(501,539)},**{f:'bs2atm' for f in range(539,546)}},
             'bisha-up':{**{f:'sbs1atm' for f in range(622,650)},**{f:'sbsatm' for f in range(655,663)}},
             'bisha-super':{**{f:'cbs1atm' for f in (*range(778,781),*range(800,803),*range(804,807))},**{f:'cbsatm' for f in range(808,811)}}}
BISHA_BLEND={4:'screen',5:'lighten'}
FACE_SHA={3:'a3d2796fc9329ffeb00b83779959b4685dee85d863536c6ca8ea0ab9f4a674c5',2:'a68df20b79518131c2ac7ee961ba82437dbe110ebbf162aec84c9940071e49e4'}
VOICES={'hurt':1}
def shared_sound(i,base,frame):
    folder=TOOLS.parent/'assets'/('stock-didala-'+base)
    record=json.loads((folder/'manifest.json').read_bytes())['audio'][str(frame)]
    assert record['id']==i and W['sha']((folder/record['path']).read_bytes())==record['sha256']
    return dict(record,path=f"../{folder.name}/{record['path']}")
NESTED={15:12,41:6,125:1,500:5,505:6,510:6,521:12,328:9,346:9,399:2,489:35,497:1}
def pack_shelves(tiles,max_width=4096):
    x=1;y=1;row_h=0;rects={};used_w=1
    for leaf in sorted(tiles):
        w,h=tiles[leaf][:2]
        if x+w+1>max_width and x>1:
            y+=row_h+1;x=1;row_h=0
        rects[leaf]=(x,y,w,h)
        x+=w+1;row_h=max(row_h,h);used_w=max(used_w,x)
    grid_w=used_w;grid_h=y+row_h+1
    data=bytearray(grid_w*grid_h*4)
    for leaf,(sx,sy,w,h) in rects.items():
        raw=tiles[leaf][2]
        for row in range(h):
            start=((sy+row)*grid_w+sx)*4
            data[start:start+w*4]=raw[row*w*4:(row+1)*w*4]
    return W['as_png'](grid_w,grid_h,bytes(data)),grid_w,grid_h,rects
def color_id(leaf,mul,add):
    if isinstance(add,tuple):
        assert (mul,add)==(256,(255,0,0));return 100000000+leaf
    return leaf if (mul,add)==(256,0) else 1000000+leaf*65536+mul*256+add
def decode_sound(g,i,path):
    tag=g(14,i);assert tag[2]>>4==2
    hz=(5512,11025,22050,44100)[(tag[2]>>2)&3]; channels=(tag[2]&1)+1
    count,seek=struct.unpack_from('<Ih',tag,3);mp3=tag[9:]
    if i in (62,130,402):
        # Native #130/#62/#402 consist of full 576-sample MPEG2.5 frames,
        # followed by seven authored non-frame bytes. Keep declared PCM.
        frames,tail=(16,'ff030c000000ca') if i==130 else (20,'ff03140000007f') if i==62 else (14,'ff030c00000026')
        end=104*frames;assert count==576*frames and seek==0 and len(mp3)==end+7 and mp3[-7:]==bytes.fromhex(tail)
        assert all(mp3[k:k+2]==b'\xff\xe3' for k in range(0,end,104));mp3=mp3[:end]
    pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=mp3,capture_output=True,check=True).stdout
    assert 0<=seek and (seek+count)*2*channels<=len(pcm)
    count0=count
    with wave.open(str(path),'wb') as file:
        file.setparams((channels,2,hz,0,'NONE','not compressed'));file.writeframes(pcm[seek*2*channels:(seek+count)*2*channels])
    return dict(id=i,path=path.name,bytes=path.stat().st_size,hz=hz,channels=channels,count=count,sourceCount=count0,seek=seek,sha256=W['sha'](path.read_bytes()))
def export(assets,jar,out):
    source=assets/'fighter/didala.swf'; raw=source.read_bytes()
    assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    cfg=(assets/'config/fighter.xml').read_bytes()
    assert W['sha'](cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    fighter=ET.fromstring(cfg).find("./fighter[@id='didala']")
    assert fighter.find('file').attrib==dict(url='assets/fighter/didala.swf',startFrame='1')
    t=W['load_timeline'](raw); g=lambda k,i:W['definition'](t,k,i)
    def shape_rect(i):
        for tag in (2,22,32,83):
            try:payload=g(tag,i)
            except ValueError:continue
            return W['rect'](payload,2)[0]
        raise ValueError(f'Missing source shape {i}')
    assert W['frame_states'](t,2)[1][1]=={1:(524,OUTER,'mc')}
    assert W['frame_states'](W['tags'](g(39,5),4),1)[0][1]=={1:(4,W['IDENTITY'],None)}
    assert W['rect'](g(32,4),2)[0]==(0,1319,0,810)
    air_sounds=[]
    wanted=set.union(*GROUPS.values()); cues={};tags=[];f=1; filtered=set();placed={};phases={};blends={};blends_at={}
    for k,b in W['tags'](g(39,524),4):
        if k in (26,70):
            flag=b[0];dep=W['u16'](b,1 if k==26 else 2);n=3 if k==26 else 4
            if flag&2:
                placed[dep]=f
                n+=2
            if flag&4:_,n=J['matrix'](b,n)
            if flag&8:_,n=J['color_transform'](b,n)
            if flag&16:n+=2
            if flag&32:n=b.index(0,n)+1
            if flag&2 and not flag&1:filtered.discard(dep)
            if k==70 and 478<=f<=843:
                # Super cut-in PlaceObject3 layers carry only BlendMode (4=screen, 5=lighten), no filter or clip depth.
                assert flag==22 and b[1]==2 and n+1==len(b) and b[n] in BISHA_BLEND
                blends[dep]=b[n]
                k,b=26,bytes([flag])+b[2:n]
            else:
                if flag&2 and not flag&1:blends[dep]=1
                if k==70 or flag&64:
                    # Track filtered/masked layers until removal; no selected pose
                    # may contain them.
                    filtered.add(dep)
                    if flag&64:flag&=~64;blends.pop(dep,None)
                    k,b=26,bytes([flag])+b[2:n] if k==70 else bytes([flag])+b[1:n]
        elif k==28:
            dep=W['u16'](b);filtered.discard(dep);placed.pop(dep,None);blends.pop(dep,None)
        if k==15 and f in wanted:
            expected={82:bytes.fromhex('02a6140000'),355:bytes.fromhex('0138180000'),219:bytes.fromhex('080100000000453e6c3f'),993:bytes.fromhex('080100000000f041083f'),1057:bytes.fromhex('080100000000f041083f')}
            assert b[2:]==expected.get(f,b'\0')
            if f==99:air_sounds.append(W['u16'](b))
            elif f==416 or 478<=f<=843:cues.setdefault(f,[]).append(W['u16'](b))
            else:cues[f]=W['u16'](b)
        tags.append((k,b))
        if k==1:
            assert f not in wanted or not filtered
            if f in wanted:phases[f]=dict(placed);blends_at[f]={d:c for d,c in blends.items() if c!=1}
            f+=1
    assert air_sounds==([74,75] if 'air-u' in GROUPS else [])
    assert f==1153
    assert cues=={f:i for c in CUES.values() for f,i in c.items()}
    states=J['tracked_frames'](tags,wanted);rows={};children={}; leaves=set();variants={};spawns={}
    for f,(label,slots) in states.items():
        visual=[];markers={}
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            if name:
                if name in ('zh1atm','zh3atm','tzatm'):
                    assert sym=={'zh1atm':198,'zh3atm':268,'tzatm':73}[name] and mat[:4]==W['IDENTITY'][:4]
                    if f in (99,304,382):spawns[sym]=mat
                    continue
                assert name in ('AImain','bdmn','tkatm','k1atm','k2atm','k3atm','k4atm','kj1atm','kj2atm','kj21atm','zh21atm','zh2atm','sh1atm','sh12atm','sh2atm','sh22atm','bsatm','bs2atm','sbs1atm','sbsatm','cbs1atm','cbsatm') and (name=='AImain' or sym in (5,59))
                if name!='AImain':markers[name]=mat
                continue
            mul=color[0][0];add=color[1][0]
            if color==((256,256,256,256),(255,0,0,0)):add=(255,0,0)
            else:
                assert color==((mul,mul,mul,256),(add,add,add,0))
                assert (mul,add) in {(256,0),(171,85),(85,170),(0,255),(64,191),(128,128),(192,64),(189,66),(151,104),(113,142),(76,179),(38,217)}
            key=color_id(sym,mul,add)
            item=[key,mat,256,max(0,f-phases[f][dep])]
            if 478<=f<=843 and blends_at[f].get(dep,1)!=1:
                item.append(BISHA_BLEND[blends_at[f][dep]])
            visual.append(item)
            if key not in children:
                if sym in NESTED:
                    st=g(39,sym);count=W['u16'](st,2);assert count==NESTED[sym]
                    anim=[]
                    for _,layer in J['tracked_frames'](W['tags'](st,4),set(range(1,count+1))).values():
                        assert len(layer)==1 or (sym==489 and not layer)
                        if not layer:anim.append(None);continue
                        leaf,cm,n,c=next(iter(layer.values()));assert n is None and c==J['COLOR_IDENTITY']
                        anim.append([leaf,cm])
                else:anim=[[sym,W['IDENTITY']]]
                leaves.update(entry[0] for entry in anim if entry is not None)
                children[key]=[[color_id(entry[0],mul,add),entry[1]] if entry is not None else None for entry in anim]
                for entry in anim:
                    if entry is not None:variants[color_id(entry[0],mul,add)]=(entry[0],mul,add)
        assert bool(visual)==(f not in (33,34,35,973,974,975))
        labels=[k for k in markers if k.endswith('atm')];assert len(labels)<=1
        rows[f]=[visual,markers.get('bdmn'),markers.get(labels[0]) if labels else None]
        if 411<=f<427 or 433<=f<471:
            group='throw1' if f<427 else 'throw2'
            mark=labels[0] if labels else None
            assert mark==THROW_MARKS[group].get(f) and ('bdmn' in markers)==(group=='throw1')
            rows[f].append(mark)
        if 478<=f<=843:
            group='bisha' if f<583 else 'bisha-up' if f<709 else 'bisha-super'
            mark=labels[0] if labels else None
            assert mark==BISHA_MARKS[group].get(f)
            rows[f].append(mark)
    expected=set()
    for group,marks in THROW_MARKS.items():
        if group in GROUPS:expected.update(marks)
    if 'air-j' in GROUPS:expected.update(range(82,85))
    if 'j1' in GROUPS:expected.update([127,128]);assert rows[128][2]==(38192,0,0,40426,93,-486)
    if 'chain' in GROUPS:expected.update([145,146,147,164,165,166,186,187,188])
    if 'direction-j' in GROUPS:expected.update([219,220,221,253,254,255,271,272,273])
    if 'ground-u' in GROUPS:expected.update(range(343,360))
    for group,marks in BISHA_MARKS.items():
        if group in GROUPS:expected.update(marks)
    assert set(f for f in wanted if rows[f][2] is not None)==expected
    shots={}
    groups={'ground-u':(198,268),'air-u':(73,)}
    expected_shots={symbol for group in GROUPS for symbol in groups.get(group,())}
    assert set(spawns)==expected_shots
    if expected_shots or THROW_MARKS.keys() & GROUPS.keys():
        assert W['frame_states'](W['tags'](g(39,59),4),1)[0][1]=={1:(4,W['IDENTITY'],None)}
    if expected_shots:
        def transform_bounds(rect,mat):
            l,r,t,b=rect;a,c0,c,d,x,y=mat
            return [(x+(a*px+c*py)/65536,y+(c0*px+d*py)/65536) for px in (l,r) for py in (t,b)]
        for symbol,spawn in sorted(spawns.items()):
            total=19 if symbol==73 else 17
            st=list(W['tags'](g(39,symbol),4))
            assert W['u16'](g(39,symbol),2)==total
            clock=J['tracked_frames'](st,set(range(1,total+1)))
            assert clock[4][0]=='loop' and clock[5][0]=='hit'
            assert [W['u16'](buf) for tag,buf in st if tag==15]==[62]
            sr={};bounds=[]
            for frame,(_,slots) in clock.items():
                layers=[]
                for _,(leaf,mat,name,color) in sorted(slots.items()):
                    assert color==J['COLOR_IDENTITY']
                    if name:
                        assert name==('main' if symbol==73 else 'hitmc') and leaf==59
                        if frame==1:bounds.extend(transform_bounds((0,1319,0,810),mat))
                        continue
                    layers.append([leaf,mat]); leaves.add(leaf)
                    if frame==1 and symbol!=73:bounds.extend(transform_bounds(shape_rect(leaf),mat))
                sr[frame]=layers
            l,r=min(x for x,y in bounds),max(x for x,y in bounds);top,bot=min(y for x,y in bounds),max(y for x,y in bounds)
            tx,ty=spawn[4:];scale=OUTER[3]/65536
            # Bullet.setHitVO uses only the named main child when present.
            # Otherwise it caches the entire sprite, including hitmc.
            shots[symbol]=dict(symbol=symbol,spawn=[tx/20,ty/20,OUTER[4]/20,OUTER[5]/20],bounds=[l/20,(scale*(ty+top)-ty)/20,(r-l)/20,(bot-top)*scale/20],rows=sr,loop=4,hit=5,remove=total-1)
    rasters={};face_pngs={}
    face_cids={2 if grp=='bisha-super' else 3 for grp in GROUPS if grp in BISHA_GROUPS}
    with TemporaryDirectory() as tmp:
        tmp=Path(tmp); ids=','.join(map(str,sorted(leaves)))
        for fmt in ('svg','png'):
            proc=subprocess.run(['java','-Djava.awt.headless=true','-Xmx480m','-jar',str(jar),'-selectid',ids,'-zoom','1',
              '-format','shape:'+fmt,'-export','shape',str(tmp/fmt),str(source)],capture_output=True,check=True,timeout=180)
            assert b'Export finished.' in proc.stdout
        if face_cids:
            bindings={}
            for tk,tb in t:
                if tk!=76:continue
                pos=2
                for _ in range(W['u16'](tb,0)):
                    sid=W['u16'](tb,pos);pos+=2;end=tb.index(0,pos);name=tb[pos:end].decode();pos=end+1
                    assert name not in bindings or bindings[name]==sid
                    bindings[name]=sid
            assert bindings['bsface1']==3 and bindings['bsface2']==2
            for cid in sorted(face_cids):
                assert struct.unpack_from('<BHH',g(36,cid),2)==(5,169,120)
                fdir=tmp/f'face-{cid}'
                proc=subprocess.run(['java','-Djava.awt.headless=true','-Xmx480m','-jar',str(jar),'-selectid',str(cid),'-zoom','1',
                  '-format','image:png','-export','image',str(fdir),str(source)],capture_output=True,check=True,timeout=180)
                assert b'Export finished.' in proc.stdout
                found=list(fdir.rglob('*.png'));assert len(found)==1
                buf=found[0].read_bytes();im=Image.open(io.BytesIO(buf))
                assert im.size==(169,120) and im.mode=='RGBA' and W['sha'](buf)==FACE_SHA[cid]
                face_pngs[cid]=buf
        for leaf in leaves:
            l,r,top,bot=shape_rect(leaf)
            assert T['translated_origin'](next((tmp/'svg').rglob(f'{leaf}.svg')))==(-l/20,-top/20)
            im=Image.open(next((tmp/'png').rglob(f'{leaf}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
            rasters[leaf]=(*im.size,im.tobytes(),None,(l,top))
    # Flash ColorTransform is in straight RGB before alpha compositing.
    for key,(leaf,mul,add) in variants.items():
        if key==leaf:continue
        w,h,raw,info,xy=rasters[leaf];buf=bytearray(raw)
        for i in range(0,len(buf),4):
            if buf[i+3]:
                for c in range(3):buf[i+c]=min(255,buf[i+c]*mul//256+(add[c] if isinstance(add,tuple) else add))
        rasters[key]=(w,h,bytes(buf),info,xy)
    for group,frames in GROUPS.items():
        dest=out/('stock-didala-'+group);dest.mkdir(parents=True,exist_ok=True)
        used={s for f in frames for s,*_ in rows[f][0]}
        used_leaves={entry[0] for s in used for entry in children[s] if entry is not None}
        group_shots={i:shots[i] for i in groups.get(group,())}
        for shot in group_shots.values():
            used_leaves.update(leaf for layers in shot['rows'].values() for leaf,_ in layers)
        tiles={l:rasters[l] for l in sorted(used_leaves)}
        png,w,h,rects=pack_shelves(tiles) if group in BISHA_GROUPS else W['build_atlas'](tiles)
        (dest/'actor.png').write_bytes(png)
        cells={l:[*rects[l],xy[0]/20,xy[1]/20] for l,(_,_,_,_,xy) in tiles.items()}
        faces={};audio={}
        if group=='motion':
            for role,field in [('small','url'),('big','big_url'),('bar','bar_url'),('win','win_url')]:
                name=fighter.find('face').get(field);buf=(assets.parent/name).read_bytes();im=Image.open(io.BytesIO(buf))
                path=Path(name).name.replace('_','-');(dest/path).write_bytes(buf)
                faces[role]=dict(path=path,width=im.width,height=im.height,sha256=W['sha'](buf),source=name)
        if group in BISHA_GROUPS:
            cid=2 if group=='bisha-super' else 3;buf=face_pngs[cid];(dest/'face.png').write_bytes(buf)
            faces['bisha']=dict(path='face.png',width=169,height=120,sha256=W['sha'](buf),source='bsface2' if cid==2 else 'bsface1')
        if group=='air-u':
            audio[74]=shared_sound(74,'direction-j',216)
            audio[75]=shared_sound(75,'ground-u',304)
        if group in BISHA_GROUPS:
            # Key audio by sound id for sound(f,channel) cue lookup; never inherit motion's levels field.
            for sf,ids in CUES[group].items():
                for sid in ids:
                    if sid in audio:continue
                    audio[sid]=shared_sound(279,'throw2',448) if sid==279 else decode_sound(g,sid,dest/f'sound-{sid}.wav')
            assert set(audio)=={sid for ids in CUES[group].values() for sid in ids} and all('levels' not in v for v in audio.values())
        else:
            for sf,i in CUES[group].items():
                if group=='throw1':
                    for sound,frame in zip(i,(162,163),strict=True):
                        audio[sound]=shared_sound(sound,'chain',frame)
                    continue
                if group=='throw2' and i==74:
                    audio[sf]=shared_sound(i,'direction-j',216)
                    continue
                if group=='air-j':
                    # F82 uses the same #46 sample as J1, with an authored OutPoint.
                    base=TOOLS.parent/'assets/stock-didala-j1'
                    record=json.loads((base/'manifest.json').read_bytes())['audio']['128']
                    assert record['id']==i==46 and record['hz']==44100 and record['count']==8064
                    assert W['sha']((base/'sound-46.wav').read_bytes())==record['sha256']
                    audio[sf]=dict(record,path='../stock-didala-j1/sound-46.wav',outPoint44=5286)
                    continue
                audio[sf]=decode_sound(g,i,dest/f'sound-{i}.wav')
                if group in ('chain','direction-j') and i==46 or group in ('direction-j','ground-u') and i in (100,101) or group=='ground-u' and i==32:
                    sourcegroup='j1' if i==46 else 'dash' if i==32 else 'chain';existing=out/('stock-didala-'+sourcegroup)/f'sound-{i}.wav';assert existing.read_bytes()==(dest/f'sound-{i}.wav').read_bytes()
                    (dest/f'sound-{i}.wav').unlink();audio[sf]['path']=f'../stock-didala-{sourcegroup}/sound-{i}.wav'
                if sf==219:audio[sf]['levels']=[0x3e45,0x3f6c]
                if sf in (993,1057):audio[sf]['levels']=[0x41f0,0x3f08]
        if group=='ground-u':
            audio[1005]=dict(audio[355]);audio[355]['inPoint44']=6200
        voices={}
        if group=='reactions':
            for key,i in VOICES.items():voices[key]=decode_sound(g,i,dest/f'sound-{i}.wav')
        m=dict(schema='didala-'+group+'/v1',actor=524,source=SHA,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},
               children={s:children[s] for s in sorted(used)},cells=cells,faces=faces,audio=audio,voices=voices,
               atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
        if group_shots:m['shots']=group_shots
        if group=='throw1' or group in BISHA_GROUPS:m['cues']=CUES[group]
        doc=(json.dumps(m,separators=(',',':'))+'\n').encode();(dest/'manifest.json').write_bytes(doc)
        print(group,W['sha'](doc),len(doc),len(png),flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ('assets','jar','out'):p.add_argument(arg,type=Path)
    p.add_argument('--group',choices=GROUPS);a=p.parse_args()
    if a.group:
        GROUPS={a.group:GROUPS[a.group]};CUES={a.group:CUES[a.group]}
    export(a.assets,a.jar,a.out)
