#!/usr/bin/env python3
"""Extract ordinary Madara #906 from the supplied BVN3.3 ZIP's original members."""
import argparse, io, json, math, runpy, struct, subprocess, wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image

TOOLS = Path(__file__).parent
W = runpy.run_path(str(TOOLS / 'export-stock-walk.py'))
T = runpy.run_path(str(TOOLS / 'export-stock-title-menu.py'))
J = T['_SPRITES']
SHA = '7f0d543386657aa5a36939b13f06b7e80fc213998994a5d74f641fc1b14dad4d'
OUTER = (52429, 0, 0, 51922, -13, -344)
# Guard F917–934 contains blend/filter layers and is deliberately a separate
# source export; these groups never delete/simplify a selected visual layer.
GROUPS = {'dash':set(range(27,36)), 'motion':{1,*range(10,17),*range(41,66),*range(1020,1095)},
          'j1':set(range(115,127)), 'j2':set(range(132,150)), 'j3':set(range(152,170)), 'j4':set(range(178,199)),
          'reactions':{*range(935,988),*range(997,1008),*range(1114,1149),*range(1156,1177)}}
CUES = {'dash':{},'motion':{1022:798},'j1':{116:113},'j2':{134:113},'j3':{154:113},'j4':{179:140,181:143},'reactions':{1116:800}}
VOICES = {'hurt1':1,'hurt2':2,'die':3}
NESTED={17:8,40:4,45:4,771:10,799:15}
def decode_sound(g,i,path,clip=None):
    tag=g(14,i);assert tag[2]>>4==2 and not tag[2]&1
    hz=(5512,11025,22050,44100)[(tag[2]>>2)&3]; count,seek=struct.unpack_from('<Ih',tag,3)
    mp3=tag[9:]
    pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=mp3,capture_output=True,check=True).stdout
    assert 0<=seek and (seek+count)*2<=len(pcm)
    count0=count
    if clip is not None:
        assert hz==22050 and clip%2==0;count=clip//2
        assert count<=count0
    with wave.open(str(path),'wb') as file:
        file.setparams((1,2,hz,0,'NONE','not compressed'));file.writeframes(pcm[seek*2:(seek+count)*2])
    return dict(id=i,path=path.name,bytes=path.stat().st_size,hz=hz,count=count,sourceCount=count0,seek=seek,sha256=W['sha'](path.read_bytes()))
