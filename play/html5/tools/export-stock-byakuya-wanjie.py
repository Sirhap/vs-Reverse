#!/usr/bin/env python3
"""Extract Bankai Byakuya F3 #1054 from the supplied BVN3.3 ZIP's original members."""
import argparse, io, json, math, runpy, struct, subprocess, wave
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image

TOOLS = Path(__file__).parent
W = runpy.run_path(str(TOOLS / 'export-stock-walk.py'))
T = runpy.run_path(str(TOOLS / 'export-stock-title-menu.py'))
J = T['_SPRITES']
SHA = 'ec4a15a10168a533094d4e9911af78d983d2c7f3c4a5f5c63f9b80932f80e043'
OUTER = (65536, 0, 0, 65536, -122, -533)
GROUPS = {'motion':{1,*range(10,18),*range(41,66),*range(1039,1116)}, 'dash':set(range(24,36)),
          'j1':set(range(154,179)), 'reactions':{*range(930,1039),*range(1116,1139),*range(1156,1183)}}
CUES = {'dash':{},'motion':{1039:1008},'j1':{156:724},'reactions':{1136:1053,1158:545}}
NESTED = {49:4,596:10,650:8,657:12,661:3,672:4,1052:118}
# Wrap each original leaf in the original authored filter list and color transform.
# FFDec applies SWF filter expansion/convolution before the result is cropped.
def signed_fields(vals):
    n=max(abs(i).bit_length()+1 for i in vals)
    return f'{n:05b}'+''.join(format(i % 2**n,f'0{n}b') for i in vals)
def packed(bits):
    bits+='0'*(-len(bits)%8);return int(bits,2).to_bytes(len(bits)//8,'big')
def projected_cells(jar,tmp,root,requests,rasters):
    tag=T['tag']; entries=sorted(requests.items()); seq=[]
    for ident,(leaf,col,fil) in entries:
        mat=packed('00'+signed_fields((2000,400)))
        alpha=packed('01'+'1010'+''.join(format(x,'010b') for x in (256,256,256,col)))
        seq.extend([tag(70,b'\x0e\x01'+struct.pack('<HH',1,leaf)+mat+alpha+fil),tag(1),tag(28,b'\x01\x00')])
    defs=b''.join(tag(k,b) for k,b in root if k in (2,6,8,20,21,22,32,35,36,83,90))
    data=packed(signed_fields((0,6400,0,3200)))+struct.pack('<HH',24*256,len(entries))+defs+b''.join(seq)+tag(0)
    projection=tmp/'filters.swf';projection.write_bytes(b'FWS\x09'+struct.pack('<I',8+len(data))+data)
    dest=tmp/'filtered'
    subprocess.run(['java','-Djava.awt.headless=true','-Xmx480m','-jar',str(jar),'-format','frame:png','-export','frame',str(dest),str(projection)],capture_output=True,check=True,timeout=180)
    for n,(ident,(leaf,col,fil)) in enumerate(entries,1):
        im=Image.open(dest/f'{n}.png').convert('RGBA');assert im.size==(320,160)
        bounds=im.getbbox()
        if col==0:
            assert bounds is None
            continue
        x,y,r,b=bounds;assert x>0 and y>0 and r<320 and b<160
        im=im.crop(bounds)
        if leaf==1048 and col==37:assert im.size==(207,55) and im.getchannel('A').getextrema()[1]==8
        rasters[ident]=(*im.size,im.tobytes(),None,((x-100)*20,(y-20)*20))
def decode_sound(g,i,path,clip=None):
    tag=g(14,i);assert tag[2]>>4==2
    hz=(5512,11025,22050,44100)[(tag[2]>>2)&3]; channels=(tag[2]&1)+1
    count,seek=struct.unpack_from('<Ih',tag,3);mp3=tag[9:]

    pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=mp3,capture_output=True,check=True).stdout
    assert 0<=seek and (seek+count)*2*channels<=len(pcm)
    count0=count
    if clip is not None:
        assert channels==1 and hz==22050 and clip%2==0
        count=clip//2;assert count<=count0
    with wave.open(str(path),'wb') as file:
        file.setparams((channels,2,hz,0,'NONE','not compressed'));file.writeframes(pcm[seek*2*channels:(seek+count)*2*channels])
    return dict(id=i,path=path.name,bytes=path.stat().st_size,hz=hz,channels=channels,count=count,sourceCount=count0,seek=seek,sha256=W['sha'](path.read_bytes()))
