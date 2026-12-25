#!/usr/bin/env python3
"""Export original Jiraiya assist. Exact FFDec frames preserve nested rotation, alpha and source motion BlurFilters."""
import argparse,io,json,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='97ccd80ab1161cc05afaaac50be523d35ac07799ac8d8df3e267942c438241c6'
def tag(k,b):
    return struct.pack('<H',(k<<6)|len(b))+b if len(b)<63 else struct.pack('<HI',(k<<6)|63,len(b))+b
def export(assets,jar,out):
    src=assets/'fighter/fz/jiraiya.swf';raw=src.read_bytes()
    assert len(raw)==43593 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='jiraiya']")
    assert ent.get('comic_type')=='1' and ent.find('file').attrib=={'url':'assets/fighter/fz/jiraiya.swf'}
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA');file=p.name.replace('_','-');(out/file).write_bytes(b)
        faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i)
    f=1;cues={};tracks=[];render=[];markDepth=set();filters={};hidden=[]
    for k,b in root:
        original=(k,b)
        if k in (15,89):
            i=W['u16'](b);assert k==15 and b[2:]==b'\0';cues[f]=i
        if k==70:
            flag=b[0];n=4+(2 if flag&2 else 0)
            assert b[1]==1
            if flag&4:_,n=W['matrix'](b,n)
            if flag&8:_,n=J['color_transform'](b,n)
            if flag&16:n+=2
            filters.setdefault(f,[]).append(b[n:].hex())
            k,b=26,bytes([flag])+b[2:n]
        tracks.append((k,b))
        if k==26 and b[0]&32:
            depth=W['u16'](b,1);assert b[-5:] in (b'atm1\0',b'atm2\0');markDepth.add(depth);hidden.append((f,depth));continue
        if k==28 and W['u16'](b) in markDepth:
            markDepth.remove(W['u16'](b));continue
        render.append(original)
        if k==1:f+=1
    assert f==87 and cues=={41:21} and not markDepth and hidden==[(45,4),(67,3)]
    assert filters=={32:['010100000f000000000018','010100000f000000000008'],37:['01010000000000000f0018','01010000000000000f0008'],39:['00']}
    states=J['tracked_frames'](tracks,set(range(1,87)))
    assert states[1]==(None,{}) and states[34]==states[35]==states[36]==(None,{})
    assert W['rect'](g(32,30),2)[0]==(0,1319,0,810)
    assert W['frame_states'](W['tags'](g(39,31),4),1)[0][1]=={1:(30,W['IDENTITY'],None)}
    hit={}
    for f in range(1,86):
        for _,(sym,m,name,c) in states[f][1].items():
            if name:
                assert sym==31 and name in ('atm1','atm2') and m[1:3]==(0,0)
                hit[f]=[name,m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
    assert list(hit)==list(range(45,64))+[67,68,69]
    # Original SWF stage RECT is 1x1 px: enlarge only export viewport.
    # Keep every original source display tag, including PlaceObject3 BlurFilter,
    # except the action-only ATM markers. Do not mutate or play external media.
    data=zlib.decompress(raw[8:]);r,n=W['rect'](data);assert r==(0,20,0,20)
    bounds=(-6000,6000,-6000,2000);nb=15
    bits=f'{nb:05b}'+''.join(f'{x&((1<<nb)-1):0{nb}b}' for x in bounds);bits+='0'*(-len(bits)%8)
    d=int(bits,2).to_bytes(len(bits)//8,'big')+data[n:n+4]+b''.join(tag(k,b) for k,b in render)
    rasters={};poses={};dedup={}
    with TemporaryDirectory() as temp:
        d0=Path(temp);swf=d0/'source-viewport.swf';swf.write_bytes(b'FWS'+raw[3:4]+struct.pack('<I',len(d)+8)+d)
        subprocess.run(['java','-jar',str(jar),'-ignorebackground','-select','1-85','-format','frame:png','-export','frame',str(d0/'frames'),str(swf)],capture_output=True,check=True)
        for f in range(1,86):
            im=Image.open(d0/'frames'/f'{f}.png').convert('RGBA');assert im.size==(600,400)
            bb=im.getchannel('A').getbbox()
            if not bb:
                poses[f]=None;continue
            l,t,r,b=bb;assert 0<l<r<600 and 0<t<b<400
            cell=im.crop(bb);px=cell.tobytes();xy=(20*(l-300),20*(t-300));digest=(xy,cell.size,sha(px))
            i=dedup.setdefault(digest,f);poses[f]=i
            if i==f:rasters[f]=(*cell.size,px,None,xy)
    assert [f for f,p in poses.items() if p is None]==[1,34,35,36]
    assert all(poses[f] for f in [12,19,32,33,37,38,39,40,45,63,67,69,85])
    png,w,h,rects=W['build_atlas'](rasters);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,sha(px),sha(px[3::4])] for i,(_,_,px,_,xy) in rasters.items()}
    snd=g(14,21);assert snd[2]==38;hz=11025;count,seek=struct.unpack_from('<Ih',snd,3)
    pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=snd[9:],capture_output=True,check=True).stdout
    assert count==7933 and seek==1661 and (count+seek)*2<=len(pcm)
    p=out/'sound-21.wav'
    with wave.open(str(p),'wb') as a:a.setparams((1,2,hz,0,'NONE','not compressed'));a.writeframes(pcm[seek*2:(seek+count)*2])
    doc=(json.dumps(dict(schema='jiraiya-assist/v1',source=PIN,sourceMember='assets/fighter/fz/jiraiya.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,poses=poses,hit=hit,sourceFrames=86,remove=85,
      filters=filters,sourceProof={f'{k}:{W["u16"](b)}':sha(b) for k,b in root if k in (2,32,39,36,14)},cues=cues,audio={21:dict(path=p.name,count=count,hz=hz,seek=seek,sha256=sha(p.read_bytes()))},atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),len(hit))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
