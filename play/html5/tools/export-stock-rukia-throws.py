#!/usr/bin/env python3
"""Independently reconstruct both #499 floor throws from authored visible tag deltas."""
import argparse,io,json,runpy,struct,tempfile,zlib
from pathlib import Path
from PIL import Image
R=runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')))
A,W,T=R['AIR'],R['W'],R['TITLE'];J=A['J'];need,sha,tag=W['require'],W['sha'],T['tag']
source='2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a'
frames=list(range(480,495))+list(range(510,535))
def export(main,jar,out,blue=False):
    need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'new private destination required')
    raw=A['BASE']['get_source'](main);need(sha(raw)==source and sha(jar.read_bytes())==T['FFDEC_SHA'],'unrecognized inputs')
    root=W['load_timeline'](raw);need(W['frame_states'](root,2)[1][1]=={1:(499,A['BASE']['OUTER'],'mc')},'incorrect form')
    rec=list(W['tags'](W['definition'](root,39,499),4));s=J['tracked_frames'](rec,set(frames));traces=[];markers={};sounds={};direct=[];visible=set();f=1
    for k,d in rec:
        if k==15 and f in (211,522):sounds.setdefault(f,[]).append(d.hex())
        if f in frames:
            if k==1:
                label,layers=s[f];need(label=={480:'摔1',510:'摔2'}.get(f),'incorrect throw label');show=[]
                for z,(sym,mat,name,color) in sorted(layers.items()):
                    if z==1:need(sym==6 and name=='AImain','AI');continue
                    if z==28:need((sym,name,mat)==(5,'bdmn',(21528,0,0,72356,-216,-416)),'body');continue
                    if z==24:
                        need(sym==5 and name in ['sh1atm','sh12atm','sh2atm','sh22atm'],'bad hit marker')
                        markers[str(f)]=[name,mat];continue
                    need(name is None and (z==23 and color==J['COLOR_IDENTITY'] and mat in [(65536,0,0,65536,-403,-505),(65536,0,0,65536,-351,-1224)]
                        or z==26 and mat==(53895,352,-169,25896,-1190,-427) and color==((256,256,36,210),(255,-41,-31,0))),'unknown visible placement')
                    show.append((z,sym,mat[4]))
                need(show and show[0][0]==23,'no actor');traces.append(tuple(show));direct.append(tag(1))
            elif k in (26,28):
                z=W['u16'](d,1 if k==26 else 0)
                if z in (23,26):
                    if k==26 and d[0]&2 and z not in visible:d=bytes([d[0]&~1])+d[1:];visible.add(z)
                    if k==28:visible.discard(z)
                    direct.append(tag(k,d))
            elif k in (15,89):need(k==15 and f==522,'unknown sound')
        if k==1:f+=1
    need(sounds[211]==sounds[522]==['8e0000','8f00080100000000914fb950'],'StartSound not reusable')
    need(list(map(int,markers))==[481,482,487,488,511,512,522,523,524,525],'wrong hit windows')
    def placement(z,sym,tx):
        if z==23:return R['place'](z,sym,bytes.fromhex('1536c0e0' if tx==-403 else '19d43670'))
        return b'\x0e'+struct.pack('<HH',z,sym)+bytes.fromhex('c5a50e6528a960d5d96b5caae90040024348fff5fe1000')
    uniq=list(dict.fromkeys(traces))
    bank=[(39,A['sprite'](64001+i,[placement(*x) for x in ls])) for i,ls in enumerate(uniq)]
    bank.extend([(39,R['film'](65200,[64001+i for i in range(len(uniq))])),(39,struct.pack('<HH',65201,len(frames))+b''.join(direct)+tag(0))])
    if blue:
        # KyoUtils.drawDisplay applies the parent ColorTransform while drawing;
        # post-tinting the flattened atlas would be wrong on overlapping layers.
        bits='10'+format(9,'04b')+''.join(format(i,'09b') for i in [0,100,255,0]);bits+='0'*(-len(bits)%8)
        cx=int(bits,2).to_bytes(len(bits)//8,'big')
        def tinted_film(id,ids):
            ops=[]
            for i,child in enumerate(ids):
                if i:ops.append(tag(28,struct.pack('<H',1)))
                ops.extend([tag(26,b'\x0a'+struct.pack('<HH',1,child)+cx),tag(1)])
            return struct.pack('<HH',id,len(ids))+b''.join(ops)+tag(0)
        # Use independently preserved raw placement bytes for the control bank,
        # including the original slash matrix and child color adjustment.
        timeline=b''.join(direct)+tag(0);live={};sources=[]
        for k,d in W['tags'](timeline,0):
            if k==26:
                z=W['u16'](d,1)
                if d[0]==3:live[z]=live[z][:3]+d[3:5]+live[z][5:]
                else:live[z]=bytes([d[0]&~1])+d[1:]
            if k==28:live.pop(W['u16'](d))
            if k==1:sources.append([live[z] for z in sorted(live)])
        bank=bank[:-2]+[(39,A['sprite'](63001+i,v)) for i,v in enumerate(sources)]
        bank+=[(39,tinted_film(65200,[64001+i for i in range(len(uniq))])),(39,tinted_film(65201,[63001+i for i in range(len(frames))]))]
    body=zlib.decompress(raw[8:]);start=W['rect'](body)[1]+4
    data=body[:start]+b''.join(tag(k,d) for k,d in W['tags'](body,start) if k)+b''.join(tag(k,d) for k,d in bank)+tag(0)
    with tempfile.TemporaryDirectory() as tmp:
        td=Path(tmp);swf=td/'throws.swf';swf.write_bytes(raw[:4]+struct.pack('<I',len(data)+8)+zlib.compress(data))
        sample=R['raster'](jar,swf,td/'sample',65200,len(uniq));actual=R['raster'](jar,swf,td/'actual',65201,len(frames))
        for f,(o,im),key in zip(frames,actual,traces):
            ref,pixels=sample[uniq.index(key)];need(ref==o and pixels.size==im.size and pixels.tobytes()==im.tobytes(),f'F{f} direct raster mismatch')
    pos=[];x=y=h=w=0
    for (ox,oy),im in sample:
        l,t,r,b=im.getbbox();crop=im.crop((l,t,r,b))
        if x+crop.width+2>512:x=0;y+=h;h=0
        pos.append((x+1,y+1,l-.55-ox,t-23.7-oy,crop));x+=crop.width+2;h=max(h,crop.height+2);w=max(w,x)
    page=Image.new('RGBA',(w,y+h));cells=[]
    for x,y,dx,dy,im in pos:
        page.paste(im,(x,y));cells.append(dict(sx=x,sy=y,sw=im.width,sh=im.height,x=round(dx,8),y=round(dy,8)))
    buf=io.BytesIO();page.save(buf,'PNG',compress_level=9);png=buf.getvalue()
    m=dict(schema='bvn33-stock-rukia-throw-shadow/v1' if blue else 'bvn33-stock-rukia-throws/v1',source=source,form=2,actor=499,spans=[[480,494],[510,534]],
       frames=[uniq.index(key) for key in traces],cells=cells,markers=markers,startSounds=sounds[522],art=dict(file='rukia.png',width=w,height=page.height,sha256=sha(png)))
    manifest=(json.dumps(m,ensure_ascii=False,separators=(',',':'))+'\n').encode()
    out.mkdir();(out/'manifest.json').write_bytes(manifest);(out/'rukia.png').write_bytes(png)
    print(sha(manifest),len(uniq),len(png),m['art'])
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for k in ['main','jar','out']:p.add_argument(k,type=Path)
    p.add_argument("--shadow",action="store_true")
    a=p.parse_args();export(a.main,a.jar,a.out,a.shadow)
