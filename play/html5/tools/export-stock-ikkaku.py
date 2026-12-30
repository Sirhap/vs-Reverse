#!/usr/bin/env python3
"""Extract ordinary Ikkaku #437 from the supplied BVN3.3 ZIP's original members."""
import argparse, io, json, math, runpy, struct, subprocess, wave, zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image

TOOLS = Path(__file__).parent
W = runpy.run_path(str(TOOLS / 'export-stock-walk.py'))
T = runpy.run_path(str(TOOLS / 'export-stock-title-menu.py'))
J = T['_SPRITES']
SHA = '6ee8f0759f84e078ba7dec2f41b9765a18d4c3ce989b478f81c759a7a1fa3ad2'
OUTER = (65536, 0, 0, 65582, -13, -478)
GROUPS = {'dash':set(range(27,41)), 'motion':{1,*range(10,22),*range(50,75),*range(944,990)},
          'j1':set(range(153,168)), 'chain':{*range(171,190),*range(192,220)},'direction-j':{*range(235,268),*range(272,292),*range(302,362)},'direction-u':{*range(366,390),*range(408,438),*range(478,498)},'air':{*range(89,102),*range(107,148)},'throws':{*range(512,527),*range(537,558)},'ground-bisha':set(range(571,621)),'upper-bisha':set(range(631,695)),'super-bisha':set(range(727,822)),
          'reactions':{*range(835,850),*range(859,911),*range(921,933),*range(1009,1032),*range(1039,1060)}}
CUES = {'dash':{},'motion':{954:420,965:425},'j1':{155:48},'reactions':{874:401,1011:430},'chain':{175:48,194:103,198:108},'direction-j':{237:103,250:108,273:108,303:103,**{f:48 for f in range(305,339,3)}},'direction-u':{367:167,372:181,410:188,420:193,480:167,482:258},'air':{93:48,112:48,120:48,129:62},'throws':{},'ground-bisha':{598:289,599:290},'upper-bisha':{660:296,662:307},'super-bisha':{738:359,741:360,775:289,'775:1':365}}
VOICES = {'hurt':1}
NESTED={17:20,38:4,43:4,115:1}
def decode_sound(g,i,path,inpoint=0,envelope=None):
    tag=g(14,i);assert tag[2]>>4==2
    hz=(5512,11025,22050,44100)[(tag[2]>>2)&3]; channels=(tag[2]&1)+1
    count,seek=struct.unpack_from('<Ih',tag,3);mp3=tag[9:]
    pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=mp3,capture_output=True,check=True).stdout
    assert 0<=seek and (seek+count)*2*channels<=len(pcm)
    count0=count
    assert inpoint==0 or (i==48 and hz==44100 and inpoint==5286)
    seek+=inpoint;count-=inpoint
    raw=pcm[seek*2*channels:(seek+count)*2*channels]
    if envelope:
        assert channels==1;raw=b''.join(struct.pack('<hh',round(sample*envelope[0]/32768),round(sample*envelope[1]/32768)) for sample, in struct.iter_unpack('<h',raw));channels=2
    with wave.open(str(path),'wb') as file:
        file.setparams((channels,2,hz,0,'NONE','not compressed'));file.writeframes(raw)
    return dict(id=i,path=path.name,bytes=path.stat().st_size,hz=hz,channels=channels,count=count,sourceCount=count0,seek=seek-inpoint,inPoint44=inpoint,sha256=W['sha'](path.read_bytes()),**({'envelope':envelope} if envelope else {}))
