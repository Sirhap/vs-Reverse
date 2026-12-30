#!/usr/bin/env python3
"""Extract ordinary Karin #425 from the supplied BVN3.3 ZIP's original members."""
import argparse, io, json, math, runpy, struct, subprocess, wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
import numpy as np

TOOLS = Path(__file__).parent
W = runpy.run_path(str(TOOLS / 'export-stock-walk.py'))
T = runpy.run_path(str(TOOLS / 'export-stock-title-menu.py'))
J = T['_SPRITES']
SHA = '42fbba0adc86430fff9eaae7cfb021ecc99ce2aadb4c33bc2812c87bab54c088'
OUTER = (65536, -4, 4, 65536, -17, -444)
GROUPS = {'dash':set(range(22,36)), 'motion': {1, *range(10,19), *range(49,74), *range(1076,1135)},
          'j1': set(range(165,179)), 'chain': {*range(188,207),*range(215,243),*range(246,271)},
          'down-j':set(range(287,318)), 'up-j':set(range(342,383)), 'down-u':set(range(444,478)), 'projectiles':{*range(400,430),*range(494,522)},
          'air':{*range(90,114),*range(124,151)}, 'throws':{*range(530,544),*range(550,569)}, 'upper-bisha':set(range(668,761)), 'neutral-bisha':set(range(578,653)), 'super-bisha':{*range(804,882),*range(884,949)}, 'reactions': {*range(965,973),*range(989,1039),*range(1051,1058),*range(1150,1220),*range(1227,1252)}}
