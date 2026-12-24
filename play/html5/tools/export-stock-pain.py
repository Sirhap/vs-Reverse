#!/usr/bin/env python3
"""Extract ordinary Pain #622 from the supplied BVN3.3 ZIP's original members."""
import argparse, io, json, math, runpy, struct, subprocess, wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image

TOOLS = Path(__file__).parent
W = runpy.run_path(str(TOOLS / 'export-stock-walk.py'))
T = runpy.run_path(str(TOOLS / 'export-stock-title-menu.py'))
J = T['_SPRITES']
SHA = '1568f350579ef845c1df143c9118fb3c98253feec99dc544703e51c4b35a4ee9'
OUTER = (65628, 0, 0, 65628, 8, -455)
GROUPS = {'dash':set(range(25,36)), 'motion':{1,*range(10,23),*range(41,66),*range(1243,1296)},
          'j1':set(range(169,185)),
          'reactions':{*range(1133,1202),*range(1218,1229),*range(1323,1346),*range(1353,1374)}}
CUES = {'dash':{},'motion':{1254:43},'j1':{172:43},'reactions':{1218:610,1228:611,1323:614}}
VOICES = {'hurt':1}
NESTED={16:8,24:12,28:4,33:4,36:4,604:8,621:1}
def decode_sound(g,i,path,clip=None):
    tag=g(14,i);assert tag[2]>>4==2 and not tag[2]&1
    hz=(5512,11025,22050,44100)[(tag[2]>>2)&3]; count,seek=struct.unpack_from('<Ih',tag,3)
    mp3=tag[9:]
    if i in (610,611):
        tail=bytes.fromhex({610:'ff030c00000026',611:'3f0e0e00000001'}[i]);assert mp3.endswith(tail);mp3=mp3[:-len(tail)]
    pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=mp3,capture_output=True,check=True).stdout
    assert 0<=seek and (seek+count)*2<=len(pcm)
    count0=count
    if clip is not None:
        assert hz==22050 and clip%2==0;count=clip//2
        assert count<=count0
    with wave.open(str(path),'wb') as file:
        file.setparams((1,2,hz,0,'NONE','not compressed'));file.writeframes(pcm[seek*2:(seek+count)*2])
    return dict(id=i,path=path.name,bytes=path.stat().st_size,hz=hz,count=count,sourceCount=count0,seek=seek,sha256=W['sha'](path.read_bytes()))
