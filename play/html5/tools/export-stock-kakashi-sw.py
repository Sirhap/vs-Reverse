#!/usr/bin/env python3
"""Extract ordinary Kakashi Kamui F2/#551 from the supplied BVN3.3 ZIP's original members."""
import argparse, io, json, math, runpy, struct, subprocess, wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image

TOOLS = Path(__file__).parent
W = runpy.run_path(str(TOOLS / 'export-stock-walk.py'))
T = runpy.run_path(str(TOOLS / 'export-stock-title-menu.py'))
J = T['_SPRITES']
SHA = '5bacc721a35a99fb99109698f4d442e711c76085a6aa81d50bc761e9ab4a9584'
OUTER = (65470, 0, 0, 65562, 0, -339)
GROUPS={'motion':{1,*range(10,26),*range(50,76),*range(1279,1341)},'dash':set(range(34,45)),
        'j1':set(range(145,158)),'reactions':{*range(1168,1248),*range(1259,1262),*range(1359,1384),*range(1389,1418)}}
CUES={'motion':{1292:456,1322:457},'dash':{},'j1':{145:97,149:53},'reactions':{1389:476}}
# Note the literal leading space on snd_die. No unqualified death-voice alias:
# the source linkage itself is not the usual snd_die.
VOICES={'hurt1':2,'hurt2':1,' snd_die':3}
NESTED={13:16,42:4,422:8,455:36}
def decode_sound(g,i,path,out44=None,in44=0):
    tag=g(14,i);assert tag[2]>>4==2
    hz=(5512,11025,22050,44100)[(tag[2]>>2)&3]; channels=(tag[2]&1)+1
    count,seek=struct.unpack_from('<Ih',tag,3);mp3=tag[9:]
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
def export(assets,jar,out):
    source=assets/'fighter/kakashi_sw.swf'; raw=source.read_bytes()
    assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    cfg=(assets/'config/fighter.xml').read_bytes()
    assert W['sha'](cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    fighter=ET.fromstring(cfg).find("./fighter[@id='kakashi_sw']")
    assert fighter.find('file').attrib==dict(url='assets/fighter/kakashi_sw.swf',startFrame='1')
    assert fighter.find('bgm').attrib==dict(url='assets/bgm/naruto.mp3',rate='70')
    t=W['load_timeline'](raw); g=lambda k,i:W['definition'](t,k,i)
    sound_ids={W['u16'](b) for k,b in t if k==14}
    linked={}
    for k,b in t:
        if k==76:
            off=2
            for _ in range(W['u16'](b)):
                ident=W['u16'](b,off);off+=2;end=b.index(0,off);name=b[off:end].decode();off=end+1
                if ident in sound_ids:linked[name]=ident
    assert linked=={'snd_hurt1':2,'snd_hurt2':1,' snd_die':3}
    assert W['frame_states'](t,2)[1][1]=={1:(551,OUTER,'mc')}
    assert W['frame_states'](W['tags'](g(39,5),4),1)[0][1]=={1:(4,W['IDENTITY'],None)}
    assert W['rect'](g(32,4),2)[0]==(0,1319,0,810)
    wanted=set.union(*GROUPS.values()); cues={};tags=[];f=1; filtered={};screen=set()
    for k,b in W['tags'](g(39,551),4):
        if k in (26,70):
            flag=b[0];dep=W['u16'](b,1 if k==26 else 2);n=3 if k==26 else 4
            if flag&2:n+=2
            if flag&4:_,n=J['matrix'](b,n)
            if flag&8:_,n=J['color_transform'](b,n)
            if flag&16:n+=2
            if flag&32:n=b.index(0,n)+1
            if flag&2 and not flag&1:filtered.pop(dep,None)
            if k==70 or flag&64:
                # Only original #455 opening layer uses BlendMode Screen.
                if k==70:
                    filtered[dep]=(b[1],b[n:])
                if flag&64:flag&=~64
                k,b=26,bytes([flag])+b[2:n] if k==70 else bytes([flag])+b[1:n]
        elif k==28:filtered.pop(W['u16'](b),None)
        if k==15 and f in wanted:
            expected={}
            assert b[2:]==expected.get(f,b'\0')
            cues[f]=W['u16'](b)
        tags.append((k,b))
        if k==1:
            if f in wanted:
                assert filtered==({24:(2,b'\x04')} if 1292<=f<=1310 else {})
                if filtered:screen.add(f)
            f+=1
    assert f==1615
    assert cues=={f:i for c in CUES.values() for f,i in c.items()}
    states=J['tracked_frames'](tags,wanted);symbols={};rows={};children={}; leaves=set()
    for f,(label,slots) in states.items():
        visual=[];markers={}
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            if name:
                assert name in ('AImain','bdmn','k1atm') and (name=='AImain' or sym==5)
                if name!='AImain':markers[name]=mat
                continue
            if f in (34,35,36,42,43):
                assert sym==31 and color==((0,0,0,256),(12,15,10,0))
            else:assert color[0][:3]==(256,256,256) and color[1]==(0,0,0,0) and 0<=color[0][3]<=256
            if color[0][3]==0:continue
            visual.append([sym,mat,color[0][3],"screen" if f in screen and dep==24 else "source-over"])
            if sym not in children:
                if sym in NESTED:
                    s=g(39,sym);count=W['u16'](s,2); assert count==NESTED[sym]
                    anim=[]
                    for f2, (_, layer) in J['tracked_frames'](W['tags'](s,4),set(range(1,count+1))).items():
                        assert set(layer)=={1};leaf,cm,n,c=layer[1];assert n is None and c==J['COLOR_IDENTITY']
                        anim.append([leaf,cm])
                else:anim=[[sym,W['IDENTITY']]]
                children[sym]=anim;leaves.update(leaf for leaf,_ in anim)
        assert bool(visual)==(not 37<=f<=41)
        rows[f]=[visual,markers.get('bdmn'),markers.get('k1atm')]
    assert sorted(f for f in wanted if rows[f][2] is not None)==[149,150]
    assert rows[149][2]==(39758,0,0,32370,10,-297)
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
            if leaf==31:
                # Source authored constant RGB tint on all visible #31 dash
                # rows. Preserve original alpha and placement, not a generic silhouette.
                tinted=Image.new('RGBA',im.size,(12,15,10,255));tinted.putalpha(im.getchannel('A'));im=tinted
            rasters[leaf]=(*im.size,im.tobytes(),None,(l,top))
    for group,frames in GROUPS.items():
        dest=out/('stock-kakashi-sw-'+group);dest.mkdir(parents=True,exist_ok=True)
        used={s for f in frames for s,_,_,_ in rows[f][0]}
        used_leaves={l for s in used for l,_ in children[s]};tiles={l:rasters[l] for l in sorted(used_leaves)}
        png,w,h,rects=W['build_atlas'](tiles);(dest/'actor.png').write_bytes(png)
        cells={l:[*rects[l],xy[0]/20,xy[1]/20] for l,(_,_,_,_,xy) in tiles.items()}
        faces={};audio={}
        if group=='motion':
            for role,field in [('small','url'),('big','big_url'),('bar','bar_url'),('win','win_url')]:
                name=fighter.find('face').get(field);buf=(assets.parent/name).read_bytes();im=Image.open(io.BytesIO(buf))
                path=Path(name).name.replace('_','-');(dest/path).write_bytes(buf)
                faces[role]=dict(path=path,width=im.width,height=im.height,sha256=W['sha'](buf),source=name)
        for sf,i in CUES[group].items():
            audio[sf]=decode_sound(g,i,dest/f'sound-{i}.wav',None)
        voices={}
        if group=='reactions':
            for key,i in VOICES.items():voices[key]=decode_sound(g,i,dest/f'sound-{i}.wav')
        m=dict(schema='kakashi-sw-'+group+'/v1',actor=551,source=SHA,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},
               children={s:children[s] for s in sorted(used)},cells=cells,faces=faces,audio=audio,voices=voices,
               atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
        doc=(json.dumps(m,separators=(',',':'))+'\n').encode();(dest/'manifest.json').write_bytes(doc)
        print(group,W['sha'](doc),len(doc),len(png),flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ('assets','jar','out'):p.add_argument(arg,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
