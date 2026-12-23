#!/usr/bin/env python3
"""Compare all 97 original Gigai 超必杀 cels to an independent FFDec reconstruction."""
import argparse,io,json,runpy,struct,tempfile,zlib
from pathlib import Path
from PIL import Image
R=runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')))
A,W,T=R['AIR'],R['W'],R['TITLE'];J=A['J'];tag,need,sha=T['tag'],W['require'],W['sha']
FIRST,LAST=726,822
SOURCE='2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a'
def export(main,jar,out):
    need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'fresh private directory required')
    raw=A['BASE']['get_source'](main);need(sha(raw)==SOURCE and sha(jar.read_bytes())==T['FFDEC_SHA'],'wrong inputs')
    root=W['load_timeline'](raw);need(W['frame_states'](root,2)[1][1]=={1:(499,A['BASE']['OUTER'],'mc')},'wrong form')
    need(any(k==76 and b'\x03\x00bsface2\0' in d for k,d in root),'wrong face');
    face=W['definition'](root,36,3);need(face[2]==5 and struct.unpack_from('<HH',face,3)==(169,120),'wrong portrait')
    sprite=W['definition'](root,39,499);rec=list(W['tags'](sprite,4));states=J['tracked_frames'](rec,set(range(FIRST,LAST+1)))
    traces=[];direct=[];visible=set();events=[];markers=[];f=1
    for k,d in rec:
        if FIRST<=f<=LAST:
            if k==1:
                lb,ls=states[f];need(lb==('超必杀' if f==FIRST else None),'wrong frame');layers=[]
                for z,(sym,mat,name,color) in sorted(ls.items()):
                    if z==1:continue
                    if sym==5:
                        markers.append([f,name,mat]);continue
                    need(name is None and ((z==23 and mat==(65536,0,0,65536,-2713,-1607) and color==J['COLOR_IDENTITY']) or (z in (24,25,27) and mat==(118848,0,0,65536,-3824,-7520))),'unexpected layer')
                    layers.append((z,sym))
                need(layers and layers[0][0]==23,'no actor');traces.append(tuple(layers));direct.append(tag(1))
            elif k in (26,28):
                z=W['u16'](d,1 if k==26 else 0)
                if k==28 or d[0]&2 and W['u16'](d,3)==5:
                    if z in visible:direct.append(tag(28,struct.pack('<H',z)));visible.remove(z)
                elif k==26 and z!=1:
                    if d[0]&2 and z not in visible:
                        d=bytes([d[0]&~1])+d[1:];visible.add(z)
                    if z in visible:direct.append(tag(26,d))
            elif k in (15,89):events.append([f,k,d.hex()])
        if k==1:f+=1
    need(events==[[726,15,'4a01022ded0100'],[785,15,'4a0103c1040200eb4a0300']],'changed source cue')
    assert [r[0] for r in markers if r[1]=='cbs1atm']==list(range(769,791))
    assert [r[0] for r in markers if r[1]=='cbsatm']==list(range(791,797))
    uniq=list(dict.fromkeys(traces));body=zlib.decompress(raw[8:]);start=W['rect'](body)[1]+4
    def construct(z,s):
        if z==23:return R['place'](z,s,bytes.fromhex('1b567cdc80'))
        return bytes([14])+struct.pack('<HH',z,s)+bytes.fromhex('c9d04040000ec4422a00a414147ffe80')
    bank=[(39,A['sprite'](64001+i,[construct(z,sym) for z,sym in ls])) for i,ls in enumerate(uniq)]
    bank.extend([(39,R['film'](65200,[64001+i for i in range(len(uniq))])),(39,struct.pack('<HH',65201,LAST-FIRST+1)+b''.join(direct)+tag(0))])
    data=body[:start]+b''.join(tag(k,d) for k,d in W['tags'](body,start) if k)+b''.join(tag(k,d) for k,d in bank)+tag(0)
    with tempfile.TemporaryDirectory() as tmp:
        td=Path(tmp);swf=td/'projection.swf';swf.write_bytes(raw[:4]+struct.pack('<I',len(data)+8)+zlib.compress(data))
        T['ffdec'](jar,swf,td/'face',None,'3','image','png');portrait=next((td/'face').rglob('*.png')).read_bytes()
        sample=R['raster'](jar,swf,td/'sample',65200,len(uniq));actual=R['raster'](jar,swf,td/'actual',65201,97)
        for f,((origin,im),key) in enumerate(zip(actual,traces),FIRST):
            ref,pixels=sample[uniq.index(key)];need(ref==origin and pixels.size==im.size and pixels.tobytes()==im.tobytes(),f'F{f} direct raster mismatch')
    pos=[];x=y=h=w=0
    for (ox,oy),im in sample:
        left,top,right,bottom=im.getbbox();crop=im.crop((left,top,right,bottom))
        if x+crop.width+2>1024:x=0;y+=h;h=0
        pos.append((x+1,y+1,left,top,ox,oy,crop));x+=crop.width+2;h=max(h,crop.height+2);w=max(w,x)
    page=Image.new('RGBA',(w,y+h));cells=[]
    for (x,y,l,t,ox,oy,im),ls in zip(pos,uniq):
        page.paste(im,(x,y));cells.append(dict(layers=ls,sx=x,sy=y,sw=im.width,sh=im.height,x=round(l-.55-ox,8),y=round(t-23.7-oy,8)))
    buf=io.BytesIO();page.save(buf,'PNG',compress_level=9);png=buf.getvalue()
    m=dict(schema='bvn33-stock-rukia-super-bisha/v1',source=SOURCE,actor=499,outerFrame=2,label='超必杀',first=726,last=822,idleCallback=823,
        art=dict(file='rukia.png',width=page.width,height=page.height,sha256=sha(png)),face=dict(file='face.png',symbol=3,width=169,height=120,sha256=sha(portrait)),
        cells=cells,frames=[uniq.index(k) for k in traces],events=events)
    out.mkdir();(out/'rukia.png').write_bytes(png);(out/'face.png').write_bytes(portrait)
    b=(json.dumps(m,ensure_ascii=False,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(b);print(sha(b),len(cells),m['art'],m['face'])
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for key in ('main','jar','out'):p.add_argument(key,type=Path)
    a=p.parse_args();export(a.main,a.jar,a.out)
