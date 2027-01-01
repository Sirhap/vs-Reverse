#!/usr/bin/env python3
"""Extract ordinary Byakuya #640 from the supplied BVN3.3 ZIP's original members."""
import argparse, io, json, math, runpy, struct, subprocess, wave, zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image

TOOLS = Path(__file__).parent
W = runpy.run_path(str(TOOLS / 'export-stock-walk.py'))
T = runpy.run_path(str(TOOLS / 'export-stock-title-menu.py'))
J = T['_SPRITES']
SHA = 'ec4a15a10168a533094d4e9911af78d983d2c7f3c4a5f5c63f9b80932f80e043'
OUTER = (65536, 0, 0, 65536, -30, -505)
GROUPS = {'dash':set(range(30,41)), 'motion':{1,*range(10,27),*range(46,71),*range(963,1001)},
          'air':{*range(85,100),*range(101,130)}, 'air-bisha':set(range(479,564)), 'ground-bisha-entry':{478}, 'j1':set(range(131,145)),
          'chain':{*range(148,166),*range(168,189)},
          'direction-j':{*range(191,217),*range(235,269)},
          'ground-u':{*range(295,317),*range(338,368),*range(383,409)},
          'reactions':{*range(854,929),*range(939,950),*range(1040,1063),*range(1080,1107)}}
CUES = {'air':{88:54,110:105},'air-bisha':{480:355,510:105,521:417},'ground-bisha-entry':{},'dash':{},'motion':{968:629},'j1':{135:124},'chain':{152:124,169:143,171:146},'ground-u':{295:197,296:54,340:159,348:54,387:159,388:264},'direction-j':{194:159,195:124,238:184,245:146},'reactions':{939:611,949:618,1061:344}}
# Unlike Renji, no hurt/fly/die linkage exists in this SWF.
VOICES = {}
NESTED={15:16,44:4,49:4,596:10,628:74,627:6}
def decode_sound(g,i,path,clip=None):
    tag=g(14,i);assert tag[2]>>4==2
    hz=(5512,11025,22050,44100)[(tag[2]>>2)&3]; channels=(tag[2]&1)+1
    count,seek=struct.unpack_from('<Ih',tag,3);mp3=tag[9:]
    if i in (611,618):
        tail=bytes.fromhex({611:'ff030c00000026',618:'3f0e0e00000001'}[i]);assert mp3.endswith(tail);mp3=mp3[:-len(tail)]
    pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=mp3,capture_output=True,check=True).stdout
    assert 0<=seek and (seek+count)*2*channels<=len(pcm)
    count0=count
    if clip is not None:
        assert channels==1 and hz==22050 and clip%2==0
        count=clip//2;assert count<=count0
    with wave.open(str(path),'wb') as file:
        file.setparams((channels,2,hz,0,'NONE','not compressed'));file.writeframes(pcm[seek*2*channels:(seek+count)*2*channels])
    return dict(id=i,path=path.name,bytes=path.stat().st_size,hz=hz,channels=channels,count=count,sourceCount=count0,seek=seek,sha256=W['sha'](path.read_bytes()))
