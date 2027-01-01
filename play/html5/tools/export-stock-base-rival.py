#!/usr/bin/env python3
"""Reproduce audited first-form Arcade opponents from their own source movies."""
import argparse, io, json, math, runpy, struct, subprocess, wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
J=T['_SPRITES']
SPECS={
    'orochimaru':('91cf49183fc1b4f93506f8c9921d41f9e7050f04453c1d03b54cb83bf851bcf5',(58248,0,0,58289,-10,-429),559,None,8,18,12,
           [1,*range(10,23),*range(47,72),*range(1112,1201)],range(164,179),{1115:525},{166:55}),
    'juggo':('bdbffffea888385bc7c62966a9a9d2ea08f187b92eb72cd0b55daf0f653fd327',(65536,0,0,65582,-13,-478),505,None,5,15,12,
           [1,*range(10,23),*range(44,71),*range(1170,1239)],range(120,134),{46:35,1172:489},{121:53}),
    'lee':('0eb3cf57729b22d77e52e674e1889c631d992b2e702bf0d33276445e95a2b443',(57943,0,0,56692,18,-401),472,1102,42,40,24,
           [1,*range(10,23),*range(43,68),*range(1078,1139)],range(148,163),{1083:462},{149:69,150:70}),
    'temari':('bdc18e6e522835aae97bd7e226caa76bf46d1dcac8b4460803e61fa976c9d5a5',(65536,0,0,65536,-51,-464),505,None,4,18,18,
           [1,*range(10,23),*range(46,71),*range(1051,1098)],range(178,199),{1054:461,1078:468},{180:59}),
    'killerbee':('5add5e0ff9dfe09b4a03452d98203e8b9f612475ab636a31be438ec3e1785f02',(58982,0,0,59023,-73,-428),759,None,4,20,21,
           [1,*range(10,17),*range(40,66),*range(1109,1163)],range(146,156),{1116:721},{147:49}),
    'kakashi':('b99c838c6544afaa4edee34c50f8b27036f3cdd683ec6932fc43a8a8c5b8f958',(65536,0,0,65536,-11,-464),642,None,5,19,12,
           [1,*range(10,24),*range(44,69),*range(1249,1310)],range(140,157),{46:40,1297:54},{144:54}),
}
def export(assets,jar,out,group,fighter):
    digest,outer_mat,actor,second,marker_id,idle,idle_len,motion,j1,motion_cues,j1_cues=SPECS[fighter]
    out.mkdir(parents=True,exist_ok=True)
    src=assets/f'fighter/{fighter}.swf';raw=src.read_bytes()
    assert W['sha'](raw)==digest and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    config=(assets/'config/fighter.xml').read_bytes();assert W['sha'](config)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    ch=ET.fromstring(config).find(f"./fighter[@id='{fighter}']");assert ch.find('file').attrib==dict(url=f'assets/fighter/{fighter}.swf',startFrame='1')
    assert ch.find('bgm').attrib==(dict(url='assets/bgm/sasuke.mp3',rate='80') if fighter=='juggo' else dict(url='assets/bgm/naruto.mp3',rate='70'))
    faces={}
    if group=='motion':
        for role,key in [('small','url'),('big','big_url'),('bar','bar_url'),('win','win_url')]:
            name=ch.find('face').get(key);p=assets.parent/name;data=p.read_bytes();im=Image.open(io.BytesIO(data)).convert('RGBA')
            release=p.name.replace('_','-');(out/release).write_bytes(data)
            faces[role]=dict(path=release,source=name,width=im.width,height=im.height,sha256=W['sha'](data),alpha=W['sha'](im.tobytes()[3::4]))
    root=W['load_timeline'](raw); get=lambda kind,sid:W['definition'](root,kind,sid)
    outer=W['frame_states'](root,3 if second else 2)
    assert outer[1][1]=={1:(actor,outer_mat,'mc')} and (outer[2][1][1][0]==second if second else sum(k==1 for k,_ in root)==2)
    assert W['frame_states'](W['tags'](get(39,marker_id),4),1)[0][1]=={1:(marker_id-1,W['IDENTITY'],None)}
    assert W['rect'](get(32,marker_id-1),2)[0]==(0,1319,0,810)
    encounter=group=='encounter'
    temari_chain=fighter=='temari' and group=='chain'
    temari_down=fighter=='temari' and group=='down-j'
    temari_up=fighter=='temari' and group=='up-j'
    if temari_chain or temari_down or temari_up:
        assert W['u16'](get(39,actor),2)==1215
        wanted=set(range(279,310)) if temari_up else set(range(328,363)) if temari_down else set(range(205,229))|set(range(238,264))
    elif encounter and fighter=='kakashi':
        # Timeline_1 F1215/1235 idle; F1351/1379 stop.
        wanted=set([*range(1140,1215),*range(1224,1235),*range(1329,1352),*range(1359,1380)])
    elif encounter and fighter=='temari':
        wanted=set([*range(954,1029),*range(1038,1049),*range(1141,1179),*range(1186,1207)])
    elif encounter and fighter=='orochimaru':
        wanted=set([*range(1004,1072),*range(1092,1103),*range(1220,1254),*range(1261,1281)])
    elif encounter and fighter=='juggo':
        wanted=set([*range(1061,1137),*range(1147,1158),*range(1258,1281),*range(1288,1309)])
    elif encounter and fighter=='killerbee':
        wanted=set([*range(1000,1068),*range(1086,1097),*range(1182,1205),*range(1212,1233)])
    elif encounter:
        assert fighter=='lee'
        # F1038 / F1064 go idle; F1180 and F1208 stop with the final source art visible.
        wanted=set([*range(969,1038),*range(1053,1064),*range(1158,1181),*range(1188,1209)])
    else:wanted=set(motion if group=='motion' else j1)
    envelope_info={('orochimaru',1093):'080100000000e433bd32',('orochimaru',1102):'0ab8240000010000000007535555',('juggo',46):'080100000000e433bd32',('juggo',1148):'080100000000e433bd32',('juggo',1154):'0ab8240000010000000007535555',('kakashi',46):'080100000000e433bd32',('kakashi',1224):'080100000000e433bd32',('kakashi',1234):'0ab8240000010000000007535555',('lee',1053):'0801000000005d346d32',('lee',1063):'0ab8240000010000000065535555',('killerbee',1086):'080100000000e433bd32',('killerbee',1096):'0ab8240000010000000007535555'}
    labels={};cues={};ts=[];f=1
    for k,b in W['tags'](get(39,actor),4):
        if fighter=='orochimaru' and k==26 and b[0]&0xc0:
            # Only F559 unselected special mask; the original depth25 is removed before any captured encounter.
            assert f==559 and f not in wanted and b.hex()=='4619002b01c588e044452a3a73001e00'
            b=bytes([b[0]&~64])+b[1:-2]
        if k==70:
            # Support only selected plain placements. Killer Bee's special-action
            # filtered sprites are elsewhere, with later source PlaceObject2 keyframes.
            if fighter=='killerbee':
                assert 546<=f<=779 and f not in wanted and b[1]==2 and b[-1] in [5,13,14]
                assert b[2:4] in [bytes.fromhex('1700'),bytes.fromhex('1a00')]
            elif fighter=='juggo':
                assert f==747 and f not in wanted and b.hex()=='160218006701c9be5440000bf833ccea0205'
            else:
                assert fighter=='lee' and f in [275,472,542] and b[1:4]==bytes.fromhex('021800') and b[-1]==4
            k,b=26,b[:1]+b[2:-1]
        if f in wanted and k in (15,89):assert k==15 and b[2:]==bytes.fromhex(envelope_info.get((fighter,f),'00'));cues[f]=W['u16'](b)
        if f in wanted and k==43:labels[f]=b.rstrip(b'\0').decode()
        ts.append((k,b))
        if k==1:f+=1
    encounter_cues={'orochimaru':{1093:516,1102:117,1223:534},'juggo':{1148:35,1154:48,1261:494},'kakashi':{1224:40,1234:49},'lee':{1053:454,1063:455,1161:471},'temari':{1158:493,1172:498},'killerbee':{1086:712,1096:68,1184:724}}
    assert cues==({280:124,285:131} if temari_up else {330:152,334:59} if temari_down else {208:59,240:113,243:59} if temari_chain else encounter_cues[fighter] if encounter else motion_cues if group=='motion' else j1_cues)
    if temari_chain:assert labels=={205:'砍2',238:'砍3'}
    if temari_down:assert labels=={328:'砍技1'}
    if temari_up:assert labels=={279:'砍技2'}
    if encounter and fighter in ['kakashi','killerbee']:
        # MainTimeline.frame2 does not register any FighterVoiceCtrler slot, unlike Kakashi SW.
        for tag,data in root:
            if tag==82:assert not any(name in data for name in (b'defineHurtSound',b'defineHurtFlySound',b'defineDieSound'))
    elif encounter and fighter=='orochimaru':
        names={1:b'snd_hurt3',2:b'snd_hurt2',3:b'snd_hurt1',4:b'snd_die'}
        assert all(sum(k==76 and i.to_bytes(2,'little')+n+b'\0' in b for k,b in root)==1 for i,n in names.items())
        cues.update({f'voice-{i}':i for i in names})
    elif encounter:
        # frame2 MainTimeline registers snd_hurt1 for normal hurt, fly and death; NOT its outer F3 variant.
        assert sum(k==76 and b'\x01\x00snd_hurt1\x00' in b for k,b in root)==1
        cues['voice']=1
    states=J['tracked_frames'](ts,wanted);leaves={};rows={};white_cells={};overlays={};tinted_cells={}
    if temari_down:
        clip=get(39,164);assert W['u16'](clip,2)==8
        children=[W['visual_slot'](layer) for _,layer in W['frame_states'](W['tags'](clip,4),8)]
        assert children==[(i,(65536,0,0,65536,-1203,675),None) for i in [160,161,162,163]*2]
    for f,(_,slots) in states.items():
        sid,m,name,col=slots[23];assert name is None and m[1:3]==(0,0)
        white=col!=J['COLOR_IDENTITY']
        if white:assert fighter=='juggo' and f in (1258,1259) and col==((0,0,0,256),(255,255,255,0))
        attack_name='kj2atm' if temari_up else 'kj1atm' if temari_down else ('k2atm' if f<238 else 'k3atm') if temari_chain else 'k1atm'
        assert all(n in ['AImain','bdmn',attack_name] for d,(_,_,n,_) in slots.items() if d!=23 and not (temari_down and d==26 or temari_up and d==24))
        if temari_down:
            assert (26 in slots)==(334<=f<=356) and len([v for v in slots.values() if v[2]==attack_name])==int(334<=f<=352)
            if 26 in slots:
                child,mat,n,tint=slots[26];assert child==164 and mat[:4]==W['IDENTITY'][:4] and n is None and tint==J['COLOR_IDENTITY']
                # The new MovieClip first advances from child F1 to F2 in renderChildren.
                leaf,local,_=children[(f-334+1)%8];leaves[leaf]=None
                overlays[f]=[[leaf,(*mat[:4],mat[4]+local[4],mat[5]+local[5])]]
        if temari_up:
            assert (24 in slots)==(285<=f<=296) and len([v for v in slots.values() if v[2]==attack_name])==int(287<=f<=289)
            assert any(v[2]=='bdmn' for v in slots.values())==(not 285<=f<=290)
            if 24 in slots:
                leaf,mat,n,tint=slots[24];assert leaf in (130,133,137,139,143,145,147) and n is None and tint==((256,256,256,205),(76,122,35,0))
                leaves[leaf]=None;tinted_cells[10000+leaf]=leaf
                overlays[f]=[[10000+leaf,mat,205]]
        if temari_chain:assert len([v for v in slots.values() if v[2]==attack_name])==int(f in [209,210,245,246,247])
        child_len=idle_len if sid==idle else ({545:10,621:4}.get(sid) if encounter and fighter=='kakashi' else {43:4,442:10}.get(sid) if fighter=='temari' else {35:6,38:6,43:6,698:6,705:6}.get(sid) if fighter=='killerbee' else {40:6,45:6,488:4}.get(sid) if fighter=='juggo' else {41:4,46:4}.get(sid) if fighter=='orochimaru' else None)
        offsets=[]
        if child_len:
            clip=get(39,sid);assert W['u16'](clip,2)==child_len;ids=[]
            for _,layer in W['frame_states'](W['tags'](clip,4),child_len):
                leaf,mat,name=W['visual_slot'](layer);assert mat[:4]==W['IDENTITY'][:4] and name is None;ids.append(leaf);offsets.append([mat[4]/20,mat[5]/20])
        else:ids=[sid]
        marker=lambda n:next((v[1] for v in slots.values() if v[0]==marker_id and v[2]==n),None)
        if white:
            for i in ids:white_cells[10000+i]=i;leaves[i]=None
            ids=[10000+i for i in ids]
        rows[f]=[m[0]/65536,m[3]/65536,m[4]/20,m[5]/20,ids,marker('bdmn'),marker(attack_name)]
        if any(x or y for x,y in offsets):rows[f].append(offsets)
        for i in ids:
            if i not in white_cells:leaves[i]=None
    with TemporaryDirectory() as temp:
        d=Path(temp);ids=','.join(map(str,sorted(leaves)))
        for fmt in ['png','svg']:T['ffdec'](jar,src,d/fmt,None,ids,'shape',fmt)
        for i in leaves:
            shape=[data for kind,data in root if kind in (2,22,32,83) and W['u16'](data)==i];assert len(shape)==1
            (l,r,t,b),_=W['rect'](shape[0],2)
            assert T['translated_origin'](next((d/'svg').rglob(f'{i}.svg')))==(-l/20,-t/20)
            im=Image.open(next((d/'png').rglob(f'{i}.png'))).convert('RGBA');assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
            leaves[i]=(*im.size,im.tobytes(),None,(l,t))
    for tid,sid in white_cells.items():
        w,h,rgba,_,bounds=leaves[sid];flat=Image.new('RGBA',(w,h),(255,255,255,0));flat.putalpha(Image.frombytes('RGBA',(w,h),rgba).getchannel('A'));leaves[tid]=(w,h,flat.tobytes(),None,bounds)
    for tid,sid in tinted_cells.items():
        w,h,rgba,_,bounds=leaves.pop(sid);px=bytearray(rgba)
        # The source PlaceObject RGB offset is applied to straight RGB; retain
        # the alpha multiplier separately at draw time (205/256).
        for n in range(0,len(px),4):
            if px[n+3]:
                for c,delta in enumerate((76,122,35)):px[n+c]=min(255,px[n+c]+delta)
        leaves[tid]=(w,h,bytes(px),None,bounds)
    png,w,h,rects=W['build_atlas'](leaves);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,W['sha'](px[3::4])] for i,(_,_,px,_,xy) in leaves.items()}
    audio={}
    for f,i in cues.items():
        d=get(14,i);assert d[2]>>4==2 and not d[2]&1
        hz=[5512,11025,22050,44100][(d[2]>>2)&3];count,seek=struct.unpack_from('<Ih',d,3)
        mp3=d[9:]
        trailer={('orochimaru',516):'ff030c00000026',('orochimaru',117):'3f0e0e00000001',('juggo',35):'ff030c00000026',('juggo',48):'3f0e0e00000001',('kakashi',40):'ff030c00000026',('kakashi',49):'3f0e0e00000001',('lee',454):'ff030c00000026',('lee',455):'3f0e0e00000001',('killerbee',712):'ff030c00000026',('killerbee',68):'3f0e0e00000001'}.get((fighter,i))
        if trailer:
            stamp=bytes.fromhex(trailer);assert mp3.endswith(stamp);mp3=mp3[:-len(stamp)]
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=mp3,capture_output=True,check=True).stdout
        assert 0<=seek and (count+seek)*2<=len(pcm)
        path=out/f'sound-{i}.wav'
        shared=(temari_chain or temari_down) and i==59
        if shared:
            path=out/'../stock-temari-j1/sound-59.wav'
            with wave.open(str(path),'rb') as existing:
                assert existing.getparams()[:4]==(1,2,hz,count) and existing.readframes(count)==pcm[seek*2:(seek+count)*2]
        else:
            with wave.open(str(path),'wb') as wav:
                wav.setparams((1,2,hz,0,'NONE','not compressed'));wav.writeframes(pcm[seek*2:(seek+count)*2])
        audio[f]=dict(id=i,path='../stock-temari-j1/sound-59.wav' if shared else path.name,hz=hz,count=count,seek=seek,source=W['sha'](d[9:]),sha256=W['sha'](path.read_bytes()))
        info=envelope_info.get((fighter,f))
        if info:
            tag=bytes.fromhex(info)
            assert tag[-9:-4]==bytes.fromhex('0100000000')
            audio[f]['envelope']=list(struct.unpack('<HH',tag[-4:]))
            if tag[0]&2:audio[f]['out44']=struct.unpack_from('<I',tag,1)[0]
    doc=(json.dumps(dict(schema=fighter+'-'+group+'/v1',actor=actor,source=digest,outer=outer_mat,rows=rows,labels=labels,cells=cells,faces=faces,audio=audio,
                         **({'whiteCells':white_cells} if white_cells else {}),**({'overlays':overlays} if overlays else {}),**({'voiceRoles':{'hurt':['voice-3','voice-2'],'hurtFly':['voice-1'],'die':['voice-4']}} if encounter and fighter=='orochimaru' else {}),atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png))),separators=(',',':'),ensure_ascii=False)+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(group,W['sha'](doc),len(rows),len(cells),audio)
