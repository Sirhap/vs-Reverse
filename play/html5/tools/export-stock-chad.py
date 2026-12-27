#!/usr/bin/env python3
"""Extract ordinary Chad #541 from the supplied BVN3.3 ZIP's original members."""
import argparse, io, json, math, runpy, struct, subprocess, wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image

TOOLS = Path(__file__).parent
W = runpy.run_path(str(TOOLS / 'export-stock-walk.py'))
T = runpy.run_path(str(TOOLS / 'export-stock-title-menu.py'))
J = T['_SPRITES']
SHA = '3c3657e1784f322ad5bb0c1eb44781b034c4f8da925e466c99fb8ddea210e50a'
OUTER = (65536, 0, 0, 65536, -10, -485)
GROUPS = {'dash':set(range(32,47)), 'motion':{1,*range(10,27),*range(52,77),*range(944,968)},
          'j1':set(range(162,176)), 'j234':{*range(179,195),*range(199,214),*range(219,242)},'down-j':{*range(244,262),*range(268,288)}, 'up-j':set(range(402,420)),'ground-u':set(range(314,338)),'up-u':set(range(429,449)),'down-u':{*range(360,370),*range(372,399)},
          'reactions':{*range(835,914),*range(922,932),*range(1021,1168)}}
CUES = {'dash':{},'motion':{944:505},'j1':{165:114},'j234':{181:114,201:114,225:56,2251:57},'down-j':{269:80,270:57},'up-j':{405:56,4051:230},'ground-u':{320:80,321:86},'up-u':{433:80,434:86},'down-u':{361:188,373:197},'reactions':{1029:524}}
VOICES = {'hurt':1}
NESTED={85:4,14:12,35:4,44:4,49:4,145:36,481:10}
def decode_sound(g,i,path,clip=None):
    tag=g(14,i);assert tag[2]>>4==2 and not tag[2]&1
    hz=(5512,11025,22050,44100)[(tag[2]>>2)&3]; count,seek=struct.unpack_from('<Ih',tag,3)
    mp3=tag[9:]
    if i in (93,230):
        # Original MPEG frames followed by the exact seven non-audio bytes.
        frame_count,trailer={93:(16,'ff030c000000ca'),230:(17,'ff030c0000002b')}[i]
        assert count==frame_count*576 and seek==0 and mp3[-7:].hex()==trailer
        pos=0;frames=0
        while pos<len(mp3)-7:
            header=int.from_bytes(mp3[pos:pos+4],'big');assert header>>21==2047 and (header>>19)&3==0 and (header>>17)&3==1
            kb=(0,8,16,24,32,40,48,56,64,80,96,112,128,144,160,0)[(header>>12)&15];rate=(44100,48000,32000)[(header>>10)&3]//4
            assert rate==hz and kb;pos+=72000*kb//rate+((header>>9)&1);frames+=1
        assert frames==frame_count and pos==len(mp3)-7;mp3=mp3[:pos]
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
    source=assets/'fighter/chad.swf'; raw=source.read_bytes()
    assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    cfg=(assets/'config/fighter.xml').read_bytes()
    assert W['sha'](cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    fighter=ET.fromstring(cfg).find("./fighter[@id='chad']")
    assert fighter.find('file').attrib==dict(url='assets/fighter/chad.swf',startFrame='1')
    t=W['load_timeline'](raw); g=lambda k,i:W['definition'](t,k,i)
    assert W['frame_states'](t,2)[1][1]=={1:(541,OUTER,'mc')}
    assert W['frame_states'](W['tags'](g(39,4),4),1)[0][1]=={1:(3,W['IDENTITY'],None)}
    assert W['rect'](g(32,3),2)[0]==(0,1319,0,810)
    wanted=set.union(*GROUPS.values()); cues={};tags=[];f=1; filtered=set()
    for k,b in W['tags'](g(39,541),4):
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
                # may contain them. Unselected supers have source blend/filter layers.
                filtered.add(dep)
                if flag&64:flag&=~64
                k,b=26,bytes([flag])+b[2:n] if k==70 else bytes([flag])+b[1:n]
        elif k==28:filtered.discard(W['u16'](b))
        if k==15 and f in wanted:
            if f==405 and W['u16'](b)==230:
                assert b.hex()=='e60008020000000094401e3d5682000000000000';cues[4051]=230
            elif f==373 and W['u16'](b)==197:
                assert b.hex()=='c5000ad07e000001000000007c3eb23f'
                cues[373]=197
            elif f in (225,270) and W['u16'](b)==57:
                assert b.hex()=='3900080100000000914fb950';cues[2251 if f==225 else 270]=57
            else:
                assert b[2:]==b'\0'
                cues[f]=W['u16'](b)
        tags.append((k,b))
        if k==1:
            assert f not in wanted or not filtered
            f+=1
    assert f==1183
    assert cues=={f:i for c in CUES.values() for f,i in c.items()}
    states=J['tracked_frames'](tags,wanted);symbols={};rows={};children={}; leaves=set()
    for f,(label,slots) in states.items():
        visual=[];markers={}
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            if name:
                assert name in ('AImain','bdmn','k1atm','k2atm','k3atm','k4atm','kj10atm','kj1atm','kj2atm','zh1atm','zh2atm','zh3atm') and (name=='AImain' or sym==4)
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
        rows[f]=[visual,markers.get('bdmn'),next((markers[k] for k in ('k1atm','k2atm','k3atm','k4atm','kj1atm','kj2atm','zh1atm','zh2atm','zh3atm') if k in markers),None)]
        if f in GROUPS['down-j']:rows[f].append(markers.get('kj10atm'))
    assert sorted(f for f in wanted if rows[f][2] is not None)==[165,166,181,182,201,202,226,227,271,272,*range(321,329),372,373,406,407,*range(434,441)]
    assert [f for f in sorted(GROUPS['down-j']) if rows[f][3] is not None]==list(range(246,255))
    assert rows[165][2]==(36698,0,0,38343,-78,-396)
    rasters={}
    with TemporaryDirectory() as tmp:
        tmp=Path(tmp); ids=','.join(map(str,sorted(leaves)))
        for fmt in ('svg','png'):
            proc=subprocess.run(['java','-Djava.awt.headless=true','-Xmx480m','-jar',str(jar),'-selectid',ids,'-zoom','1',
              '-format','shape:'+fmt,'-export','shape',str(tmp/fmt),str(source)],capture_output=True,check=True,timeout=180)
            assert b'Export finished.' in proc.stdout
        for leaf in leaves:
            l,r,top,bot=W['rect'](g(22 if leaf==511 else 2,leaf),2)[0]
            assert T['translated_origin'](next((tmp/'svg').rglob(f'{leaf}.svg')))==(-l/20,-top/20)
            im=Image.open(next((tmp/'png').rglob(f'{leaf}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
            rasters[leaf]=(*im.size,im.tobytes(),None,(l,top))
    for group,frames in GROUPS.items():
        dest=out/('stock-chad-'+group);dest.mkdir(parents=True,exist_ok=True)
        used={s for f in frames for s,_,_ in rows[f][0]}
        used_leaves={l for s in used for l,_ in children[s]};tiles={l:rasters[l] for l in sorted(used_leaves)}
        png,w,h,rects=W['build_atlas'](tiles);(dest/'actor.png').write_bytes(png)
        cells={l:[*rects[l],xy[0]/20,xy[1]/20] for l,(_,_,_,_,xy) in tiles.items()}
        # Original ShadowEffectView ColorTransform: (100,0,-100).
        # Preserve straight RGBA and clamp channels before browser blending.
        shadow={}
        if group in ('dash','down-j','up-j','ground-u','up-u','down-u'):
            offset=(100,0,-100)
            def tint(raw):
                rgba=bytearray(raw)
                for i in range(0,len(rgba),4):
                    if rgba[i+3]:
                        for j,v in enumerate(offset):rgba[i+j]=min(255,max(0,rgba[i+j]+v))
                return bytes(rgba)
            sp,sw,sh,srects=W['build_atlas']({k:(iw,ih,tint(px),i,origin) for k,(iw,ih,px,i,origin) in tiles.items()})
            assert (sw,sh,srects)==(w,h,rects)
            (dest/'shadow.png').write_bytes(sp)
            shadow=dict(shadow=dict(path='shadow.png',width=w,height=h,sha256=W['sha'](sp),offset=offset))
        faces={};audio={}
        if group=='motion':
            for role,field in [('small','url'),('big','big_url'),('bar','bar_url'),('win','win_url')]:
                name=fighter.find('face').get(field);buf=(assets.parent/name).read_bytes();im=Image.open(io.BytesIO(buf))
                path=Path(name).name.replace('_','-');(dest/path).write_bytes(buf)
                faces[role]=dict(path=path,width=im.width,height=im.height,sha256=W['sha'](buf),source=name)
        for sf,i in CUES[group].items():
            if group=='up-u':
                # The original StartSound records #80/#86 and their encoding are exactly the neutral U source.
                sf0={80:320,86:321}[i]
                base=out/'stock-chad-ground-u'
                src=json.loads((base/'manifest.json').read_bytes())['audio'][str(sf0)]
                assert src['id']==i and W['sha']((base/src['path']).read_bytes())==src['sha256']
                audio[sf]={**src,'path':'../stock-chad-ground-u/'+src['path']}
            else:
                audio[sf]=decode_sound(g,i,dest/f'sound-{i}.wav',32464 if group=='down-u' and sf==373 else None)
            if group=='j234' and sf==2251 or group=='down-j' and sf==270:audio[sf]['levels']=[20369,20665]
            if group=='down-u' and sf==373:audio[sf]['levels']=[15996,16306]
            if group=='up-j' and sf==4051:audio[sf]['envelope']=[[0,16532,15646],[33366,0,0]]
        voices={}
        if group=='reactions':
            for key,i in VOICES.items():voices[key]=decode_sound(g,i,dest/f'sound-{i}.wav')
        m=dict(schema='chad-'+group+'/v1',actor=541,source=SHA,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},
               children={s:children[s] for s in sorted(used)},cells=cells,faces=faces,audio=audio,voices=voices,
               atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)),**shadow)
        doc=(json.dumps(m,separators=(',',':'))+'\n').encode();(dest/'manifest.json').write_bytes(doc)
        print(group,W['sha'](doc),len(doc),len(png),flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ('assets','jar','out'):p.add_argument(arg,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
