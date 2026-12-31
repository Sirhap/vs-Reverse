#!/usr/bin/env python3
"""Extract ordinary Itachi #566 from the supplied BVN3.3 ZIP's original members."""
import argparse, io, json, math, runpy, struct, subprocess, wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image

TOOLS = Path(__file__).parent
W = runpy.run_path(str(TOOLS / 'export-stock-walk.py'))
T = runpy.run_path(str(TOOLS / 'export-stock-title-menu.py'))
J = T['_SPRITES']
SHA = 'c172af9baefd97a3b98f8f84c0a786618cec0a369f6de79e89053f8a5264d49f'
OUTER = (65628, 0, 0, 65628, 8, -465)
GROUPS = {'dash':set(range(25,36)), 'motion': {1, *range(10,23), *range(41,66), *range(1060,1100)},
          'air-u':set(range(98,120)), 'air-j':set(range(80,94)), 'neutral-u':set(range(372,400)), 'down-j':set(range(247,268)), 'down-u':set(range(475,505)), 'up-u':set(range(300,324)), 'up-u-follow':set(range(330,353)), 'up-j':{*range(412,440),*range(451,473)}, 'j1': set(range(136,152)),
          'chain': {*range(155,171), *range(175,197), *range(203,234)},
          'reactions': {*range(950,981),*range(981,1019),*range(1035,1046),*range(1140,1163),*range(1170,1191)}}
CUES = {'dash':{},'motion':{1065:554},'air-u':{99:72},'air-j':{84:62,88:67,91:67},'neutral-u':{374:216,382:67},'down-j':{248:141,251:142},'down-u':{480:286},'up-u':{301:128,303:113},'up-u-follow':{331:183,337:113},'up-j':{414:243,452:72,453:142,465:263},'j1':{140:88},'chain':{157:88,180:110,181:113,206:128,209:113},'reactions':{1035:546,1045:547,1143:559}}
VOICES = {'hurt1':1,'hurt2':2,'die':3}
def decode_sound(g,i,path,clip=None,inpoint44=0):
    tag=g(14,i);assert tag[2]>>4==2 and not tag[2]&1
    hz=(5512,11025,22050,44100)[(tag[2]>>2)&3]; count,seek=struct.unpack_from('<Ih',tag,3)
    mp3=tag[9:]
    if i in (546,547):
        tail=bytes.fromhex({546:'ff030c00000026',547:'3f0e0e00000001'}[i]);assert mp3.endswith(tail);mp3=mp3[:-len(tail)]
    pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=mp3,capture_output=True,check=True).stdout
    assert 0<=seek and (seek+count)*2<=len(pcm)
    count0=count
    start=inpoint44*hz//44100;assert start*44100==inpoint44*hz and 0<=start<count
    if clip is not None:
        assert hz==22050 and clip%2==0;count=clip//2
        assert count<=count0
    if start:count-=start
    with wave.open(str(path),'wb') as file:
        file.setparams((1,2,hz,0,'NONE','not compressed'));file.writeframes(pcm[(seek+start)*2:(seek+start+count)*2])
    return dict(id=i,path=path.name,bytes=path.stat().st_size,hz=hz,count=count,sourceCount=count0,seek=seek,sha256=W['sha'](path.read_bytes()),**({'inPoint44':inpoint44} if inpoint44 else {}))
