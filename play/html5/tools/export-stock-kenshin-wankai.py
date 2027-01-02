#!/usr/bin/env python3
"""Authorized #618 ordinary transformation and #1411 first-form transfer subset.
Static FFDec exports preserve the original clipDepth and nested source poses;
all collision-only sprites are made empty in the offline render copy only.
"""
import argparse,io,json,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')));J=T['_SPRITES'];W=J['_walk'];sha=W['sha'];tag=T['tag']
PIN='2dbcc860bc70c17b208eb560abbc0de9d83c2cff954e9110e592d1e87ef4a899';OUTER=(65536,0,0,65582,-10,-469)
OLD=set(range(1069,1091));NEW={1,*range(10,23),*range(42,68),*range(154,173),*range(1218,1285),*range(1314,1358)}
NESTED={626:8,629:2,643:6,644:6,1397:8}
SOUNDS={647:(44100,8064,0,'369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826',1),1404:(11025,7488,1633,'d2f1a593b133de35ec12fecb8e4a4df27c39e5074f6c3cf9ed028b69198a8e88',1),1405:(11025,11520,1661,'4f4fd618fdd1e465cea9dfa6efc90cd03c0cee15973614c012d4e45366b987dd',1),1382:(11025,5184,0,'ed64f4bf8b24da5e39e2ccc05c1295528b618ecd4734372193b104e87ee87ef8',2)}
def timeline(g,symbol,wanted):
    f=1;tags=[];clips={};cs={};cues={}
    for k,b in W['tags'](g(39,symbol),4):
        if k in (26,70):
            flags=b[0];depth=W['u16'](b,1 if k==26 else 2);q=3 if k==26 else 4
            if flags&2:q+=2;clips.pop(depth,None)
            if flags&4:_,q=J['matrix'](b,q)
            if flags&8:_,q=J['color_transform'](b,q)
            if flags&16:q+=2
            if flags&32:q=b.index(0,q)+1
            if flags&64:clips[depth]=W['u16'](b,q);assert clips[depth]>depth
            assert not flags&128
            if k==70 or flags&64:
                if f in wanted and k==70:raise AssertionError('unexpected extended selected placement')
                k,b=26,bytes([flags&~64])+b[2 if k==70 else 1:q]
        elif k==28:clips.pop(W['u16'](b),None)
        elif k==15 and f in wanted:
            assert b[2:]==b'\0';cues.setdefault(f,[]).append(W['u16'](b))
        tags.append((k,b))
        if k==1:
            if f in wanted:cs[f]=dict(clips)
            f+=1
    return J['tracked_frames'](tags,wanted),cs,cues

