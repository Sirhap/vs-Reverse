#!/usr/bin/env python3
"""Export Minato's signed, clipped original root frames and five contact markers; never execute SWF."""
import argparse,io,json,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')));J=T['_SPRITES'];W=J['_walk'];sha=W['sha']
PIN='85883360a37cf30c503a4693ce8ffe2df86493c279f4daeac4375ed72d218a20'
def export(assets,jar,out):
    src=assets/'fighter/fz/minato.swf';raw=src.read_bytes()
    assert len(raw)==145268 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='minato']");assert ent.get('comic_type')=='1' and ent.find('file').get('url')=='assets/fighter/fz/minato.swf'
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        p=assets.parent/ent.find('face').get(key);b=p.read_bytes();im=Image.open(io.BytesIO(b));file=p.name.replace('_','-');(out/file).write_bytes(b)
        faces[role]=dict(path=file,width=im.width,height=im.height,sha256=sha(b))
    root=list(W['load_timeline'](raw));tag=T['tag'];g=lambda k,i:W['definition'](root,k,i)
    assert W['rect'](g(32,16),2)[0]==(0,1319,0,810) and W['frame_states'](W['tags'](g(39,17),4),1)[0][1]=={1:(16,W['IDENTITY'],None)}
    body=zlib.decompress(raw[8:]);stage,pos=W['rect'](body);assert stage==(0,20,0,20)
    # Pad the authored 1x1 stage around the same fighter registration. Keep all original
    # transforms, actual clipDepth, nested timelines and colour transforms. Remove
    # bytecode, sound and collision-only art before FFDec's static renderer sees them.
    bits='01110'+''.join(format(n&16383,'014b') for n in [-8000,8000,-7000,5000]);bits+='0'*(-len(bits)%8)
    header=int(bits,2).to_bytes(len(bits)//8,'big')+body[pos:pos+4]
    visual=[];markerTags=[];clipCount=0;f=1;cues={}
    for k,b in root:
        if k==1:f+=1
        if k==15:assert b[2:]==b'\0';cues[f]=W['u16'](b)
        if k not in (9,14,15,82,76,77):
            data=struct.pack('<HH',17,1)+tag(1)+tag(0) if k==39 and W['u16'](b)==17 else b
            visual.append(tag(k,data))
        # Collision parser has no clipDepth field; only the two verified visual
        # mask depths carry this trailing word. Never erase it in the render copy.
        if k==26 and b[0]&64:
            assert b[0] in (70,78) and (W['u16'](b,1),W['u16'](b,len(b)-2)) in [(1,3),(4,6)]
            b=bytes([b[0]&~64])+b[1:-2];clipCount+=1
        markerTags.append((k,b))
    assert f==182 and clipCount>30 and cues=={2:4,35:18,64:26,75:31,93:26,104:31,128:26,141:50}
    ss=J['tracked_frames'](markerTags,set(range(1,182)));assert ss[62][0]=='attack2' and ss[128][0]=='atm'
    marks={}
    for f,(_,slots) in ss.items():
        for sym,m,name,c in slots.values():
            if name:
                assert sym==17 and c==J['COLOR_IDENTITY'] and m[1:3]==(0,0)
                marks[f]=[name,m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
    assert [(key,[f for f,(id,*_) in marks.items() if id==key]) for key in ['atm1','atm2','atm3','atm4','atm5']]==[(key,list(range(i,j+1))) for key,i,j in [('atm1',158,163),('atm2',35,36),('atm3',104,105),('atm4',75,77),('atm5',139,157)]]
    payload=header+b''.join(visual);rasters={};rows={};seen={}
    with TemporaryDirectory() as tmp:
        d=Path(tmp);project=d/'visual.swf';project.write_bytes(b'CWS'+raw[3:4]+struct.pack('<I',len(payload)+8)+zlib.compress(payload))
        subprocess.run(['java','-Xmx350m','-jar',str(jar),'-select','1-170','-zoom','1','-format','frame:png','-export','frame',str(d/'render'),str(project)],capture_output=True,check=True)
        frames={int(p.stem):p for p in (d/'render').rglob('*.png')};assert len(frames)==170
        for f in range(1,171):
            im=Image.open(frames[f]).convert('RGBA');assert im.size==(800,600);box=im.getbbox()
            if not box:rows[f]=None;continue
            x,y,x2,y2=box;assert 0<x<x2<800 and 0<y<y2<600
            cell=im.crop(box);px=cell.tobytes();key=(cell.size,sha(px))
            if key not in seen:seen[key]=f;rasters[f]=(*cell.size,px,None,None)
            rows[f]=[seen[key],x-400,y-350]
    assert rows[1] is None and rows[2] and rows[35] and rows[141]
    png,w,h,rects=W['build_atlas'](rasters);(out/'actor.png').write_bytes(png)
    audio={}
    for i,expect in [(4,9939),(18,8064),(26,7933),(31,4130),(50,16511)]:
        b=g(14,i);count,seek=struct.unpack_from('<Ih',b,3);assert b[2]==38 and count==expect and seek>=0
        payload=b[9:]
        if i==18:
            # Exactly fourteen complete MPEG2.5 mono frames (14×576 samples);
            # the trailing seven bytes are not a valid MPEG header or frame.
            assert len(payload)==1463 and seek==0 and count==14*576 and payload[-7:]==bytes.fromhex('ff030c00000026')
            payload=payload[:-7]
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=payload,capture_output=True,check=True).stdout
        assert (count+seek)*2<=len(pcm)
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((1,2,11025,0,'NONE','not compressed'));a.writeframes(pcm[2*seek:2*(seek+count)])
        audio[i]=dict(path=p.name,count=count,seek=seek,hz=11025,sha256=sha(p.read_bytes()))
    doc=(json.dumps(dict(schema='minato-assist/v1',source=PIN,sourceAssistXml=sha(xml),sourceFrames=181,faces=faces,atlas=dict(path='actor.png',sha256=sha(png),width=w,height=h),cells=rects,rows=rows,markers=marks,cues=cues,audio=audio,clipCount=clipCount),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),len(rasters),w,h,audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
