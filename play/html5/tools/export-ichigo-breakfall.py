#!/usr/bin/env python3
"""Extract Ichigo base F2/#642 quick recovery (起身), independent of natural 击飞_起."""
import argparse,io,json,math,runpy,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
J=T['_SPRITES'];SHA=runpy.run_path(str(Path(__file__).with_name('export-stock-ko-actors.py')))['SOURCE']['ichigo'][0]
def export(src,jar,out):
    raw=src.read_bytes();assert W['sha'](raw)==SHA and W['sha'](jar.read_bytes())==T['FFDEC_SHA']
    root=W['load_timeline'](raw);get=lambda k,i:W['definition'](root,k,i)
    assert W['frame_states'](root,2)[1][1]=={1:(642,(65536,0,0,65536,20,-479),'mc')}
    tags=list(W['tags'](get(39,642),4));states=J['tracked_frames'](tags,set(range(841,852)))
    rows={};cells={};audio={};i=1;seen=[]
    for k,b in tags:
        if 841<=i<=851 and k==15:seen.append((i,b.hex()))
        if k==1:i+=1
    assert seen==[(841,'e501080100000000e433bd32'),(851,'ef010ab8240000010000000007535555')]
    for f,(_,s) in states.items():
        assert set(s)=={1,23};sid,m,name,col=s[23];assert m[:4]==(-65536,0,0,65536) and name is None and col==J['COLOR_IDENTITY']
        rows[f]=[sid,(20+m[4])/20,(-479+m[5])/20];cells[sid]=None
    out.mkdir(exist_ok=True,parents=True)
    with TemporaryDirectory() as tmp:
        d=Path(tmp);ids=','.join(map(str,sorted(cells)))
        for fmt in ['png','svg']:T['ffdec'](jar,src,d/fmt,None,ids,'shape',fmt)
        for i in cells:
            (l,r,t,b),_=W['rect'](get(2,i),2)
            assert T['translated_origin'](next((d/'svg').rglob(f'{i}.svg')))==(-l/20,-t/20)
            im=Image.open(next((d/'png').rglob(f'{i}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20));cells[i]=(*im.size,im.tobytes(),None,(l/20,t/20))
    png,w,h,rects=W['build_atlas'](cells);(out/'ichigo.png').write_bytes(png)
    for f,info in seen:
        b=bytes.fromhex(info);sid=W['u16'](b);d=get(14,sid)
        assert d[2]>>4==2 and not d[2]&1
        hz=[5512,11025,22050,44100][(d[2]>>2)&3];count,seek=struct.unpack_from('<Ih',d,3);assert seek==0
        mp3=d[9:];end=bytes.fromhex('ff030c00000026' if f==841 else '3f0e0e00000001');assert mp3.endswith(end)
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=mp3[:-len(end)],capture_output=True,check=True).stdout
        assert len(pcm)==count*2
        file=f'{sid}.wav'
        with wave.open(str(out/file),'wb') as wav:
            wav.setparams((1,2,hz,0,'NONE','not compressed'));wav.writeframes(pcm)
        audio[f]=dict(id=sid,file=file,count=count,hz=hz,level=struct.unpack_from('<HH',b,len(b)-4),outPoint44=None if f==841 else 9400,sha256=W['sha']((out/file).read_bytes()))
    m=dict(source=SHA,actor=642,rows=rows,cells={i:[*rects[i],*c[4],W['sha'](c[2][3::4])] for i,c in cells.items()},audio=audio,
           atlas=dict(width=w,height=h,sha256=W['sha'](png)))
    data=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data);print(W['sha'](data),audio)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for n in ['src','jar','out']:p.add_argument(n,type=Path)
    a=p.parse_args();export(a.src,a.jar,a.out)