CUES = {'dash':{},'motion':{1080:293,1110:179},'j1':{167:44},'chain':{191:44,217:58,219:61,248:99,250:61},'down-j':{288:106,308:44,313:44},'up-j':{344:58,345:44,351:99,352:44,358:133,362:61},'down-u':{446:179,455:196},'projectiles':{403:99,404:170,407:170,410:170,498:207,499:61},'throws':{535:99,5351:61,557:133,5571:61},'upper-bisha':{675:234,721:241,732:293},'neutral-bisha':{583:214,627:231},'super-bisha':{814:308,866:231,897:133,8971:241},'air':{92:44,96:44,100:44,104:44,129:58,130:61},'reactions':{1053:396,1167:44,1183:416}}
def export(assets,jar,out):
    source=assets/'fighter/karin.swf'; raw=source.read_bytes()
    assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    cfg=(assets/'config/fighter.xml').read_bytes()
    assert W['sha'](cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    fighter=ET.fromstring(cfg).find("./fighter[@id='karin']")
    assert fighter.find('file').attrib==dict(url='assets/fighter/karin.swf',startFrame='1')
    t=W['load_timeline'](raw); g=lambda k,i:W['definition'](t,k,i)
    assert W['frame_states'](t,2)[1][1]=={1:(425,OUTER,'mc')}
    assert W['frame_states'](W['tags'](g(39,4),4),1)[0][1]=={1:(3,W['IDENTITY'],None)}
    assert W['rect'](g(32,3),2)[0]==(0,1319,0,810)
    wanted=set.union(*GROUPS.values()); cues={};tags=[];f=1; filtered=set();neutral_filter=None
    for k,b in W['tags'](g(39,425),4):
        if k==70:
            # The three nonselected supers use depth 24 filters/blend. Track their
            # presence; no selected frame may retain them or discard a real filter.
            assert (f,b[0],b[1],W['u16'](b,2)) in [(627,54,3,24),(730,22,2,24),(866,54,3,24)]
            n=6
            _,n=J['matrix'](b,n);n+=2
            if b[0]&32:n=b.index(0,n)+1
            if f==730:
                assert b[n:]==b'\x04' and W['u16'](b,4)==290 # source BlendMode.SCREEN
            elif f in (627,866):
                assert b[n:n+2]==b'\x01\x06' and b[-1]==5 and len(b)==n+83 and W['u16'](b,4)==(230 if f==627 else 309)
                matrix=struct.unpack_from('<20f',b,n+2)
                if f==627:neutral_filter=matrix
                else:assert matrix==neutral_filter
            else:filtered.add(24)
            k,b=26,b[:1]+b[2:n]
        elif k==28:filtered.discard(W['u16'](b))
        elif k==26 and b[0]&2 and not b[0]&1:filtered.discard(W['u16'](b,1))
        if k==15 and f in wanted:
            assert b[2:]==(bytes.fromhex('080100000000e433bd32') if f==1053 else b'\0')
            key=f*10+1 if (f in GROUPS['throws'] or f in GROUPS['super-bisha']) and f in cues else f
            assert key not in cues;cues[key]=W['u16'](b)
        tags.append((k,b))
        if k==1:
            assert f not in wanted or not filtered
            f+=1
    assert cues=={f:i for c in CUES.values() for f,i in c.items()}
    states=J['tracked_frames'](tags,wanted);symbols={};rows={};children={}; leaves=set()
    for f,(label,slots) in states.items():
        visual=[];markers={};fire={}
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            if name:
                if name in ('zzz','zzz2') and f in GROUPS['neutral-bisha']|GROUPS['super-bisha']:
                    assert sym==(230 if f in GROUPS['neutral-bisha'] else 309 if name=='zzz' else 377) and color==J['COLOR_IDENTITY'];fire[name]=[sym,mat];continue
                if name=='tzatm' and f in GROUPS['air']:
                    assert sym==68 and color==J['COLOR_IDENTITY'];fire[name]=[sym,mat];continue
                if name in ('zh1atm','zh11atm','zh3atm'):
                    assert sym==(68 if name=='zh3atm' else 169) and color==J['COLOR_IDENTITY'];fire[name]=[sym,mat];continue
                assert name in ('AImain','bdmn','k1atm','k2atm','k3atm','k4atm','kj1atm','kj21atm','kj22atm','kj2atm','zh2atm','sh1atm','sh12atm','sh2atm','sh22atm','sbsatm','tkatm') and (name=='AImain' or sym==4)
                if name!='AImain':markers[name]=mat
                continue
            assert color[0][:3]==(256,256,256) and color[1]==(0,0,0,0) and 0<=color[0][3]<=256
            if color[0][3]==0:continue
            visual.append([sym,mat,color[0][3]])
            if sym not in children:
                if sym in (16,34,39,290):
                    s=g(39,sym);count=W['u16'](s,2); assert count=={16:15,34:4,39:4,290:16}[sym]
                    anim=[]
                    for _, layer in J['tracked_frames'](W['tags'](s,4),set(range(1,count+1))).values():
                        if not layer:
                            assert sym==290 and len(anim)==15;anim.append(None);continue
                        assert set(layer)=={1};leaf,cm,n,c=layer[1];assert n is None and c==J['COLOR_IDENTITY']
                        anim.append([leaf,cm])
                else:anim=[[sym,W['IDENTITY']]]
                children[sym]=anim;leaves.update(c[0] for c in anim if c)
        assert visual or 25<=f<=30 or 298<=f<=301
        rows[f]=[visual,markers.get('bdmn'),next((markers[k] for k in ('k1atm','k2atm','k3atm','k4atm','kj1atm','kj21atm','kj22atm','kj2atm','zh2atm','sh1atm','sh12atm','sh2atm','sh22atm','sbsatm','tkatm') if k in markers),None)]
        if f>=287 and f<478:rows[f].append(next((k for k in ('kj1atm','kj21atm','kj22atm','kj2atm','zh2atm') if k in markers),None))
        if f in GROUPS['air']:rows[f].extend(('tkatm' if 'tkatm' in markers else None,fire))
        if f in GROUPS['neutral-bisha']|GROUPS['super-bisha']:rows[f].extend((None,fire))
        if f in GROUPS['upper-bisha']:rows[f].append('sbsatm' if 'sbsatm' in markers else None)
        if f in GROUPS['throws']:rows[f].append(next((k for k in ('sh1atm','sh12atm','sh2atm','sh22atm') if k in markers),None))
        if f in GROUPS['projectiles']:
            if len(rows[f])==3:rows[f].append(None)
            rows[f].append(fire)
    assert neutral_filter is not None
    neutral_rows={};neutral_leaves=set();neutral_mark={}
    for f,(_,slots) in J['tracked_frames'](W['tags'](g(39,230),4),set(range(1,8))).items():
        art=[]
        for _,(leaf,mat,name,color) in sorted(slots.items()):
            assert color==J['COLOR_IDENTITY']
            if name:
                assert name=='bsatm' and leaf==223
                neutral_mark[f]=mat
            else:art.append([leaf,mat]);neutral_leaves.add(leaf)
        neutral_rows[f]=art
    assert list(neutral_mark)==[3,4,5]
    assert W['frame_states'](W['tags'](g(39,223),4),1)[0][1]=={1:(151,W['IDENTITY'],None)}
    leaves.update(neutral_leaves)
    super_first_mark={}
    for f,(_,slots) in J['tracked_frames'](W['tags'](g(39,309),4),set(range(1,8))).items():
        art=[]
        for _,(leaf,mat,name,color) in sorted(slots.items()):
            assert color==J['COLOR_IDENTITY']
            if name:
                assert name=='cbs1atm' and leaf==223
                super_first_mark[f]=mat
            else:art.append([leaf,mat])
        assert art==neutral_rows[f]
    assert super_first_mark==neutral_mark
    super_tags=[];f=1
    for k,b in W['tags'](g(39,377),4):
        if k==70:
            assert f==24 and b[0]==22 and b[1]==2 and b[-1]==5 and W['u16'](b,4)==375
            k,b=26,b[:1]+b[2:-1]
        super_tags.append((k,b))
        if k==1:f+=1
    assert any(k==15 and W['u16'](b)==376 for k,b in super_tags)
    super_rows={};super_mark={};super_leaves=set();super_children={}
    for f,(_,slots) in J['tracked_frames'](super_tags,set(range(1,52))).items():
        art=[];marks={}
        for _,(leaf,mat,name,color) in sorted(slots.items()):
            assert color==J['COLOR_IDENTITY']
            if name:
                assert (name,leaf) in [('hitmc',320),('cbs2atm',223),('cbsatm',223)]
                marks[name]=mat;continue
            art.append([leaf,mat])
            if leaf in (319,375):
                if leaf not in super_children:
                    children_rows=J['tracked_frames'](W['tags'](g(39,leaf),4),set(range(1,5 if leaf==319 else 28)))
                    super_children[leaf]={f:[[child,cm] for _,(child,cm,cn,cc) in layers.items()] for f,(_,layers) in children_rows.items()}
                    super_leaves.update(child for layers in super_children[leaf].values() for child,_ in layers)
            else:super_leaves.add(leaf)
        super_rows[f]=art;super_mark[f]=marks
    assert W['frame_states'](W['tags'](g(39,320),4),1)[0][1]=={1:(151,W['IDENTITY'],None)}
    leaves.update(super_leaves)
    shot_rows={};shot_leaves=set();shot_mark={}
    for sym,loop,hit in ((169,5,6),(68,3,4)):
        spr=g(39,sym);count=W['u16'](spr,2);st=J['tracked_frames'](W['tags'](spr,4),set(range(1,count+1)))
        assert st[loop][0]=='loop' and st[hit][0]=='hit'
        output={};markers={}
        for f,(_,slots) in st.items():
            layers=[]
            for _,(leaf,mat,name,color) in sorted(slots.items()):
                assert color==J['COLOR_IDENTITY']
                if name:
                    assert name=='hitmc' and leaf==152
                    markers[f]=mat
                    continue
                if leaf==167:
                    nested=J['tracked_frames'](W['tags'](g(39,167),4),set(range(1,14)))
                    for child,(_,layers2) in nested.items():
                        for _,(l,cm,n,c) in layers2.items():
                            assert n is None and c==J['COLOR_IDENTITY'] and cm==W['IDENTITY']
                            shot_leaves.add(l)
                    layers.append([leaf,mat]);continue
                layers.append([leaf,mat]);shot_leaves.add(leaf)
            output[f]=layers
        shot_rows[sym]=dict(rows=output,loop=loop,hit=hit,count=count,markers=markers)
    # #167 nested impact runs through 13 original child frames; preserve transparent end.
    shot_rows[167]={'rows':{f:[[leaf,cm] for _,(leaf,cm,_,_) in layers.items()] for f,(_,layers) in J['tracked_frames'](W['tags'](g(39,167),4),set(range(1,14))).items()}}
    assert W['rect'](g(32,151),2)[0]==(0,1319,0,810)
    shot_mark={'symbol':152,'shape':151,'bounds':[0,1319,0,810]}
    leaves.update(shot_leaves)
    assert sorted(f for f in wanted if rows[f][2] is not None)==[92,93,96,97,100,101,104,105,167,168,191,192,219,220,250,251,308,309,313,314,344,345,346,352,353,362,363,364,456,457,458,531,532,536,537,551,552,557,558,721,722,723]
    assert rows[167][2]==(25675,0,0,28498,98,-379)
    assert rows[167][1]==(28580,0,0,74412,-271,-477)
    rasters={};upperface=None;superface=None
    with TemporaryDirectory() as tmp:
        tmp=Path(tmp); ids=','.join(map(str,sorted(leaves)))
        for fmt in ('svg','png'):
            proc=subprocess.run(['java','-Djava.awt.headless=true','-Xmx480m','-jar',str(jar),'-selectid',ids,'-zoom','1',
              '-format','shape:'+fmt,'-export','shape',str(tmp/fmt),str(source)],capture_output=True,check=True,timeout=180)
            assert b'Export finished.' in proc.stdout
        assert any(k==76 and b'\x02\x00bsface1\x00' in p for k,p in t)
        T['ffdec'](jar,source,tmp/'face',None,'2','image','png')
        upperface=next((tmp/'face').rglob('*.png')).read_bytes()
        assert Image.open(io.BytesIO(upperface)).size==(170,120)
        assert any(k==76 and b'\x01\x00bsface2\x00' in p for k,p in t)
        T['ffdec'](jar,source,tmp/'superface',None,'1','image','png')
        superface=next((tmp/'superface').rglob('*.png')).read_bytes()
        assert Image.open(io.BytesIO(superface)).size==(170,120)
        for leaf in leaves:
            l,r,top,bot=W['rect'](g(22 if leaf in (51,138) or leaf in range(321,327) else 2,leaf),2)[0]
            assert T['translated_origin'](next((tmp/'svg').rglob(f'{leaf}.svg')))==(-l/20,-top/20)
            im=Image.open(next((tmp/'png').rglob(f'{leaf}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
            if leaf in neutral_leaves:
                matrix=np.asarray(neutral_filter,dtype=np.float64).reshape(4,5)
                px=np.asarray(im,dtype=np.float64)
                rgba=np.rint(np.clip(px@matrix[:,:4].T+matrix[:,4],0,255)).astype(np.uint8)
                assert np.array_equal(rgba[:,:,3],px[:,:,3])
                im=Image.fromarray(rgba,'RGBA')
            rasters[leaf]=(*im.size,im.tobytes(),None,(l,top))
    for group,frames in GROUPS.items():
        dest=out/('stock-karin-'+group);dest.mkdir(parents=True,exist_ok=True)
        used={s for f in frames for s,_,_ in rows[f][0]}
        used_leaves={c[0] for s in used for c in children[s] if c};
        if group=='projectiles':used_leaves.update(shot_leaves)
        if group=='air':used_leaves.update(leaf for art in shot_rows[68]['rows'].values() for leaf,_ in art)
        if group in ('neutral-bisha','super-bisha'):used_leaves.update(neutral_leaves)
        if group=='super-bisha':used_leaves.update(super_leaves)
        tiles={l:rasters[l] for l in sorted(used_leaves)}
        png,w,h,rects=W['build_atlas'](tiles);(dest/'actor.png').write_bytes(png)
        cells={l:[*rects[l],xy[0]/20,xy[1]/20] for l,(_,_,_,_,xy) in tiles.items()}
        faces={};audio={}
        if group=='motion':
            for role,field in [('small','url'),('big','big_url'),('bar','bar_url'),('win','win_url')]:
                name=fighter.find('face').get(field);buf=(assets.parent/name).read_bytes();im=Image.open(io.BytesIO(buf))
                path=Path(name).name.replace('_','-');(dest/path).write_bytes(buf)
                faces[role]=dict(path=path,width=im.width,height=im.height,sha256=W['sha'](buf),source=name)
        if group in ('upper-bisha','neutral-bisha','super-bisha'):
            facebytes=superface if group=='super-bisha' else upperface
            path=dest/'bisha-face.png';path.write_bytes(facebytes)
            faces['bisha']=dict(path=path.name,width=170,height=120,sha256=W['sha'](facebytes))
        sound_frames={**CUES[group],**({16906:168} if group=='projectiles' else {37724:376} if group=='super-bisha' else {})}
        for sf,i in sound_frames.items():
            tag=g(14,i);assert tag[2]>>4==2 and not tag[2]&1
            hz=(5512,11025,22050,44100)[(tag[2]>>2)&3]; count,seek=struct.unpack_from('<Ih',tag,3)
            mp3=tag[9:]
            if i in (396,168):
                tail=bytes.fromhex('ff030c00000026' if i==396 else 'ff03140000007f');assert mp3.endswith(tail);mp3=mp3[:-len(tail)]
            pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=mp3,capture_output=True,check=True).stdout
            assert 0<=seek and (seek+count)*2<=len(pcm)
            path=dest/f'sound-{i}.wav'
            with wave.open(str(path),'wb') as file:
                file.setparams((1,2,hz,0,'NONE','not compressed'));file.writeframes(pcm[seek*2:(seek+count)*2])
            audio[sf]=dict(id=i,path=path.name,bytes=path.stat().st_size,hz=hz,count=count,seek=seek,sha256=W['sha'](path.read_bytes()))
            if sf==1053:audio[sf]['levels']=[0x33e4,0x32bd]
        m=dict(schema='karin-'+group+'/v1',actor=425,source=SHA,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},
               children={s:children[s] for s in sorted(used)},cells=cells,faces=faces,audio=audio,
               atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
        if group=='upper-bisha':m['blends']={290:'screen'}
        if group in ('neutral-bisha','super-bisha'):m['attacker']=dict(symbol=230 if group=='neutral-bisha' else 309,rows=neutral_rows,marks=neutral_mark if group=='neutral-bisha' else super_first_mark,markerBounds=[0,1319,0,810],filter=neutral_filter,blend='lighten')
        if group=='super-bisha':m['attacker2']=dict(symbol=377,rows=super_rows,marks=super_mark,children=super_children,markerBounds=[0,1319,0,810],blends={375:'lighten'},stopChild={375:25})
        if group=='projectiles':
            m['projectiles']=shot_rows;m['shotMarker']=shot_mark
            m['shotBounds']={l:W['rect'](g(2,l),2)[0] for l in sorted(shot_leaves)}
        if group=='air':
            m['projectiles']={68:shot_rows[68]}
            m['shotBounds']={l:W['rect'](g(2,l),2)[0] for l in {leaf for art in shot_rows[68]['rows'].values() for leaf,_ in art}}
            m['noAirBisha']=not any(k==43 and b.rstrip(b'\0').decode()=='空中必杀' for k,b in W['tags'](g(39,425),4))
            assert m['noAirBisha']
        doc=(json.dumps(m,separators=(',',':'))+'\n').encode();(dest/'manifest.json').write_bytes(doc)
        print(group,W['sha'](doc),len(doc),len(png),flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ('assets','jar','out'):p.add_argument(arg,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