def export(assets,jar,out,only=None):
    source=assets/'fighter/madara.swf'; raw=source.read_bytes()
    assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    cfg=(assets/'config/fighter.xml').read_bytes()
    assert W['sha'](cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    fighter=ET.fromstring(cfg).find("./fighter[@id='madara']")
    assert fighter.find('file').attrib==dict(url='assets/fighter/madara.swf',startFrame='1')
    t=W['load_timeline'](raw); g=lambda k,i:W['definition'](t,k,i)
    assert W['frame_states'](t,2)[1][1]=={1:(906,OUTER,'mc')}
    assert W['frame_states'](W['tags'](g(39,7),4),1)[0][1]=={1:(6,W['IDENTITY'],None)}
    assert W['rect'](g(32,6),2)[0]==(0,1319,0,810)
    groups={k:v for k,v in GROUPS.items() if only is None or k==only}; wanted=set.union(*groups.values()); cues={};tags=[];f=1; filtered=set()
    for k,b in W['tags'](g(39,906),4):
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
                # may contain them. This includes the special guard F917–934.
                filtered.add(dep)
                if flag&64:flag&=~64
                k,b=26,bytes([flag])+b[2:n] if k==70 else bytes([flag])+b[1:n]
        elif k==28:filtered.discard(W['u16'](b))
        if k==15 and f in wanted:
            assert b[2:]==b'\0'
            cues[f]=W['u16'](b)
        tags.append((k,b))
        if k==1:
            assert f not in wanted or not filtered
            f+=1
    assert f==1349
    assert cues=={f:i for k in groups for f,i in CUES[k].items()}
    states=J['tracked_frames'](tags,wanted);symbols={};rows={};children={}; leaves=set()
    for f,(label,slots) in states.items():
        visual=[];markers={}
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            if name:
                assert name in ('AImain','bdmn','k1atm','k2atm','k3atm','k4atm') and (name=='AImain' or sym==7)
                if name!='AImain':markers[name]=mat
                continue
            assert color[0][:3]==(256,256,256) and color[1]==(0,0,0,0) and 0<=color[0][3]<=256
            if color[0][3]==0:continue
            visual.append([sym,mat,color[0][3]])
            if sym not in children:
                if sym in NESTED:
                    s=g(39,sym);count=W['u16'](s,2); assert count==NESTED[sym]
                    anim=[]
                    for _, layer in J['tracked_frames'](W['tags'](s,4),set(range(1,count+1))).values():
                        assert set(layer)=={1};leaf,cm,n,c=layer[1];assert n is None and c==J['COLOR_IDENTITY']
                        anim.append([leaf,cm])
                else:anim=[[sym,W['IDENTITY']]]
                children[sym]=anim;leaves.update(leaf for leaf,_ in anim)
        assert visual or 29<=f<=31
        rows[f]=[visual,markers.get('bdmn'),markers.get('k1atm') or markers.get('k2atm') or markers.get('k3atm') or markers.get('k4atm')]
    assert sorted(f for f in wanted if rows[f][2] is not None)==sorted([f for f in (117,118,135,136,155,156,*range(182,184)) if f in wanted]), ({f:rows[f][2] for f in sorted(wanted) if rows[f][2] is not None}, wanted)
    if 'j1' in groups: assert rows[117][2]==(38532,0,0,49224,-88,-703)
    if 'j2' in groups: assert rows[135][2]==(59649,0,0,49188,-234,-208) and rows[136][2]==rows[135][2]
    if 'j3' in groups: assert rows[155][2]==(31363,0,0,64703,-65,-806) and rows[156][2]==rows[155][2]
    if 'j4' in groups: assert all(rows[f][2]==(44908,0,0,78992,-176,-989) for f in range(182,184))
    rasters={}
    with TemporaryDirectory() as tmp:
        tmp=Path(tmp); ids=','.join(map(str,sorted(leaves)))
        for fmt in ('svg','png'):
            proc=subprocess.run(['java','-Djava.awt.headless=true','-Xmx480m','-jar',str(jar),'-selectid',ids,'-zoom','1',
              '-format','shape:'+fmt,'-export','shape',str(tmp/fmt),str(source)],capture_output=True,check=True,timeout=180)
            assert b'Export finished.' in proc.stdout
        for leaf in leaves:
            l,r,top,bot=W['rect'](g(22 if leaf==33 else 2,leaf),2)[0]
            assert T['translated_origin'](next((tmp/'svg').rglob(f'{leaf}.svg')))==(-l/20,-top/20)
            im=Image.open(next((tmp/'png').rglob(f'{leaf}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
            rasters[leaf]=(*im.size,im.tobytes(),None,(l,top))
    for group,frames in groups.items():
        dest=out/('stock-madara-'+group);dest.mkdir(parents=True,exist_ok=True)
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
        for sf,i in CUES[group].items():
            # F134/F154 and ordinary F116 all StartSound #113 with SoundInfo 00.
            # The signed J1 PCM is reused, not duplicated into the J2 pack.
            if group not in ('j2','j3'): audio[sf]=decode_sound(g,i,dest/f'sound-{i}.wav')
        voices={}
        if group=='reactions':
            for key,i in VOICES.items():voices[key]=decode_sound(g,i,dest/f'sound-{i}.wav')
        m=dict(schema='madara-'+group+'/v1',actor=906,source=SHA,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},
               children={s:children[s] for s in sorted(used)},cells=cells,faces=faces,audio=audio,voices=voices,
               atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
        if group in ('j2','j3'): m['sourceCue']=[134 if group=='j2' else 154,113,'00',116]
        doc=(json.dumps(m,separators=(',',':'))+'\n').encode();(dest/'manifest.json').write_bytes(doc)
        print(group,W['sha'](doc),len(doc),len(png),flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ('assets','jar','out'):p.add_argument(arg,type=Path)
    p.add_argument('--group',choices=GROUPS)
    a=p.parse_args();export(a.assets,a.jar,a.out,a.group)