def export(assets,jar,out,only=None):
    groups={k:v for k,v in GROUPS.items() if only is None or k in only}
    assert groups and (only is None or set(only)==set(groups))
    source=assets/'fighter/byakuya.swf'; raw=source.read_bytes()
    assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    cfg=(assets/'config/fighter.xml').read_bytes()
    assert W['sha'](cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    fighter=ET.fromstring(cfg).find("./fighter[@id='byakuya']")
    assert fighter.find('file').attrib==dict(url='assets/fighter/byakuya.swf',startFrame='1')
    assert fighter.find('bgm').attrib==dict(url='assets/bgm/bleach.mp3',rate='70')
    t=W['load_timeline'](raw); g=lambda k,i:W['definition'](t,k,i)
    sound_ids={W['u16'](b) for k,b in t if k==14}
    for k,b in t:
        if k==76:
            off=2
            for _ in range(W['u16'](b)):
                ident=W['u16'](b,off);off+=2;off=b.index(0,off)+1
                assert ident not in sound_ids
    assert W['frame_states'](t,2)[1][1]=={1:(640,OUTER,'mc')}
    assert W['frame_states'](W['tags'](g(39,5),4),1)[0][1]=={1:(4,W['IDENTITY'],None)}
    assert W['rect'](g(32,4),2)[0]==(0,1319,0,810)
    wanted=set.union(*groups.values()); cues={};tags=[];f=1; filtered=set()
    for k,b in W['tags'](g(39,640),4):
        if k in (26,70):
            flag=b[0];dep=W['u16'](b,1 if k==26 else 2);n=3 if k==26 else 4
            if flag&2:n+=2
            if flag&4:_,n=J['matrix'](b,n)
            if flag&8:_,n=J['color_transform'](b,n)
            if flag&16:n+=2
            if flag&32:n=b.index(0,n)+1
            if flag&2 and not flag&1:filtered.discard(dep)
            if k==70 or flag&64:
                # Track filtered/masked layers until removal; no selected pose
                # may contain them. This includes the unrelated super F662.
                filtered.add(dep)
                if flag&64:flag&=~64
                k,b=26,bytes([flag])+b[2:n] if k==70 else bytes([flag])+b[1:n]
        elif k==28:filtered.discard(W['u16'](b))
        if k==15 and f in wanted:
            expected={521:bytes.fromhex('0200990000'),348:bytes.fromhex('093011000001000000007c3eb23f'),171:bytes.fromhex('080100000000914fb950'),245:bytes.fromhex('080100000000914fb950'),939:bytes.fromhex('080100000000e433bd32'),949:bytes.fromhex('0ab8240000010000000007535555')}
            assert b[2:]==expected.get(f,b'\0')
            cues[f]=W['u16'](b)
        tags.append((k,b))
        if k==1:
            assert f not in wanted or not filtered
            f+=1
    assert f==1121
    assert cues=={f:i for group in groups for f,i in CUES[group].items()}
    states=J['tracked_frames'](tags,wanted);symbols={};rows={};children={}; leaves=set(); mounts={}; detached={}
    for f,(label,slots) in states.items():
        visual=[];markers={}
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            if name=='liuzhang' and f in GROUPS['air']:
                assert f in (90,91,92,110,111,112) and color==J['COLOR_IDENTITY']
                mount=(63,(65536,0,0,65536,1156,917)) if f<100 else (104,(89468,0,0,116084,-476,313))
                assert (sym,mat)==mount
                mounts[f]=[sym,mat]
                continue
            if name=='shijie' and f in GROUPS['air-bisha']:
                assert f in (521,522,523,524) and color==J['COLOR_IDENTITY']
                assert (sym,mat)==(416,(65536,0,0,65536,966,-43))
                mounts[f]=[sym,mat]
                continue
            if name:
                assert name in ('AImain','bdmn','k1atm','k2atm','k3atm','kj1atm','kj21atm','kj2atm','zh1atm','zh2atm','zh3atm','zh32atm') and (name=='AImain' or sym==5)
                if name!='AImain':markers[name]=mat
                continue
            assert color[0][:3]==(256,256,256) and color[1]==(0,0,0,0) and 0<=color[0][3]<=256
            if color[0][3]==0:continue
            visual.append([sym,mat,color[0][3]])
            if sym not in children:
                if sym in NESTED:
                    s=g(39,sym);count=W['u16'](s,2); assert count==NESTED[sym]
                    anim=[]
                    for f2, (_, layer) in J['tracked_frames'](W['tags'](s,4),set(range(1,count+1))).items():
                        assert set(layer)=={1};leaf,cm,n,c=layer[1];assert n is None and c==J['COLOR_IDENTITY']
                        if leaf==627:
                            # Child #627 is placed at child #628 F3, local 6-frame loop.
                            assert sym==628 and cm==(65536,0,0,65536,-100,0)
                            child=g(39,627); assert W['u16'](child,2)==6
                            child_f=(f2-3)%6+1
                            sub=J['tracked_frames'](W['tags'](child,4),{child_f})[child_f][1]
                            assert set(sub)=={1}
                            leaf,submat,n,c=sub[1];assert submat==W['IDENTITY'] and n is None and c==J['COLOR_IDENTITY']
                        anim.append([leaf,cm])
                else:anim=[[sym,W['IDENTITY']]]
                children[sym]=anim;leaves.update(leaf for leaf,_ in anim)
        assert bool(visual)==(f not in (32,33,34))
        hits={key:value for key,value in markers.items() if key!='bdmn'};assert len(hits)<=1
        rows[f]=[visual,markers.get('bdmn'),next(iter(hits.values()),None)]
        expected='k1atm' if f in (133,134) else 'k2atm' if f in (153,154) else 'k3atm' if f in (171,172) else 'kj1atm' if f in (196,197) else 'kj21atm' if f in (240,241) else 'kj2atm' if f in (247,248) else 'zh1atm' if f in (299,300) else 'zh2atm' if 350<=f<=355 else 'zh3atm' if 387<=f<=397 else 'zh32atm' if f in (400,401) else None
        assert next(iter(hits),None)==expected
    expected_mats={133:(54985,0,0,79222,-133,-618),134:(54985,0,0,79222,-133,-618),153:(66330,0,0,103890,-241,-748),154:(66330,0,0,103890,-241,-748),171:(59432,0,0,115448,-122,-948),172:(59432,0,0,115448,-122,-948)}
    for fs,mat in [((196,197),(121211,0,0,73780,-1207,-543)),((240,241),(86083,0,0,119367,-763,-994)),((247,248),(93564,0,0,251888,-312,-2567)),
                   ((299,300),(211350,0,0,86923,360,-872)),(range(350,356),(195603,0,0,161802,17,-1337)),
                   ((*range(387,398),400,401),(135042,0,0,262484,-944,-1912))]:
        expected_mats.update(dict.fromkeys(fs,mat))
    assert {f:rows[f][2] for f in wanted if rows[f][2] is not None}=={f:v for f,v in expected_mats.items() if f in wanted}
    if 'air' in groups:
        assert {f for f in mounts if f in GROUPS['air']}=={90,91,92,110,111,112}
        for sym,length in [(63,12),(104,15)]:
            child=g(39,sym);assert W['u16'](child,2)==length
            child_tags=list(W['tags'](child,4));assert not any(tag in (15,70) for tag,_ in child_tags)
            rr={}
            for f,(_,slots) in J['tracked_frames'](child_tags,set(range(1,length+1))).items():
                art=[];marks=[]
                for _,(leaf,cm,name,color) in sorted(slots.items()):
                    assert color==J['COLOR_IDENTITY']
                    if name:
                        assert leaf==5;marks.append([name,cm])
                    else:art.append([leaf,cm]);leaves.add(leaf)
                expected=('tkatm',(65536,0,0,65536,-659,-425)) if sym==63 and f in (4,5) else ('tzatm',(65536,0,0,65536,-724,-756)) if sym==104 and f in (9,10) else None
                assert marks==([list(expected)] if expected else []) and bool(art)==(sym!=104 or f!=15)
                rr[f]=[art,marks[0] if marks else None]
            detached[sym]=rr
    if 'air-bisha' in groups:
        assert set(f for f in mounts if f in GROUPS['air-bisha'])=={521,522,523,524}
        assert {f for f in GROUPS['air-bisha'] if rows[f][1] is not None}=={479,*range(527,564)}
        child=g(39,416);assert W['u16'](child,2)==40
        child_tags=list(W['tags'](child,4))
        # Only a SoundStreamHead2 with no stream data; the actor F521 owns #417.
        assert [(tag,b) for tag,b in child_tags if tag not in (0,1,26,28,43)]==[(45,bytes.fromhex('2f000000'))]
        rr={}
        for f,(_,slots) in J['tracked_frames'](child_tags,set(range(1,41))).items():
            art=[];marks=[]
            for _,(leaf,cm,name,color) in sorted(slots.items()):
                assert color==J['COLOR_IDENTITY']
                if name:assert leaf==5;marks.append([name,cm])
                else:art.append([leaf,cm]);leaves.add(leaf)
            expected='bsatm' if 7<=f<=29 else 'bs1atm' if 30<=f<=33 else None
            assert marks==([[expected,(176648,0,0,224116,-1876,-2025)]] if expected else [])
            assert len(art)==(f!=40)
            rr[f]=[art,marks[0] if marks else None]
        detached[416]=rr
    if 'ground-bisha-entry' in groups:
        assert rows[478][0][0][0]==350 and len(rows[478][0])==1 and rows[478][1]==(22499,0,0,87043,-255,-607) and rows[478][2] is None
    rasters={}
    with TemporaryDirectory() as tmp:
        tmp=Path(tmp); ids=','.join(map(str,sorted(leaves)))
        for fmt in ('svg','png'):
            proc=subprocess.run(['java','-Djava.awt.headless=true','-Xmx480m','-jar',str(jar),'-selectid',ids,'-zoom','1',
              '-format','shape:'+fmt,'-export','shape',str(tmp/fmt),str(source)],capture_output=True,check=True,timeout=180)
            assert b'Export finished.' in proc.stdout
        for leaf in leaves:
            l,r,top,bot=W['rect'](g(2,leaf),2)[0]
            assert T['translated_origin'](next((tmp/'svg').rglob(f'{leaf}.svg')))==(-l/20,-top/20)
            im=Image.open(next((tmp/'png').rglob(f'{leaf}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
            rasters[leaf]=(*im.size,im.tobytes(),None,(l,top))
    for group,frames in groups.items():
        dest=out/('stock-byakuya-'+group);dest.mkdir(parents=True,exist_ok=True)
        used={s for f in frames for s,_,_ in rows[f][0]}
        used_leaves={l for s in used for l,_ in children[s]}
        if group in ('air','air-bisha'):
            symbols_for_group=(63,104) if group=='air' else (416,)
            used_leaves.update(leaf for sym in symbols_for_group for art,_ in detached[sym].values() for leaf,_ in art)
        tiles={l:rasters[l] for l in sorted(used_leaves)}
        png,w,h,rects=W['build_atlas'](tiles);(dest/'actor.png').write_bytes(png)
        cells={l:[*rects[l],xy[0]/20,xy[1]/20] for l,(_,_,_,_,xy) in tiles.items()}
        faces={};audio={}
        if group=='air-bisha':
            # MainTimeline.frame2 defines 白哉1 as bsface1, linked #3.
            assert any(k==76 and b'\x03\x00bsface1\x00' in v for k,v in t)
            raw_face=g(36,3); assert raw_face[2]==5 and struct.unpack_from('<HH',raw_face,3)==(169,120)
            argb=zlib.decompress(raw_face[7:]);assert len(argb)==169*120*4
            with TemporaryDirectory() as q:
                tmp=Path(q);T['ffdec'](jar,source,tmp,None,'3','image','png')
                face=next(tmp.rglob('*.png')).read_bytes()
            im=Image.open(io.BytesIO(face)).convert('RGBA');rgba=im.tobytes()
            assert im.size==(169,120) and rgba[3::4]==argb[0::4]
            opaque=0
            for i in range(0,len(argb),4):
                if argb[i]==255:
                    assert rgba[i:i+3]==argb[i+1:i+4];opaque+=1
            assert opaque>3000
            (dest/'bisha-face.png').write_bytes(face)
            faces['bisha']=dict(path='bisha-face.png',width=169,height=120,sha256=W['sha'](face),id=3,rgba=W['sha'](rgba),opaque=opaque)
        if group=='motion':
            for role,field in [('small','url'),('big','big_url'),('bar','bar_url'),('win','win_url')]:
                name=fighter.find('face').get(field);buf=(assets.parent/name).read_bytes();im=Image.open(io.BytesIO(buf))
                path=Path(name).name.replace('_','-');(dest/path).write_bytes(buf)
                faces[role]=dict(path=path,width=im.width,height=im.height,sha256=W['sha'](buf),source=name)
        for sf,i in CUES[group].items():
            if group=='air-bisha' and i==105:
                with TemporaryDirectory() as q:audio[sf]=decode_sound(g,i,Path(q)/'sound-105.wav')
                assert audio[sf]['sha256']=='ea0d1576b59b33f0a531891692f7a6013df9bc0592dcc2121c5ea4b3ab8b3bb9'
                audio[sf]['path']='../stock-byakuya-air/sound-105.wav'
            elif group=='air' and i==54:
                with TemporaryDirectory() as q:audio[sf]=decode_sound(g,i,Path(q)/'sound-54.wav')
                assert audio[sf]['sha256']=='04c146281d79ab47b64e19ef8fd72fd3bdfb4c67712dfadf928e9ed7cb92b19f'
                audio[sf]['path']='../stock-byakuya-ground-u/sound-54.wav'
            elif group in ('chain','direction-j') and i in (124,146) and sf!=171:
                # F152/195 and F245 reuse identical original PCM, no duplicate WAV.
                with TemporaryDirectory() as q:
                    audio[sf]=decode_sound(g,i,Path(q)/f'sound-{i}.wav')
                assert audio[sf]['sha256']=={124:'aea0cc09bcad43244dcbcaa9de1776fa149b653f30a98132b05781d72ac92b29',146:'a43ee20f467c34c9581e7fcd85f2a941c5e9b637a4a19e3644af1e74fddeadea'}[i]
                audio[sf]['path']='../stock-byakuya-j1/sound-124.wav' if i==124 else '../stock-byakuya-chain/sound-146.wav'
            elif group=='ground-u' and i==159:
                with TemporaryDirectory() as q: audio[sf]=decode_sound(g,i,Path(q)/'sound-159.wav')
                assert audio[sf]['sha256']=='317d6f7e7734392607ec6ae1b7d7dbb116ff91e2cb67a1588058cde2250fb236'
                audio[sf]['path']='../stock-byakuya-direction-j/sound-159.wav'
            elif sf==348: audio[sf]={**audio[296],'inPoint44':0x1130,'levels':[0x3e7c,0x3fb2]}
            else:audio[sf]=decode_sound(g,i,dest/f'sound-{i}.wav',9400 if sf==949 else None)
            if sf==521:audio[sf]['inPoint44']=153
            if sf in (171,245):audio[sf]['levels']=[0x4f91,0x50b9]
            if sf==939:audio[sf]["levels"]=[0x33e4,0x32bd]
            if sf==949:audio[sf]["levels"]=[0x5307,0x5555]
        voices={}
        if group=='reactions':
            for key,i in VOICES.items():voices[key]=decode_sound(g,i,dest/f'sound-{i}.wav')
        m=dict(schema='byakuya-'+group+'/v1',actor=640,source=SHA,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},
               children={s:children[s] for s in sorted(used)},cells=cells,faces=faces,audio=audio,voices=voices,
               atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
        if group in ('air','air-bisha'):
            m.update(mounts={f:v for f,v in mounts.items() if f in frames},detached={sym:detached[sym] for sym in symbols_for_group})
        if group=='ground-u':m['attackLabels']={**dict.fromkeys((299,300),'zh1atm'),**dict.fromkeys(range(350,356),'zh2atm'),**dict.fromkeys(range(387,398),'zh3atm'),**dict.fromkeys((400,401),'zh32atm')}
        if group=='chain':m['attackLabels']={153:'k2atm',154:'k2atm',171:'k3atm',172:'k3atm'}
        if group=='direction-j':m['attackLabels']={196:'kj1atm',197:'kj1atm',240:'kj21atm',241:'kj21atm',247:'kj2atm',248:'kj2atm'}
        doc=(json.dumps(m,separators=(',',':'))+'\n').encode();(dest/'manifest.json').write_bytes(doc)
        print(group,W['sha'](doc),len(doc),len(png),flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ('assets','jar','out'):p.add_argument(arg,type=Path)
    p.add_argument('--only',choices=GROUPS,nargs='+');a=p.parse_args();export(a.assets,a.jar,a.out,a.only)