def export(assets,jar,out,group=None):
    source=assets/'fighter/itachi.swf'; raw=source.read_bytes()
    assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    cfg=(assets/'config/fighter.xml').read_bytes()
    assert W['sha'](cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    fighter=ET.fromstring(cfg).find("./fighter[@id='itachi']")
    assert fighter.find('file').attrib==dict(url='assets/fighter/itachi.swf',startFrame='1')
    t=W['load_timeline'](raw); g=lambda k,i:W['definition'](t,k,i)
    assert W['frame_states'](t,2)[1][1]=={1:(566,OUTER,'mc')}
    assert W['frame_states'](W['tags'](g(39,7),4),1)[0][1]=={1:(6,W['IDENTITY'],None)}
    assert W['rect'](g(32,6),2)[0]==(0,1319,0,810)
    groups={group:GROUPS[group]} if group else GROUPS
    wanted=set.union(*groups.values()); cues={};tags=[];f=1; filtered=set()
    for k,b in W['tags'](g(39,566),4):
        if k==70:
            # Non-selected super poses have blend modes. Track the placement
            # until removal/overwrite; never strip one from a selected pose.
            assert (f,b[0],b[1],W['u16'](b,2),b[-1]) in [(587,22,2,26,4),(663,54,2,24,6),(768,22,2,26,10),(797,54,2,40,10)]
            n=6;_,n=J['matrix'](b,n)
            if b[0]&8:_,n=J['color_transform'](b,n)
            if b[0]&16:n+=2
            if b[0]&32:n=b.index(0,n)+1
            assert n==len(b)-1
            filtered.add(W['u16'](b,2));k,b=26,b[:1]+b[2:n]
        elif k==26 and b[0]&0x40:
            assert 457<=f<=462 and b[0]==0x4e and W['u16'](b,1) in (23,26,29,32,35,38,41) and W['u16'](b,3)==260
            # #260 is a solid rectangle. Keep its matrix as a clip on #262.
            assert W['u16'](b,len(b)-2)==W['u16'](b,1)+2
            assert g(2,260).hex()=='0401680a455c5fb45e000100ffffff001015855cbf7e5583c95ef969ff228500'
            b=bytes([b[0]&~64])+b[1:-2]
        elif k==28:filtered.discard(W['u16'](b))
        elif k==26 and b[0]&2 and not b[0]&1:filtered.discard(W['u16'](b,1))
        if k==15 and f in wanted:
            expected={331:bytes.fromhex('0364190000cefe0000'),251:bytes.fromhex('08020000000000000000f840000000800080'),1035:bytes.fromhex('080100000000e433bd32'),1045:bytes.fromhex('0ab8240000010000000007535555')}
            assert b[2:]==expected.get(f,b'\0')
            cues[f]=W['u16'](b)
        tags.append((k,b))
        if k==1:
            assert f not in wanted or not filtered
            f+=1
    assert cues=={f:i for group in groups for f,i in CUES[group].items()}
    states=J['tracked_frames'](tags,wanted);symbols={};rows={};children={}; leaves=set()
    mounts={};air_mounts={};clone_mounts={};down_u_mounts={};up_u_mounts={}
    for f,(label,slots) in states.items():
        visual=[];markers={}
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            if name=='fenshen':
                if f in (252,253,254):
                    assert (dep,sym,mat,color)==(24,169,(65536,0,0,65536,31,450),J['COLOR_IDENTITY']);clone_mounts[f]=mat
                else:
                    assert f in (479,480,481) and (dep,sym,mat,color)==(24,285,(65536,0,0,65536,-90,439),J['COLOR_IDENTITY']);down_u_mounts[f]=mat
                continue
            if name=='zh3atm':
                assert f in (303,304,305) and (dep,sym,mat,color)==(24,178,(65536,0,0,65536,-52,-830),J['COLOR_IDENTITY'])
                up_u_mounts[f]=mat
                continue
            if name in ('tkatm','tk2atm'):
                first=name=='tkatm'
                assert f in ((84,85) if first else (87,88)) and (dep,sym,mat,color)==(24,61,(65536,0,0,65536,*((61,-325) if first else (111,-231))),J['COLOR_IDENTITY'])
                air_mounts[f]=mat
                continue
            if name=='zh1atm':
                assert (dep,sym,mat,color)==(24,61,(65536,0,0,65536,290,-695),J['COLOR_IDENTITY'])
                mounts[f]=mat
                continue
            if name:
                assert name in ('AImain','bdmn','k1atm','k2atm','k3atm','k4atm','zh32atm','kj2atm','tzatm') and (name=='AImain' or sym==7)
                if name!='AImain':markers[name]=mat
                continue
            assert color[1]==(0,0,0,0) and 0<=color[0][3]<=256
            rgb=color[0][:3]
            clip=[]
            if 457<=f<=466:
                assert rgb==(0,0,0) and color[0][3]==256
                if sym==260:
                    assert dep in range(23,42,3)
                    continue
                assert sym==262 and slots[dep-1][0]==260
                clip=[slots[dep-1][1]]
            elif rgb!=(256,256,256):
                assert (414<=f<=436 and rgb==(128,128,128)) or (f in (206,221) and sym in (127,140) and rgb==(128,128,128)) or (475<=f<=493 and sym in (240,247,242,245) and rgb==(153,153,153))
            if color[0][3]==0:continue
            visual.append([sym,mat,color[0][3],*([rgb[0]] if rgb!=(256,256,256) else []),*clip])
            if sym not in children:
                if sym==81:
                    clip=g(39,81);assert W['u16'](clip,2)==6
                    anim=[]
                    for cf,(_,ls) in J['tracked_frames'](W['tags'](clip,4),set(range(1,7))).items():
                        leaf=(54,58,60)[(cf-1)//2];one=(53682,37592,-37592,53682,854,0);two=(*one[:4],574,880)
                        assert ls=={1:(leaf,one,None,J['COLOR_IDENTITY']),2:(leaf,two,None,J['COLOR_IDENTITY'])}
                        anim.append([leaf,one,two])
                elif sym in (17,30,531):
                    s=g(39,sym);count=W['u16'](s,2); assert count=={17:8,30:12,531:8}[sym]
                    anim=[]
                    for _, layer in J['tracked_frames'](W['tags'](s,4),set(range(1,count+1))).values():
                        assert set(layer)=={1};leaf,cm,n,c=layer[1];assert n is None and c==J['COLOR_IDENTITY']
                        anim.append([leaf,cm])
                else:anim=[[sym,W['IDENTITY']]]
                children[sym]=anim;leaves.update(layer[0] for layer in anim)
        assert visual or 29<=f<=33 or 1035<=f<=1036 or 1154<=f<=1162
        attack=[(n,m) for n,m in markers.items() if n.startswith('k') or n in ('zh32atm','tzatm')];assert len(attack)<=1
        rows[f]=[visual,markers.get('bdmn'),attack[0][1] if attack else None]
        if f in GROUPS['up-j']:
            assert label=={412:'砍技2',451:'砍技21'}.get(f)
            assert len(visual)==(7 if 457<=f<=466 else 1)
            assert rows[f][1]==((21673,0,0,89604,-232,-627) if f<440 else None)
            if 462<=f<=464:assert attack==[('kj2atm',(124544,0,0,222724,-1207,-1698))]
        if f in GROUPS['chain']:
            expected=({159:'k2atm',160:'k2atm',181:'k3atm',182:'k3atm',183:'k3atm',211:'k4atm',212:'k4atm'}).get(f)
            assert (attack[0][0] if attack else None)==expected
        if f in GROUPS['up-u-follow']:
            assert label==('招32' if f==330 else None)
            assert len(visual)==1+int(f>=337) and rows[f][1]==(21673,0,0,89604,-232,-627)
            if 339<=f<=342:
                x,y=(388,-184) if f<341 else (688,146)
                assert attack==[('zh32atm',(113486,0,0,193618,x,y))]
    expected_hits={'air-u':list(range(104,115)),'up-j':[462,463,464],'up-u-follow':[339,340,341,342],'j1':[139,140],'chain':[159,160,181,182,183,211,212]}
    assert sorted(f for f in wanted if rows[f][2] is not None)==sorted(f for group in groups for f in expected_hits.get(group,[]))
    if 'j1' in groups:
        assert rows[139][2]==(52574,0,0,30601,114,-525)
        assert rows[139][1]==(21673,0,0,89604,-232,-627)
    if 'chain' in groups:
        assert all(rows[f][1]==(21673,0,0,89604,-232,-627) for f in groups['chain'])
        assert all(rows[f][2]==(48412,0,0,62252,-157,-545) for f in [159,160,181,182,183])
        assert all(rows[f][2]==(52305,0,0,110960,526,-1013) for f in [211,212])
    if 'air-u' in groups:
        assert {f:states[f][0] for f in groups['air-u'] if states[f][0]}=={98:'跳招',108:'跳招2',116:'跳招3'}
        assert all(rows[f][1]==((21673,0,0,89604,-232,-627) if f<=107 else None) for f in groups['air-u'])
        assert all(rows[f][2]==(65535,0,0,122543,-515,-875) for f in range(104,115))
        assert [rows[f][0][0][0] for f in range(98,120)]==[69,71,74,76,78,80]+[81]*16
    if 'air-j' in groups:
        assert states[80][0]=='跳砍' and list(air_mounts)==[84,85,87,88]
        assert all(rows[f][1]==(21673,0,0,89604,-232,-627) for f in groups['air-j'])
    if 'neutral-u' in groups:
        assert states[372][0]=='招1' and list(mounts)==[382,383,384]
        assert [f for f in range(372,400) if rows[f][1] is None]==list(range(388,394))
    if 'neutral-u' in groups or 'air-j' in groups:
        assert W['frame_states'](W['tags'](g(39,56),4),1)[0][1]=={1:(55,W['IDENTITY'],None)}
        assert W['rect'](g(32,55),2)[0]==(0,1319,0,810)
        clip=g(39,61);assert W['u16'](clip,2)==14
        fire={}
        for f,(label,slots) in J['tracked_frames'](W['tags'](clip,4),set(range(1,15))).items():
            assert label=={7:'loop',8:'hit'}.get(f)
            shape=[54,54,58,58,60,60,60,60,None,58,None,54,None,None][f-1]
            expected={}
            if shape:
                expected[1]=(shape,(65536,0,0,65536,2,2),None,J['COLOR_IDENTITY'])
                leaves.add(shape)
            if f<=7:expected[2]=(56,(65536,0,0,65536,84,91),'main',J['COLOR_IDENTITY'])
            assert slots==expected
            fire[f]=[slots[1][:2] if shape else None,slots[2][1] if 2 in slots else None,label]
    if 'up-u' in groups:
        assert states[300][0]=='招3' and list(up_u_mounts)==[303,304,305]
        assert all(rows[f][1]==(21673,0,0,89604,-232,-627) for f in groups['up-u'])
        assert W['rect'](g(2,175),2)[0]==(0,920,0,900) and W['rect'](g(2,177),2)[0]==(40,880,40,860)
        clip=g(39,178);assert W['u16'](clip,2)==12
        up_fire={}
        for f,(label,slots) in J['tracked_frames'](W['tags'](clip,4),set(range(1,13))).items():
            assert label=={3:'loop',7:'hit'}.get(f)
            shape=175 if f in (1,9) else 177 if 2<=f<=7 or f==11 else None
            assert slots==({1:(shape,W['IDENTITY'],None,J['COLOR_IDENTITY'])} if shape else {})
            if shape:leaves.add(shape)
            up_fire[f]=[slots[1][:2] if shape else None,W['IDENTITY'] if f<=2 else None,label]
    if 'down-j' in groups:
        assert states[247][0]=='砍技1' and list(clone_mounts)==[252,253,254]
        assert all(rows[f][1]==(21673,0,0,89604,-232,-627) for f in groups['down-j'])
        clip=g(39,169);assert W['u16'](clip,2)==67
        nested=g(39,150);assert W['u16'](nested,2)==36
        clone_anim=[]
        for f,(_,slots) in J['tracked_frames'](W['tags'](nested,4),set(range(1,37))).items():
            leaf=144+(f-1)//6;assert slots=={1:(leaf,W['IDENTITY'],None,J['COLOR_IDENTITY'])}
            clone_anim.append([leaf,W['IDENTITY']]);leaves.add(leaf)
        clone={}
        for f,(label,slots) in J['tracked_frames'](W['tags'](clip,4),set(range(1,68))).items():
            assert label==('hit' if f==52 else None)
            expected={};layers=[];marks={}
            if f in (1,50) or 3<=f<=48:
                rgb=128 if f in (1,50) else 256;mat=(65536,0,0,65536,-304,-1238)
                expected[1]=(150,mat,None,((rgb,rgb,rgb,256),(0,0,0,0)))
                layers.append([150,mat,rgb,(f-3)%36 if 3<=f<=48 else 0])
            if 3<=f<=48:
                mat=(31031,0,0,88038,-313,-1106);expected[3]=(7,mat,'zh30atm',J['COLOR_IDENTITY']);marks['zh30atm']=mat
            if 52<=f<=61:
                leaf=152+2*min(f-52,8);mat=(0,-65536,65536,0,-1195,621)
                expected[1]=(leaf,mat,None,J['COLOR_IDENTITY']);layers.append([leaf,mat,256,0]);leaves.add(leaf)
            if 52<=f<=54:
                mat=(129596,0,0,230152,-1192,-2125);expected[2]=(7,mat,'kj1atm',J['COLOR_IDENTITY']);marks['kj1atm']=mat
            assert slots==expected
            clone[f]=[layers,marks,label]
    if 'down-u' in groups:
        assert states[475][0]=='招2' and list(down_u_mounts)==[479,480,481]
        assert all(rows[f][1]==(21673,0,0,89604,-232,-627) for f in groups['down-u'])
        nested=g(39,30);assert W['u16'](nested,2)==12
        down_u_anim=[]
        for f,(_,slots) in J['tracked_frames'](W['tags'](nested,4),set(range(1,13))).items():
            leaf=19+2*((f-1)//2);assert slots=={1:(leaf,W['IDENTITY'],None,J['COLOR_IDENTITY'])}
            down_u_anim.append([leaf,W['IDENTITY']]);leaves.add(leaf)
        clip=g(39,285);assert W['u16'](clip,2)==48
        sc=[];cf=1
        for k,b in W['tags'](clip,4):
            if k==15:sc.append((cf,W['u16'](b),b[2:].hex()))
            if k==1:cf+=1
        assert sc==[(28,128,'0144160000'),(28,113,'00'),(37,276,'00'),(37,113,'00')]
        down_u_clone={}
        for f,(label,slots) in J['tracked_frames'](W['tags'](clip,4),set(range(1,49))).items():
            assert label==('hit' if f==26 else None)
            expected={};layers=[];marks={}
            if f in (1,24) or 3<=f<=22:
                rgb={1:128,24:102}.get(f,256);mat=(65536,0,0,65536,-633,-1412)
                expected[1]=(30,mat,None,((rgb,rgb,rgb,256),(0,0,0,0)));layers.append([30,mat,rgb,(f-3)%12 if 3<=f<=22 else 0])
            if 3<=f<=22:
                mat=(47163,0,0,58934,-290,-773);expected[3]=(7,mat,'zh30atm',J['COLOR_IDENTITY']);marks['zh30atm']=mat
            if 26<=f<=42 or f in (44,46,48):
                leaf={26:265,27:265,28:267,29:267,30:269,31:269,32:269,33:271,34:271,35:273,36:273,37:275,38:278,39:278,40:280,41:280,42:280,44:282,46:284,48:284}[f]
                mat=(65536,0,0,65536,-873,-1452) if f<37 or f>=44 else (46341,46340,46340,-46341,-795,-1154) if f==42 else (65536,0,0,-65536,-873,8)
                rgb=128 if f>=44 else 256;expected[1]=(leaf,mat,None,((rgb,rgb,rgb,256),(0,0,0,0)));layers.append([leaf,mat,rgb,0]);leaves.add(leaf)
            if 28<=f<=30:
                mat=(46542,0,0,117000,-9,-1452);expected[2]=(7,mat,'zh2atm',J['COLOR_IDENTITY']);marks['zh2atm']=mat
            if 38<=f<=39:
                mat=(51986,0,0,125940,252,-1692);expected[2]=(7,mat,'zh21atm',J['COLOR_IDENTITY']);marks['zh21atm']=mat
            assert slots==expected,(f,slots,expected)
            down_u_clone[f]=[layers,marks,label]
    rasters={}
    with TemporaryDirectory() as tmp:
        tmp=Path(tmp); ids=','.join(map(str,sorted(leaves)))
        for fmt in ('svg','png'):
            proc=subprocess.run(['java','-Djava.awt.headless=true','-Xmx480m','-jar',str(jar),'-selectid',ids,'-zoom','1',
              '-format','shape:'+fmt,'-export','shape',str(tmp/fmt),str(source)],capture_output=True,check=True,timeout=180)
            assert b'Export finished.' in proc.stdout
        for leaf in leaves:
            l,r,top,bot=W['rect'](g(22 if leaf in (71,215,249) else 2,leaf),2)[0]
            assert T['translated_origin'](next((tmp/'svg').rglob(f'{leaf}.svg')))==(-l/20,-top/20)
            im=Image.open(next((tmp/'png').rglob(f'{leaf}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
            rasters[leaf]=(*im.size,im.tobytes(),None,(l,top))
    for group,frames in groups.items():
        dest=out/('stock-itachi-'+group);dest.mkdir(parents=True,exist_ok=True)
        used={layer[0] for f in frames for layer in rows[f][0]}
        used_leaves={l for s in used for l,*_ in children[s]}
        if group in ('neutral-u','air-j'):used_leaves.update((54,58,60))
        if group=='up-u':used_leaves.update((175,177))
        if group=='down-j':used_leaves.update(range(144,150));used_leaves.update(range(152,169,2))
        if group=='down-u':used_leaves.update([19,21,23,25,27,29,265,267,269,271,273,275,278,280,282,284])
        tiles={l:rasters[l] for l in sorted(used_leaves)}
        png,w,h,rects=W['build_atlas'](tiles);(dest/'actor.png').write_bytes(png)
        cells={l:[*rects[l],xy[0]/20,xy[1]/20] for l,(_,_,_,_,xy) in tiles.items()}
        faces={};audio={}
        if group=='motion':
            for role,field in [('small','url'),('big','big_url'),('bar','bar_url'),('win','win_url')]:
                name=fighter.find('face').get(field);buf=(assets.parent/name).read_bytes();im=Image.open(io.BytesIO(buf))
                path=Path(name).name.replace('_','-');(dest/path).write_bytes(buf)
                faces[role]=dict(path=path,width=im.width,height=im.height,sha256=W['sha'](buf),source=name)
        for sf,i in CUES[group].items():
            audio[sf]=decode_sound(g,i,dest/f'sound-{i}.wav',9400 if sf==1045 else None)
            if sf==331:
                assert (audio[sf]['hz'],audio[sf]['count'])==(11025,16416)
                audio[sf].update(inPoint44=6500,outPoint44=65230)
            if sf==337:assert (audio[sf]['hz'],audio[sf]['count'])==(11025,4130)
            if sf==1035:audio[sf]['levels']=[0x33e4,0x32bd]
            if sf==1045:audio[sf]['levels']=[0x5307,0x5555]
        voices={}
        if group=='reactions':
            for key,i in VOICES.items():voices[key]=decode_sound(g,i,dest/f'sound-{i}.wav')
        m=dict(schema='itachi-'+group+'/v1',actor=566,source=SHA,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},
               children={s:children[s] for s in sorted(used)},cells=cells,faces=faces,audio=audio,voices=voices,
               atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
        if group=='up-j':
            m['mask260']=W['rect'](g(2,260),2)[0]
            assert [(a['count'],a['hz'],a['seek']) for a in audio.values()]==[(12672,11025,1661),(6086,11025,1661),(16632,11025,1661),(3544,11025,1661)]
        if group=='air-u':assert [(a['id'],a['count'],a['hz']) for a in audio.values()]==[(72,6086,11025)]
        if group=='air-j':
            assert [(a['id'],a['count'],a['hz']) for a in audio.values()]==[(62,2911,11025),(67,2932,11025),(67,2932,11025)]
            m['fire']=dict(symbol=61,mounts=air_mounts,frames=fire)
        if group=='neutral-u':
            assert [(a['count'],a['hz'],a['seek']) for a in audio.values()]==[(10080,11025,1661),(2932,11025,1661)]
            m['fire']=dict(symbol=61,mounts=mounts,frames=fire)
        if group=='up-u':
            assert [(a['count'],a['hz'],a['seek']) for a in audio.values()]==[(7200,11025,1661),(4130,11025,1661)]
            m['fire']=dict(symbol=178,mounts=up_u_mounts,frames=up_fire,bounds=[0,0,46,45])
        if group=='down-j':
            assert [(a['count'],a['hz'],a['seek']) for a in audio.values()]==[(12701,11025,1661),(16632,11025,1661)]
            audio[251]['envelope44']=[[0,0,0],[16632,32768,32768]]
            m['clone']=dict(symbol=169,mounts=clone_mounts,frames=clone,nested=clone_anim)
        if group=='down-u':
            assert [(a['count'],a['hz'],a['seek']) for a in audio.values()]==[(10656,11025,1661)]
            child_audio={i:decode_sound(g,i,dest/f'sound-{i}.wav',inpoint44=5700 if i==128 else 0) for i in (128,113,276)}
            assert [(a['count'],a['hz'],a['seek']) for a in child_audio.values()]==[(5775,11025,1661),(4130,11025,1661),(6048,11025,1661)]
            m['clone']=dict(symbol=285,mounts=down_u_mounts,frames=down_u_clone,nested=down_u_anim,nestedSymbol=30,audio=child_audio,cues={28:[128,113],37:[276,113]})
        doc=(json.dumps(m,separators=(',',':'))+'\n').encode();(dest/'manifest.json').write_bytes(doc)
        print(group,W['sha'](doc),len(doc),len(png),flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ('assets','jar','out'):p.add_argument(arg,type=Path)
    p.add_argument('--group',choices=GROUPS)
    a=p.parse_args();export(a.assets,a.jar,a.out,a.group)
