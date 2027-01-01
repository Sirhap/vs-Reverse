#!/usr/bin/env python3
"""Extract ordinary Mayuri F2/#474 from the supplied BVN3.3 ZIP's original members."""
import argparse, io, json, math, runpy, struct, subprocess, wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image

TOOLS = Path(__file__).parent
W = runpy.run_path(str(TOOLS / 'export-stock-walk.py'))
T = runpy.run_path(str(TOOLS / 'export-stock-title-menu.py'))
J = T['_SPRITES']
SHA = '0e2f5ae63604cf1606e1fb5432c956adfe8f56b7bf34ba270c1acf74fc976062'
OUTER = (65536, 0, 0, 65582, -13, -478)
GROUPS={'motion':{1,*range(10,27),*range(53,78),*range(1101,1146)},'dash':set(range(33,45)),
        'j1':set(range(145,162)),'j2':set(range(166,182)),'j3':set(range(186,224)),'down-j':set(range(233,263)),'reactions':{*range(992,1062),*range(1078,1089),*range(1158,1177),*range(1188,1203)}}
CUES={'motion':{55:35,1105:472},'dash':{},'j1':{147:43},'j2':{169:65},'j3':{195:[74,43],202:[83,65]},'down-j':{236:[90],238:[93]},'reactions':{1081:467,1161:472}}
VOICES={'hurt1':1,'hurt2':2}
NESTED={14:9,40:3}
def decode_sound(g,i,path,out44=None,in44=0):
    tag=g(14,i);assert tag[2]>>4==2
    hz=(5512,11025,22050,44100)[(tag[2]>>2)&3]; channels=(tag[2]&1)+1
    count,seek=struct.unpack_from('<Ih',tag,3);mp3=tag[9:]
    if i in (35,467):
        tail=bytes.fromhex({35:'ff030c00000026',467:'3f0e0e00000001'}[i]);assert mp3.endswith(tail);mp3=mp3[:-len(tail)]
    pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=mp3,capture_output=True,check=True).stdout
    assert 0<=seek and (seek+count)*2*channels<=len(pcm)
    count0=count
    start=in44*hz//44100
    assert start*44100==in44*hz
    if out44 is not None:
        assert out44*hz%44100==0 and out44*hz//44100<=count
        count=out44*hz//44100
    count-=start
    with wave.open(str(path),'wb') as file:
        file.setparams((channels,2,hz,0,'NONE','not compressed'));file.writeframes(pcm[(seek+start)*2*channels:(seek+start+count)*2*channels])
    return dict(id=i,path=path.name,bytes=path.stat().st_size,hz=hz,channels=channels,count=count,sourceCount=count0,seek=seek,sha256=W['sha'](path.read_bytes()))
