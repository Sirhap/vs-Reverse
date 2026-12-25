#!/usr/bin/env python3
"""Original Madara assist: detached stationary ash attacker and alpha-authored cues and real source PCM."""
import argparse,io,json,math,re,runpy,struct,subprocess,wave,zlib
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha'];PIN='29140ae7c43ddd30196dcbfb4e50ecd1aff3a9717780bacaf03740ef3ac487b7'
def export(assets,jar,out):
    src=assets/'fighter/fz/madara.swf';raw=src.read_bytes()
    assert len(raw)==27708 and sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    xml=(assets/'config/assist.xml').read_bytes();assert sha(xml)=='1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51'
    ent=ET.fromstring(xml).find("./fighter[@id='madara']")
    assert ent.get('comic_type')=='1' and ent.find('file').attrib=={'url':'assets/fighter/fz/madara.swf'}
    assert not out.exists();out.mkdir(parents=True);faces={}
    for role,key in [('small','url'),('big','big_url')]:
        name=ent.find('face').get(key);p=assets.parent/name;b=p.read_bytes();im=Image.open(io.BytesIO(b)).convert('RGBA');file=p.name.replace('_','-');(out/file).write_bytes(b)
        faces[role]=dict(path=file,source=name,width=im.width,height=im.height,sha256=sha(b),alpha=sha(im.tobytes()[3::4]))
    root=list(W['load_timeline'](raw));g=lambda k,i:W['definition'](root,k,i);shapes={W['u16'](b):k for k,b in root if k in (2,22)}
    f=1;cues={}
    for k,b in root:
        if k==1:f+=1
        if k in (15,89):
            i=W['u16'](b);assert k==15 and b[2:]==b'\0';cues.setdefault(f,[]).append(i)
    assert f==80 and cues=={20:[12]}
    states=J['tracked_frames'](root,set(range(1,80)));assert states[1]==(None,{})
    assert W['rect'](g(32,22),2)[0]==(0,1319,0,810)
    assert W['frame_states'](W['tags'](g(39,23),4),1)[0][1]=={1:(22,W['IDENTITY'],None)}
    nested=g(39,9);assert W['u16'](nested,2)==12;nestedFrames=[]
    for _,slots in J['tracked_frames'](W['tags'](nested,4),set(range(1,13))).values():
        sym,m,name,c=slots[1];assert m==W['IDENTITY'] and not name and c==J['COLOR_IDENTITY'];nestedFrames.append(sym)
    assert nestedFrames==[2]*3+[4]*3+[6]*3+[8]*3
    rows={};leaves=set(nestedFrames);spawnFrames=[];colors={}
    def colored(sym,c):
        leaves.add(sym);assert c[0][3]==256 and c[1][3]==0 and len(set(c[0][:3]))==1 and len(set(c[1][:3]))==1
        cell=sym if c==J['COLOR_IDENTITY'] else sym+1000*(1+[0,51,102,154,205].index(c[0][0]))
        colors[cell]=(sym,c);return cell
    for f in range(1,79):
        paint=[]
        for depth,(sym,m,name,c) in sorted(states[f][1].items()):
            if name:
                assert sym==45 and name=='smc' and m==(65536,0,0,65536,2199,-1720)
                spawnFrames.append(f)
            else:
                if sym==9:sym=nestedFrames[(f-4)%12]
                paint.append([colored(sym,c),m])
        rows[f]=paint
    assert spawnFrames==list(range(36,39))
    child=g(39,45);assert W['u16'](child,2)==52
    tags=list(W['tags'](child,4));assert [b for k,b in tags if k==43]==[b'miss\0']
    f=1;childCues={}
    for k,b in tags:
        if k==1:f+=1
        if k==15:assert b[2:]==b'\0';childCues[f]=W['u16'](b)
    assert childCues=={5:19,15:28}
    poses={};hits={}
    states=J['tracked_frames'](tags,set(range(1,53)))
    for f,(_,slots) in states.items():
        paint=[]
        for depth,(sym,m,name,c) in sorted(slots.items()):
            if name:
                assert sym==23 and name in ('atm1','atm2','atm3') and m[1:3]==(0,0)
                hits[f]=[name,m[4]/20,m[5]/20,1319*m[0]/65536/20,810*m[3]/65536/20]
            else:paint.append([colored(sym,c),m])
        poses[f]=paint
    assert list(hits)==[7,8,9]+list(range(15,27))+[27,28,29,30] and leaves==set(shapes)
    attacker=dict(symbol=45,sourceFrames=52,remove=51,successRemove=35,spawnFrame=36,placed=[2199/20,-86],targetOffsetX=-20,applyG=False,branchFrame=12,missBranch=39,
                  hits=hits,poses=poses,cues=childCues)
    rasters={};proof={}
    with TemporaryDirectory() as tmp:
        d=Path(tmp);ids=','.join(map(str,sorted(leaves)))
        for fmt in ['png','svg']:T['ffdec'](jar,src,d/fmt,None,ids,'shape',fmt)
        for i in sorted(leaves):
            shape=g(shapes[i],i);l,r,t,bottom=W['rect'](shape,2)[0]
            svg=next((d/'svg').rglob(f'{i}.svg'))
            assert T['translated_origin'](svg)==(-l/20,-t/20)
            im=Image.open(next((d/'png').rglob(f'{i}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((bottom-t)/20))
            # Composite slash shapes are real DefineShape2 layered bitmaps,
            # verify every FFDec fill bitmap reference against this SWF.
            bitmapIds=sorted(set(int(v) for v in re.findall(r'ffdec:fill-bitmapId="(\d+)"',svg.read_text()) if int(v)!=65535));assert bitmapIds
            proof[i]=dict(shapeType=shapes[i],shapeSha256=sha(shape),bitmaps={b:sha(g(36,b)) for b in bitmapIds},rasterSha256=sha(im.tobytes()),alphaSha256=sha(im.tobytes()[3::4]))
            px=im.tobytes()
            rasters[i]=(*im.size,px,None,(l,t))
    original=dict(rasters);rasters={}
    for cell,(sym,c) in colors.items():
        w0,h0,px,_,xy=original[sym];rgba=bytearray(px)
        if c!=J['COLOR_IDENTITY']:
            for off in range(0,len(rgba),4):
                if rgba[off+3]:
                    for ch in range(3):rgba[off+ch]=max(0,min(255,rgba[off+ch]*c[0][ch]//256+c[1][ch]))
        rasters[cell]=(w0,h0,bytes(rgba),None,xy)
    png,w,h,rects=W['build_atlas'](rasters);(out/'actor.png').write_bytes(png)
    cells={i:[*rects[i],xy[0]/20,xy[1]/20,sha(px),sha(px[3::4])] for i,(_,_,px,_,xy) in rasters.items()}
    audio={}
    for i,expect in [(12,12096),(19,4130),(28,15752)]:
        d=g(14,i);assert d[2]==38;hz=11025;count,seek=struct.unpack_from('<Ih',d,3);assert count==expect and seek==1661
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
        assert (count+seek)*2<=len(pcm)
        p=out/f'sound-{i}.wav'
        with wave.open(str(p),'wb') as a:a.setparams((1,2,hz,0,'NONE','not compressed'));a.writeframes(pcm[seek*2:(seek+count)*2])
        audio[i]=dict(path=p.name,count=count,hz=hz,seek=seek,sha256=sha(p.read_bytes()))
    doc=(json.dumps(dict(schema='madara-assist/v1',source=PIN,sourceMember='assets/fighter/fz/madara.swf',sourceAssistXml=sha(xml),faces=faces,cells=cells,rows=rows,attacker=attacker,sourceProof=proof,
      sourceFrames=79,remove=78,cues=cues,audio=audio,atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png))),separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(cells),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for s in ('assets','jar','out'):p.add_argument(s,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