def export(assets,jar,out):
    source=assets/'fighter/pain.swf'; raw=source.read_bytes()
    assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    cfg=(assets/'config/fighter.xml').read_bytes()
    assert W['sha'](cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    fighter=ET.fromstring(cfg).find("./fighter[@id='pain']")
    assert fighter.find('file').attrib==dict(url='assets/fighter/pain.swf',startFrame='1')
    t=W['load_timeline'](raw); g=lambda k,i:W['definition'](t,k,i)
    assert W['frame_states'](t,2)[1][1]=={1:(622,OUTER,'mc')}
    assert W['frame_states'](W['tags'](g(39,6),4),1)[0][1]=={1:(5,W['IDENTITY'],None)}
    assert W['rect'](g(32,5),2)[0]==(0,1319,0,810)
    wanted=set.union(*GROUPS.values()); cues={};tags=[];f=1; filtered=set()
    for k,b in W['tags'](g(39,622),4):
        if k==70:
            # These explicit blend/filter placements belong to unselected skills.
            # Keep the display list until removal/overwrite; reject selected filters.
            dep=W['u16'](b,2)
            assert (f,dep,b[0],b[1],b[-1]) in [(141,24,22,2,4),(238,24,22,2,4),(647,24,22,2,4),
                    (758,24,22,2,4),(824,24,22,2,4),(869,23,22,1,8),(871,23,1,1,0),(915,24,22,2,4)]
            n=6 if b[0]&2 else 4
            if b[0]&4:_,n=J['matrix'](b,n)
            if b[0]&8:_,n=J['color_transform'](b,n)
            if b[0]&16:n+=2
            if b[0]&32:n=b.index(0,n)+1
            filtered.add(dep);k,b=26,b[:1]+b[2:n]
        elif k==28:filtered.discard(W['u16'](b))
        elif k==26 and b[0]&2 and not b[0]&1:filtered.discard(W['u16'](b,1))
        if k==15 and f in wanted:
            expected={1218:bytes.fromhex('080100000000e433bd32'),1228:bytes.fromhex('0ab8240000010000000007535555')}
            assert b[2:]==expected.get(f,b'\0')
            cues[f]=W['u16'](b)
        tags.append((k,b))
        if k==1:
            assert f not in wanted or not filtered
            f+=1
    assert f==1398
    assert cues=={f:i for c in CUES.values() for f,i in c.items()}
    states=J['tracked_frames'](tags,wanted);symbols={};rows={};children={}; leaves=set()
    for f,(label,slots) in states.items():
        visual=[];markers={}
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            if name:
                assert name in ('AImain','bdmn','k1atm') and (name=='AImain' or sym==6)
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
        assert visual
        rows[f]=[visual,markers.get('bdmn'),markers.get('k1atm')]
    assert sorted(f for f in wanted if rows[f][2] is not None)==[172,173]
    assert rows[172][2]==(24051,0,0,79156,221,-509)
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
    for group,frames in GROUPS.items():
        dest=out/('stock-pain-'+group);dest.mkdir(parents=True,exist_ok=True)
        used={s for f in frames for s,_,_ in rows[f][0]}
        used_leaves={l for s in used for l,_ in children[s]};tiles={l:rasters[l] for l in sorted(used_leaves)}
        png,w,h,rects=W['build_atlas'](tiles);(dest/'actor.png').write_bytes(png)
        cells={l:[*rects[l],xy[0]/20,xy[1]/20] for l,(_,_,_,_,xy) in tiles.items()}
        # Source ShadowEffectView ColorTransform offsets each straight RGBA
        # color channel by -50. Render from unpremultiplied FFDec leaf tiles,
        # not from Canvas-decoded antialiased pixels.
        shadow={}
        if group=='dash':
            def tint(raw):
                rgba=bytearray(raw)
                for i in range(0,len(rgba),4):
                    if rgba[i+3]:
                        for j in range(3):rgba[i+j]=max(0,rgba[i+j]-50)
                return bytes(rgba)
            sp,sw,sh,srects=W['build_atlas']({k:(iw,ih,tint(px),i,offset) for k,(iw,ih,px,i,offset) in tiles.items()})
            assert (sw,sh,srects)==(w,h,rects)
            (dest/'shadow.png').write_bytes(sp)
            shadow=dict(shadow=dict(path='shadow.png',width=w,height=h,sha256=W['sha'](sp),offset=[-50,-50,-50]))
        faces={};audio={}
        if group=='motion':
            for role,field in [('small','url'),('big','big_url'),('bar','bar_url'),('win','win_url')]:
                name=fighter.find('face').get(field);buf=(assets.parent/name).read_bytes();im=Image.open(io.BytesIO(buf))
                path=Path(name).name.replace('_','-');(dest/path).write_bytes(buf)
                faces[role]=dict(path=path,width=im.width,height=im.height,sha256=W['sha'](buf),source=name)
        for sf,i in CUES[group].items():
            audio[sf]=decode_sound(g,i,dest/f'sound-{i}.wav',9400 if sf==1228 else None)
            if sf==1218:audio[sf]['levels']=[0x33e4,0x32bd]
            if sf==1228:audio[sf]['levels']=[0x5307,0x5555]
        voices={}
        if group=='reactions':
            for key,i in VOICES.items():voices[key]=decode_sound(g,i,dest/f'sound-{i}.wav')
        m=dict(schema='pain-'+group+'/v1',actor=622,source=SHA,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},
               children={s:children[s] for s in sorted(used)},cells=cells,faces=faces,audio=audio,voices=voices,
               atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)),**shadow)
        doc=(json.dumps(m,separators=(',',':'))+'\n').encode();(dest/'manifest.json').write_bytes(doc)
        print(group,W['sha'](doc),len(doc),len(png),flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ('assets','jar','out'):p.add_argument(arg,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