def export(assets,jar,out,group=None):
    groups={group:GROUPS[group]} if group else GROUPS
    source=assets/'fighter/mayuri.swf'; raw=source.read_bytes()
    assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    cfg=(assets/'config/fighter.xml').read_bytes()
    assert W['sha'](cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    fighter=ET.fromstring(cfg).find("./fighter[@id='mayuri']")
    assert fighter.find('file').attrib==dict(url='assets/fighter/mayuri.swf',startFrame='1')
    assert fighter.find('bgm').attrib==dict(url='assets/bgm/bleachboss.mp3',rate='100')
    t=W['load_timeline'](raw); g=lambda k,i:W['definition'](t,k,i)
    sound_ids={W['u16'](b) for k,b in t if k==14}
    linked={}
    for k,b in t:
        if k==76:
            off=2
            for _ in range(W['u16'](b)):
                ident=W['u16'](b,off);off+=2;end=b.index(0,off);name=b[off:end].decode();off=end+1
                if ident in sound_ids:linked[name]=ident
    assert linked=={'snd_hurt1':1,'snd_hurt2':2}
    assert W['frame_states'](t,2)[1][1]=={1:(474,OUTER,'mc')}
    assert W['frame_states'](W['tags'](g(39,6),4),1)[0][1]=={1:(5,W['IDENTITY'],None)}
    assert W['rect'](g(32,5),2)[0]==(0,1319,0,810)
    wanted=set.union(*groups.values()); cues={};tags=[];f=1; filtered=set()
    for k,b in W['tags'](g(39,474),4):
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
            sid=W['u16'](b)
            expected={(55,35):bytes.fromhex('09f41a00000100000000e433bd32'),(169,65):bytes.fromhex('080100000000914fb950'),(202,65):bytes.fromhex('080100000000914fb950'),(1081,467):bytes.fromhex('0ab8240000010000000007535555')}
            assert b[2:]==expected.get((f,sid),b'\0')
            cues.setdefault(f,[]).append(sid)
        tags.append((k,b))
        if k==1:
            assert f not in wanted or not filtered
            f+=1
    assert f==1218
    assert cues=={f:i if isinstance(i,list) else [i] for group in groups for f,i in CUES[group].items()}
    states=J['tracked_frames'](tags,wanted);symbols={};rows={};children={}; leaves=set(); hit_ids={}
    for f,(label,slots) in states.items():
        visual=[];markers={}
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            if name:
                assert name in ('AImain','bdmn','k1atm','k2atm','k31atm','k3atm','kj1atm','kj12atm') and (name=='AImain' or sym==6)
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
                        anim.append([leaf,cm])
                else:anim=[[sym,W['IDENTITY']]]
                children[sym]=anim;leaves.update(leaf for leaf,_ in anim)
        assert visual
        attacks=[(name,mat) for name,mat in markers.items() if name.endswith('atm')]
        assert len(attacks)<=1
        if attacks:hit_ids[f]=attacks[0][0][:-3]
        rows[f]=[visual,markers.get('bdmn'),attacks[0][1] if attacks else None]
    assert sorted(f for f in wanted if rows[f][2] is not None)==[f for f in (146,147,169,170,171,195,196,202,203,242,243,244,247,248,249) if f in wanted]
    if 'j1' in groups:assert rows[146][2]==(32848,0,0,55312,-26,-226)
    if 'j2' in groups:assert rows[169][2]==(42119,0,0,32042,-308,-466)
    if 'j3' in groups:assert {f:hit_ids[f] for f in (195,196,202,203)}=={195:'k31',196:'k31',202:'k3',203:'k3'}
    if 'down-j' in groups:assert {f:hit_ids[f] for f in (242,243,244,247,248,249)}=={242:'kj1',243:'kj1',244:'kj1',247:'kj12',248:'kj12',249:'kj12'}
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
        dest=out/('stock-mayuri-'+group);dest.mkdir(parents=True,exist_ok=True)
        used={s for f in frames for s,_,_ in rows[f][0]}
        used_leaves={l for s in used for l,_ in children[s]};tiles={l:rasters[l] for l in sorted(used_leaves)}
        png,w,h,rects=W['build_atlas'](tiles);(dest/'actor.png').write_bytes(png)
        cells={l:[*rects[l],xy[0]/20,xy[1]/20] for l,(_,_,_,_,xy) in tiles.items()}
        faces={};audio={}
        if group=='motion':
            for role,field in [('small','url'),('big','big_url'),('bar','bar_url'),('win','win_url')]:
                name=fighter.find('face').get(field);buf=(assets.parent/name).read_bytes();im=Image.open(io.BytesIO(buf))
                path=Path(name).name.replace('_','-');(dest/path).write_bytes(buf)
                faces[role]=dict(path=path,width=im.width,height=im.height,sha256=W['sha'](buf),source=name)
        for sf,ids in CUES[group].items():
            for i in ids if isinstance(ids,list) else [ids]:
                key=i if group in ('j3','down-j') else sf
                audio[key]=decode_sound(g,i,dest/f'sound-{i}.wav',9400 if sf==1081 else None,6900 if sf==55 else 0)
                if sf==55:audio[key]["levels"]=[0x33e4,0x32bd]
                if i==65:audio[key]["levels"]=[0x4f91,0x50b9]
                if sf==1081:audio[key]["levels"]=[0x5307,0x5555]
        voices={}
        if group=='reactions':
            for key,i in VOICES.items():voices[key]=decode_sound(g,i,dest/f'sound-{i}.wav')
        m=dict(schema='mayuri-'+group+'/v1',actor=474,source=SHA,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},
               children={s:children[s] for s in sorted(used)},cells=cells,faces=faces,audio=audio,voices=voices,
               atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
        if group in ('j3','down-j'):m.update(cues=CUES[group],hitIds={f:hit_ids[f] for f in sorted(frames) if f in hit_ids})
        doc=(json.dumps(m,separators=(',',':'))+'\n').encode();(dest/'manifest.json').write_bytes(doc)
        print(group,W['sha'](doc),len(doc),len(png),flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ('assets','jar','out'):p.add_argument(arg,type=Path)
    p.add_argument("--group",choices=GROUPS)
    a=p.parse_args();export(a.assets,a.jar,a.out,a.group)