def export(assets,jar,out):
    raw=(assets/'fighter/kenshin.swf').read_bytes();assert sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i)
    assert W['frame_states'](root,3)==[(None,{}),(None,{1:(618,OUTER,'mc')}),(None,{1:(1411,OUTER,'mc')})]
    cfg=(assets/'config/fighter.xml').read_bytes();assert sha(cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
    target=ET.fromstring(cfg).find('./fighter[@id="kenshin_bdz"]');assert target.find('file').attrib==dict(url='assets/fighter/kenshin.swf',startFrame='2') and target.find('face').get('bar_url')=='assets/face/kenshin_bdz_m.png'
    old,oc,oa=timeline(g,618,OLD);new,nc,na=timeline(g,1411,NEW);assert not oa and na=={158:[647],1319:[1404,1405],1347:[1382]}
    assert old[1069][0]=='万解' and new[1314][0]=='开场' and new[154][0]=='砍1'
    rows={};marks={};todo={618:sorted(OLD),1411:[]};maskframes={}
    for sym,states,clips in [(618,old,oc),(1411,new,nc)]:
        for f,(_,slots) in states.items():
            m={};visible=[]
            for dep,(s,mat,name,color) in sorted(slots.items()):
                if name:
                    assert name in ('AImain','bdmn','k1atm') and s in (2,3,619,620);m[name]=mat;continue
                if color[0][3]==0:assert s==458;continue
                assert color==J['COLOR_IDENTITY'];visible.append((dep,s,mat))
            assert visible;key=f'{sym}/{f}';marks[key]=[m.get('bdmn'),m.get('k1atm')]
            if clips[f]:assert clips[f] in ({24:26},{23:25});maskframes[key]=clips[f]
            nested=[(s,mat) for _,s,mat in visible if s in NESTED]
            if nested:
                assert sym==1411 and len(nested)==len(visible)==1 and not clips[f];s,mat=nested[0];rows[key]=[s,mat]
            else:
                if sym==1411:todo[1411].append(f)
                rows[key]=[key,None]
    assert sorted(f for f in NEW if marks[f'1411/{f}'][1])==[156,157]
    assert marks['1411/156'][1]==marks['1411/157'][1]==(36179,0,0,31066,1,-277)
    assert not any(marks[f'618/{f}'][0] for f in OLD)
    assert all(marks[f'1411/{f}'][0]==(None if f>=1314 or 1246<=f<=1284 else (23976,0,0,67456,-146,-365) if f>=1218 else (26463,0,0,72356,-315,-416)) for f in NEW)
    for id,n in NESTED.items():assert W['u16'](g(39,id),2)==n;todo[id]=list(range(1,n+1))
    # Remove collision-only marker and AI sprites from the offline render copy.
    # All actual clipDepth tags and the original transforms remain unmodified.
    payload=zlib.decompress(raw[8:]);_,pos=W['rect'](payload);head=payload[:pos+4];visual=[]
    for k,b in root:
        if k in (82,76,77):continue
        if k==39 and W['u16'](b) in (2,3,619,620):b=struct.pack('<HH',W['u16'](b),1)+tag(1)+tag(0)
        visual.append(tag(k,b))
    data=head+b''.join(visual);project=b'CWS'+raw[3:4]+struct.pack('<I',len(data)+8)+zlib.compress(data)
    rasters={};mapping={};seen={}
    with TemporaryDirectory() as temp:
        d=Path(temp);swf=d/'project.swf';swf.write_bytes(project)
        for sym,fs in todo.items():
            selector=f'{sym}:'+','.join(map(str,fs));base=d/str(sym);base.mkdir()
            for typ in ('png','svg'):T['ffdec'](jar,swf,base/typ,selector,str(sym),'sprite',typ)
            pngs={int(x.stem):x for x in (base/'png').rglob('*.png')};svgs={int(x.stem):x for x in (base/'svg').rglob('*.svg')};assert set(pngs)==set(svgs)==set(fs),(sym,set(fs)-set(pngs))
            for f in fs:
                img=Image.open(pngs[f]).convert('RGBA');box=img.getbbox();assert box,(sym,f);ox,oy=T['translated_origin'](svgs[f]);crop=img.crop(box);pix=crop.tobytes();key=(crop.size,sha(pix));i=seen.get(key)
                if i is None:i=len(rasters)+1;seen[key]=i;rasters[i]=(*crop.size,pix,None,None)
                mapping[f'{sym}/{f}']=[i,box[0]-ox,box[1]-oy]
    png,w,h,rects=W['build_atlas'](rasters);out.mkdir(parents=True,exist_ok=False);(out/'actor.png').write_bytes(png)
    audio={}
    for id,(hz,count,seek,mp3pin,ch) in SOUNDS.items():
        d=g(14,id);assert struct.unpack_from('<Ih',d,3)==(count,seek) and sha(d[9:])==mp3pin
        assert (5512,11025,22050,44100)[(d[2]>>2)&3]==hz and (d[2]&1)==ch-1
        pcm=subprocess.run(['ffmpeg','-v','error','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
        pcm=pcm[seek*ch*2:(seek+count)*ch*2];assert len(pcm)==count*ch*2
        p=out/f'sound-{id}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((ch,2,hz,0,'NONE','not compressed'));a.writeframes(pcm)
        audio[id]=dict(path=p.name,count=count,seek=seek,hz=hz,channels=ch,sha256=sha(p.read_bytes()),source=mp3pin)
    face=(assets/'face/kenshin_bdz_m.png').read_bytes();assert sha(face)=='511bd98de484d3b5200a341edf85fa6ba423a96aab22d017e7da0a2b7fa77961';(out/'bar.png').write_bytes(face);im=Image.open(io.BytesIO(face))
    manifest=dict(schema='kenshin-wankai/v1',source=PIN,outer=OUTER,actors=[618,1411],rows=rows,markers=marks,maskFrames=maskframes,nested=NESTED,frames=mapping,cells=rects,atlas=dict(path='actor.png',sha256=sha(png),width=w,height=h),audio=audio,bar=dict(path='bar.png',sha256=sha(face),width=im.width,height=im.height))
    doc=(json.dumps(manifest,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(doc);print(sha(doc),sha(png),w,h,len(png),len(mapping),len(rects),len(maskframes),flush=True)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('assets','jar','out'):p.add_argument(k,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