def export(assets,jar,out):
    source=assets/'fighter/byakuya.swf'; raw=source.read_bytes()
    assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    cfg=(assets/'config/fighter.xml').read_bytes()
    assert W['sha'](cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    fighter=ET.fromstring(cfg).find("./fighter[@id='byakuya_wanjie']")
    assert fighter.find('file').attrib==dict(url='assets/fighter/byakuya.swf',startFrame='2')
    assert fighter.find('bgm').attrib==dict(url='assets/bgm/bleach.mp3',rate='90')
    t=W['load_timeline'](raw); g=lambda k,i:W['definition'](t,k,i)
    sound_ids={W['u16'](b) for k,b in t if k==14}
    for k,b in t:
        if k==76:
            off=2
            for _ in range(W['u16'](b)):
                ident=W['u16'](b,off);off+=2;off=b.index(0,off)+1
                assert ident not in sound_ids
    assert W['frame_states'](t,3)[2][1]=={1:(1054,OUTER,'mc')}
    assert W['frame_states'](W['tags'](g(39,658),4),1)[0][1]=={1:(4,W['IDENTITY'],None)}
    assert W['rect'](g(32,4),2)[0]==(0,1319,0,810)
    wanted=set.union(*GROUPS.values()); cues={};tags=[];f=1; active={};filters={}
    for k,b in W['tags'](g(39,1054),4):
        if k in (26,70):
            flag=b[0];dep=W['u16'](b,1 if k==26 else 2);n=3 if k==26 else 4
            if flag&2:n+=2
            if flag&4:_,n=J['matrix'](b,n)
            if flag&8:_,n=J['color_transform'](b,n)
            if flag&16:n+=2
            if flag&32:n=b.index(0,n)+1
            if flag&2 and not flag&1:active.pop(dep,None)
            if k==70 or flag&64:
                if k==70:
                    assert f not in wanted or b[1]==1
                    active[dep]=b[n:]
                if flag&64:flag&=~64
                k,b=26,bytes([flag])+b[2:n] if k==70 else bytes([flag])+b[1:n]
        elif k==28:active.pop(W['u16'](b),None)
        if k==15 and f in wanted:
            expected={1136:bytes.fromhex('02d47b0000')}
            assert b[2:]==expected.get(f,b'\0')
            cues[f]=W['u16'](b)
        tags.append((k,b))
        if k==1:
            if f in wanted:filters[f]=dict(active)
            f+=1
    assert f==1187
    assert cues=={f:i for c in CUES.values() for f,i in c.items()}
    states=J['tracked_frames'](tags,wanted);symbols={};rows={};children={}; leaves=set();projections={}
    for f,(label,slots) in states.items():
        visual=[];markers={}
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            if name not in (None,'mc'):
                assert name in ('AImain','bdmn','k1atm') and (name=='AImain' or sym==658)
                if name!='AImain':markers[name]=mat
                continue
            assert color[0][:3]==(256,256,256) and color[1]==(0,0,0,0) and 0<=color[0][3]<=256

            if sym not in children:
                if sym in NESTED:
                    s=g(39,sym);count=W['u16'](s,2); assert count==NESTED[sym]
                    anim=[]
                    for f2, (_, layer) in J['tracked_frames'](W['tags'](s,4),set(range(1,count+1))).items():
                        assert set(layer)=={1};leaf,cm,n,c=layer[1];assert n is None and c==J['COLOR_IDENTITY']
                        if leaf==1051:
                            # Child #627 is placed at child #628 F3, local 6-frame loop.
                            assert sym==1052 and cm==(65536,0,0,65536,-100,0)
                            child=g(39,1051); assert W['u16'](child,2)==6
                            child_f=(f2-3)%6+1
                            sub=J['tracked_frames'](W['tags'](child,4),{child_f})[child_f][1]
                            assert set(sub)=={1}
                            leaf,submat,n,c=sub[1];assert submat==W['IDENTITY'] and n is None and c==J['COLOR_IDENTITY']
                        anim.append([leaf,cm])
                else:anim=[[sym,W['IDENTITY']]]
                children[sym]=anim;leaves.update(leaf for leaf,_ in anim)
            sk=sym;opacity=color[0][3]
            if dep in filters[f]:
                fil=filters[f][dep]
                assert len(fil)==11 and fil[:2]==b'\x01\x01' and fil[6:10]==bytes(4)
                if 10<=f<=17:
                    assert sym==661 and fil[2:]==bytes(8)+b'\x18' # 0x0 kernel; keep source rotation
                else:
                    assert sym==1052 and 1156<=f<=1165
                    sk=-f;cells=[]
                    for leaf,cm in children[sym]:
                        ident=100000+f*10000+leaf;projections[ident]=(leaf,opacity,fil);cells.append([ident,cm])
                    children[sk]=cells
                    if not opacity:continue
                    opacity=256  # original alpha is baked before the blur filter.
            if opacity:visual.append([sk,mat,opacity])
        rows[f]=[visual,markers.get('bdmn'),markers.get('k1atm')]
    assert sorted(f for f in wanted if rows[f][2] is not None)==list(range(158,163))
    assert rows[158][2]==(166815,0,0,90860,-801,-568) and rows[159][2]==(180726,0,0,90860,-201,-568)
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
        projected_cells(jar,tmp,t,projections,rasters)
    for group,frames in GROUPS.items():
        dest=out/('stock-byakuya-wanjie-'+group);dest.mkdir(parents=True,exist_ok=True)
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
            audio[sf]=decode_sound(g,i,dest/f'sound-{i}.wav',31700 if sf==1136 else None)
        voices={}
        m=dict(schema='byakuya-wanjie-'+group+'/v1',actor=1054,source=SHA,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},
               children={s:children[s] for s in sorted(used)},cells=cells,faces=faces,audio=audio,voices=voices,
               atlas=dict(path='actor.png',width=w,height=h,sha256=W['sha'](png)))
        doc=(json.dumps(m,separators=(',',':'))+'\n').encode();(dest/'manifest.json').write_bytes(doc)
        print(group,W['sha'](doc),len(doc),len(png),flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ('assets','jar','out'):p.add_argument(arg,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