def export(assets,jar,out):
    source=assets/'fighter/ikkaku.swf'; raw=source.read_bytes()
    assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    cfg=(assets/'config/fighter.xml').read_bytes()
    assert W['sha'](cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    fighter=ET.fromstring(cfg).find("./fighter[@id='ikkaku']")
    assert fighter.find('file').attrib==dict(url='assets/fighter/ikkaku.swf',startFrame='1')
    t=W['load_timeline'](raw); g=lambda k,i:W['definition'](t,k,i)
    assert W['frame_states'](t,2)[1][1]=={1:(437,OUTER,'mc')}
    assert W['frame_states'](W['tags'](g(39,5),4),1)[0][1]=={1:(4,W['IDENTITY'],None)}
    assert W['rect'](g(32,4),2)[0]==(0,1319,0,810)
    wanted=set.union(*GROUPS.values()); cues={};tags=[];f=1; filtered=set()
    for k,b in W['tags'](g(39,437),4):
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
                # may contain them.
                if f in wanted and f==372:
                    assert k==70 and dep==24 and b.hex()=='16021800b400c900003f4a0cf7eb48730104'
                elif f==597 and f in wanted:
                    assert k==70 and dep==24 and b[n:n+2]==b"\x01\x06" and b[n+82:]==b"\x05"
                    assert struct.unpack("<20f",b[n+2:n+82])==(1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,1,0)
                elif f==661 and f in wanted:
                    assert k==70 and dep==25 and b[n:]==bytes.fromhex('01010000000000000a0008')
                elif f==729 and f in wanted:
                    assert k==70 and dep in (23,26) and b.hex()=={23:"1602170066011b4f595300d80204",26:"1e021a0066011b4f595300690040100200d80204"}[dep]
                else:filtered.add(dep)
                if flag&64:flag&=~64
                k,b=26,bytes([flag])+b[2:n] if k==70 else bytes([flag])+b[1:n]
        elif k==28:filtered.discard(W['u16'](b))
        if k==15 and f in wanted:
            expected={93:bytes.fromhex('02a6140000'),112:bytes.fromhex('02a6140000'),120:bytes.fromhex('02a6140000'),372:bytes.fromhex('0ad07e000001000000007c3eb23f'),599:bytes.fromhex('0200990000'),155:bytes.fromhex('02a6140000'),175:bytes.fromhex('02a6140000'),**{k:bytes.fromhex('080100000000914fb950') for k in [198,250,273]},**{k:bytes.fromhex('02a6140000') for k in range(305,339,3)}}
            assert b[2:]==expected.get(f,b'\0')
            key=f if f not in cues else f"{f}:1"
            assert key not in cues
            cues[key]=W['u16'](b)
        tags.append((k,b))
        if k==1:
            assert f not in wanted or not filtered
            f+=1
    assert f==1069
    assert cues=={f:i for c in CUES.values() for f,i in c.items()}
    states=J['tracked_frames'](tags,wanted);symbols={};rows={};children={}; leaves=set();variants={};tinted_variants={}
    for f,(label,slots) in states.items():
        visual=[];markers={}
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            if name:
                assert name in ('AImain','bdmn','k1atm','k2atm','k3atm','kj2atm','kj22atm','kj1atm','kj12atm','zh1atm','zh2atm','zh31atm','zh3atm','tkatm','tz1atm','tzatm','sh1atm','sh12atm','sh2atm','sh22atm','bsatm','sbsatm','cbs1atm','cbsatm') and (name=='AImain' or sym==5)
                if name!='AImain':markers[name]=mat
                continue
            assert 0<=color[0][3]<=256
            offset=color[1]; blend=None
            if 631<=f<=694:
                # Root 17 uses its native first leaf #8 on both two-frame
                # appearances. The other authored upper sprites have exactly
                # one identity-transformed child.
                if sym in (17,293,299,302):
                    child_count={17:20,293:1,299:1,302:1}[sym]
                    child_symbol={17:8,293:292,299:298,302:301}[sym]
                    child=g(39,sym);assert W['u16'](child,2)==child_count
                    sub=J['tracked_frames'](W['tags'](child,4),{1,2,3} if sym==17 else {1})
                    for _,layer in sub.values():assert layer=={1:(child_symbol,W['IDENTITY'],None,J['COLOR_IDENTITY'])}
                    sym=child_symbol
                mul=color[0][:3]; blur=sym==301 and f in (661,662) and dep==25
                if mul!=(256,256,256) or offset!=(0,0,0,0) or blur:
                    key=(sym,mul,offset,blur);variant=next((v for v,k in tinted_variants.items() if k==key),200000+len(tinted_variants))
                    tinted_variants[variant]=key;sym=variant
                offset=(0,0,0,0)
            elif 727<=f<=821:
                if sym==358:
                    assert 729<=f<=770 and dep in (23,26) and color[0][3]=={23:256,26:128}[dep]
                    sub=J['tracked_frames'](W['tags'](g(39,358),4),set(range(1,11)))
                    assert W['u16'](g(39,358),2)==10
                    assert all(layer=={1:(337+2*cf,W['IDENTITY'],None,J['COLOR_IDENTITY'])} for cf,(_,layer) in sub.items())
                    sym=337+2*((f-729+1)%10+1);blend='screen'
                mul=color[0][:3]
                if mul!=(256,256,256) or offset!=(0,0,0,0):
                    assert sym==337 and offset[3]==0
                    key=(sym,mul,offset,False);variant=next((v for v,k in tinted_variants.items() if k==key),200000+len(tinted_variants))
                    tinted_variants[variant]=key;sym=variant
                offset=(0,0,0,0)
            else:assert color[0][:3]==(256,256,256)
            if sym==180:
                assert 372<=f<=383 and dep==24 and offset==(0,0,0,0)
                ff=f-372+2 # FighterMC renders child after the parent frame script.
                if ff>=13:continue
                sym=[173,175,177,179][(ff-1)//3];blend='screen'
            if sym==288:
                # Actor F597 places original child sprite #288 with an
                # identity color matrix and SWF blend mode 5 (Lighten).
                assert 597<=f<=608 and dep==24 and offset==(0,0,0,0)
                ff=f-597+2
                if ff>=13:continue
                sym=[277,279,281,283,285,287][(ff-1)//2];blend='lighten'
            if offset!=(0,0,0,0):
                assert offset==(0,255,255,0) and 487<=f<=492
                original=sym;sym+=100000;variants[sym]=original
            if color[0][3]==0:continue
            visual.append([sym,mat,color[0][3],blend] if blend else [sym,mat,color[0][3]])
            if sym not in children:
                if sym in NESTED:
                    s=g(39,sym);count=W['u16'](s,2); assert count==NESTED[sym]
                    anim=[]
                    for _, layer in J['tracked_frames'](W['tags'](s,4),set(range(1,count+1))).values():
                        assert set(layer)=={1};leaf,cm,n,c=layer[1];assert n is None and c==J['COLOR_IDENTITY']
                        anim.append([leaf,cm])
                else:anim=[[sym,W['IDENTITY']]]
                children[sym]=anim;leaves.update(variants.get(leaf,tinted_variants.get(leaf,(leaf,))[0]) for leaf,_ in anim)
        assert bool(visual)==(f not in (691,692)), f
        rows[f]=[visual,markers.get('bdmn'),next((v for k,v in markers.items() if k!='bdmn'),None)]
    assert sorted(f for f in wanted if rows[f][2] is not None)==[93,94,*range(113,127),131,132,133,155,156,176,177,200,201,202,250,251,252,273,274,275,*range(305,335),338,339,372,373,374,*range(420,426),*range(482,490),513,514,518,519,538,539,544,545,*range(599,607),*range(661,669),*range(775,794)]
    assert rows[155][2]==(84688,0,0,24195,97,-116)
    rasters={}
    with TemporaryDirectory() as tmp:
        tmp=Path(tmp); ids=','.join(map(str,sorted(leaves)))
        for fmt in ('svg','png'):
            proc=subprocess.run(['java','-Djava.awt.headless=true','-Xmx480m','-jar',str(jar),'-selectid',ids,'-zoom','1',
              '-format','shape:'+fmt,'-export','shape',str(tmp/fmt),str(source)],capture_output=True,check=True,timeout=180)
            assert b'Export finished.' in proc.stdout
        for leaf in leaves:
            shape=[b for k,b in t if k in (2,22,32,83) and W['u16'](b)==leaf];assert len(shape)==1
            l,r,top,bot=W['rect'](shape[0],2)[0]
            assert T['translated_origin'](next((tmp/'svg').rglob(f'{leaf}.svg')))==(-l/20,-top/20)
            im=Image.open(next((tmp/'png').rglob(f'{leaf}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bot-top)/20))
            rasters[leaf]=(*im.size,im.tobytes(),None,(l,top))
    for variant,original in variants.items():
        iw,ih,pixels,_,origin=rasters[original];px=bytearray(pixels)
        for i in range(0,len(px),4):
            if px[i+3]:px[i+1]=255;px[i+2]=255
        rasters[variant]=(iw,ih,bytes(px),None,origin)
    # The only original WI filter is a one-pass vertical 10px blur on
    # symbol 302's sole leaf 301. Render using pinned FFDec's own BLURFILTER,
    # padded by getDeltaY() and registered back to the original origin.
    for variant,(original,mul,offset,blur) in tinted_variants.items():
        iw,ih,pixels,_,origin=rasters[original];px=bytearray(pixels)
        if blur:
            assert original==301 and mul==(256,256,256) and offset==(0,0,0,0)
            with TemporaryDirectory() as temp:
                root=Path(temp);src=root/'src.png';dest=root/'blur.png'
                Image.frombytes('RGBA',(iw,ih),pixels).save(src)
                subprocess.run(['java','-Djava.awt.headless=true','-cp',str(jar.parent/'lib/*'),str(TOOLS/'export-ikkaku-blur.java'),str(src),str(dest)],check=True,capture_output=True,timeout=60)
                img=Image.open(dest).convert('RGBA');assert img.size==(iw,ih+20)
                iw,ih=img.size;px=bytearray(img.tobytes());origin=(origin[0],origin[1]-200)
        else:
            assert offset[3]==0
            for i in range(0,len(px),4):
                if px[i+3]:
                    for c in range(3):px[i+c]=min(255,max(0,(px[i+c]*mul[c])//256+offset[c]))
        rasters[variant]=(iw,ih,bytes(px),None,origin)
    for group,frames in GROUPS.items():
        dest=out/('stock-ikkaku-'+group);dest.mkdir(parents=True,exist_ok=True)
        used={s[0] for f in frames for s in rows[f][0]}
        used_leaves={l for s in used for l,_ in children[s]};tiles={l:rasters[l] for l in sorted(used_leaves)}
        png,w,h,rects=W['build_atlas'](tiles);(dest/'actor.png').write_bytes(png)
        cells={l:[*rects[l],xy[0]/20,xy[1]/20] for l,(_,_,_,_,xy) in tiles.items()}
        # Original ShadowEffectView ColorTransform for Ikkaku: (255,0,-255).
        # Use straight source RGBA, no Canvas premultiplication roundtrip.
        shadow={}
        if group=='dash':
            offset=(255,0,-255)
            def tint(raw):
                rgba=bytearray(raw)
                for i in range(0,len(rgba),4):
                    if rgba[i+3]:
                        rgba[i]=255;rgba[i+2]=0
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
        if group in ('ground-bisha','upper-bisha','super-bisha'):
            classes={}
            for k,b in t:
                if k!=76:continue
                pos=2
                for _ in range(W['u16'](b)):
                    symbol=W['u16'](b,pos);end=b.index(0,pos+2);name=b[pos+2:end].decode();pos=end+1
                    if name.startswith('bsface'):classes[name]=symbol
            assert classes=={'bsface1':3,'bsface2':2}
            symbol=2 if group=='super-bisha' else 3
            role='bisha2' if symbol==2 else 'bisha1'
            with TemporaryDirectory() as tmp:
                tmp=Path(tmp);T['ffdec'](jar,source,tmp,None,str(symbol),'image','png')
                cell=next(p for p in tmp.rglob('*.png') if p.stem==str(symbol) or p.stem.startswith(str(symbol)+'_'))
                data=cell.read_bytes();tag=g(36,symbol);assert tag[2]==5 and struct.unpack_from('<HH',tag,3)==(169,120)
                argb=zlib.decompress(tag[7:]);im=Image.open(io.BytesIO(data)).convert('RGBA');rgba=im.tobytes()
                assert im.size==(169,120) and rgba[3::4]==argb[0::4]
                for i in range(0,len(argb),4):
                    if argb[i]==255:assert rgba[i:i+3]==argb[i+1:i+4]
                path='bsface2.png' if symbol==2 else 'bsface1.png';(dest/path).write_bytes(data)
                faces[role]=dict(path=path,width=169,height=120,sha256=W['sha'](data),sourceSymbol=symbol)
        for sf,i in CUES[group].items():
            if sf==599:
                data=g(14,i);assert i==290 and ((data[2]>>2)&3)==2 and struct.unpack_from("<I",data,3)[0]==19584
                continue # Original InPoint44 39168 is exactly the full 22050Hz sample count.
            if sf==372:
                data=g(14,i);assert ((data[2]>>2)&3)==2 and struct.unpack_from('<I',data,3)[0]==16232
                continue # InPoint44 equals source count at 22050; no audible samples remain.
            audio[sf]=decode_sound(g,i,dest/f'sound-{i}.wav',5286 if sf in (93,112,120,155,175) or sf in range(305,339,3) else 0, (20369,20665) if sf in (198,250,273) else None)
        voices={}
        if group=='reactions':
            for key,i in VOICES.items():voices[key]=decode_sound(g,i,dest/f'sound-{i}.wav')
        m=dict(schema='ikkaku-'+group+'/v1',actor=437,source=SHA,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},
               children={s:children[s] for s in sorted(used)},cells=cells,faces=faces,audio=audio,voices=voices,
               atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)),**shadow,**({'silentCues':{'372':{'source':181,'info':'0ad07e000001000000007c3eb23f','sourceCount':16232,'hz':22050}}} if group=='direction-u' else {'silentCues':{'599':{'source':290,'info':'0200990000','sourceCount':19584,'hz':22050}}} if group=='ground-bisha' else {}))
        doc=(json.dumps(m,separators=(',',':'))+'\n').encode();(dest/'manifest.json').write_bytes(doc)
        print(group,W['sha'](doc),len(doc),len(png),flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ('assets','jar','out'):p.add_argument(arg,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
