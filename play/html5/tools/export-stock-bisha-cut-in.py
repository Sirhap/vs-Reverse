#!/usr/bin/env python3
"""Extract the actual effect.swf #926 display list, native RGB strips and edge."""
import argparse, io, json, runpy, struct, tempfile
from pathlib import Path
from PIL import Image
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES']; need=T['check']; sha=T['sha']
SOURCE='4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc'
SPRITE='622be435e3a63da48fb8ba40735d3168e4dae1e0c19c8aa07e23aeeeb1cd4bba'
def export(effect,jar,out):
    need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'fresh directory outside checkout required')
    raw=effect.read_bytes();need(sha(raw)==SOURCE and sha(jar.read_bytes())==T['FFDEC_SHA'],'wrong input')
    tags=J['load_timeline'](raw);definition=lambda typ,i:J['definition'](tags,typ,i)
    sprite=definition(39,926);need(sha(sprite)==SPRITE and J['u16'](sprite,2)==71,'wrong source clip')
    need(any(k==76 and b'\x9e\x03bisha_face_mc\0' in p for k,p in tags),'wrong linkage')
    records=list(J['tags'](sprite,4));states=J['tracked_frames'](records,set(range(1,72)))
    rows=[]
    for f in range(1,71):
        _,layers=states[f];need(sorted(layers)==[1,3,5,7],'unexpected depths')
        trace=[]
        for depth,id,name in ((1,922,None),(3,923,'facemc1'),(5,923,'facemc2'),(7,925,None)):
            symbol,m,label,(mul,add)=layers[depth]
            need((symbol,label)==(id,name) and m[:3]==((-65536 if depth==5 else 65536),0,0) and mul[:3]==(256,)*3 and add[3]==0,'unexpected slot geometry/color')
            trace.append([m[3],m[4],m[5],mul[3],*add[:3]])
        bg,left,right,edge=trace
        need(bg[0]==edge[0] and left[0]==right[0] and len({q[3] for q in trace})==1 and left[4:]==right[4:] and bg[4:]==edge[4:]==[0,0,0],'unexpected tween')
        rows.append([bg[0],*bg[1:3],*edge[1:3],left[0],*left[1:3],*right[1:3],bg[3],*left[4:]])
    need(states[71]==('destory',{}),'missing terminal frame')
    child=J['tracked_frames'](J['tags'](definition(39,922),4),set(range(1,6)))
    need([child[f][1][1] for f in range(1,6)]==[(i,J['IDENTITY'],None,J['COLOR_IDENTITY']) for i in range(913,922,2)],'changed child cadence')
    need(J['tracked_frames'](J['tags'](definition(39,923),4),{1})[1]==(None,{}),'face slot no longer empty')
    ids=[912,914,916,918,920,924];atlas=Image.new('RGBA',(800,92*5+209))
    with tempfile.TemporaryDirectory() as tmp:
        temp=Path(tmp);T['ffdec'](jar,effect,temp,None,','.join(map(str,ids)),'image','png')
        for pos,i in enumerate(ids):
            shape=definition(2,i+1);box,off=J['rect'](shape,2)
            need(shape[off:off+4]==b'\x02\x43\xff\xff','unknown fill mode')
            second=shape.index(b'\x43'+struct.pack('<H',i),off+4)
            transform,unused=J['matrix'](shape,second+3)
            edge=i==924;q=(20 if edge else 40)*65536
            need(box==((0,16000,-241,3939) if edge else (0,16000,0,3680)) and transform==(q,0,0,q,0,-241 if edge else 0),'unsupported shape registration')
            path=next(p for p in temp.rglob('*.png') if p.stem==str(i) or p.stem.startswith(str(i)+'_'))
            with Image.open(path) as im:
                need(im.size==((800,209) if edge else (400,92)),'wrong bitmap')
                atlas.paste(im.convert('RGBA'),(0,pos*92))
    buf=io.BytesIO();atlas.save(buf,'PNG',optimize=True);png=buf.getvalue()
    out.mkdir(parents=True);(out/'strip.png').write_bytes(png)
    m=dict(schema='bvn33-bisha-face/v1',source=SOURCE,symbol=926,root=SPRITE,first=2,stop=71,ids=ids,rows=rows,atlas=dict(width=800,height=669,sha256=sha(png)))
    text=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(text);print(sha(text),m['atlas'])
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('effect','jar','out'):p.add_argument(k,type=Path)
    a=p.parse_args();export(a.effect,a.jar,a.out)
