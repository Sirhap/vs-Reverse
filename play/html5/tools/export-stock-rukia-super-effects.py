#!/usr/bin/env python3
"""Project common super flash, ice hit/guard and following ice in their native cache registration."""
import argparse,io,json,math,runpy,struct,tempfile,subprocess,wave,xml.etree.ElementTree as ET
from pathlib import Path
from PIL import Image
K=runpy.run_path(str(Path(__file__).with_name('export-stock-kon-effects.py')))
fx,J=K['fx'],K['selection']['_swf'];need,sha=fx['require'] if 'require' in fx else K['require'],fx['sha']
S={841:('XG_cbs',17,'bb7fa7347c2f031b198b3448d296d5b5d53b16b319d8bfe2c41d26c762e259fc'),765:('XG_ice',11,'315cf60e0d61cb7febc2a1d25848b1004f58eb97f2263f1f337e5567b0e21b03'),754:('XG_ice_fy',11,'dc2cb2b4065428664cf65dd0f805d2737138ac92c06a7b88e23d65aa17dd932f'),678:('XG_mffy',11,'292c9d5f565f9a69b33694e750fc7688b4b53fd8f99aa69bb31fa905949864ef'),48:('xg_ice_ing',26,'acc3b4be2e2d3a7abc750d1496cdc103aaa8aa25716bd842b105537aedd85f73')}
def ice_audio(source,out):
    raw,_,items=fx['unpack_source'](source);need(sha(raw)==fx['EFFECT_SHA'],'not original effect.swf')
    d,*_=fx['definition'](items,14,13)
    need(d[2]==42 and struct.unpack_from('<Ih',d,3)==(32128,1671) and sha(d[9:])=='d1213ea90e6281b2ae3355ef80880891e27c5957a531ba321bcc996734b76cd3','wrong #13')
    pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-c:a','pcm_s16le','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
    need(len(pcm)==33984*2,'#13 decode length');buf=io.BytesIO()
    with wave.open(buf,'wb') as w:w.setparams((1,2,22050,0,'NONE','not compressed'));w.writeframes(pcm[1671*2:(1671+32128)*2])
    data=buf.getvalue();need(sha(data)=='90f684631f171b6107c4d52a64433a0f8833866c04ef3c04471c6608173b5433','wrong #13 PCM')
    (out/'ice.wav').write_bytes(data)
def export(source,jar,out,*,specs=S,schema='bvn33-rukia-super-effects/v1',write_audio=ice_audio):
    need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'new private directory required')
    raw,body,items=fx['unpack_source'](source);need(sha(raw)==fx['EFFECT_SHA'] and sha(jar.read_bytes())==K['FFDEC'],'input mismatch')
    classes=K['selection']['symbol_class']([(k,d) for k,d,*_ in items]);recipes={};ids={};labels={}
    for i,(sym,(name,count,digest)) in enumerate(specs.items()):
        sprite,*_=fx['definition'](items,39,sym);need(classes[name]==sym and sha(sprite)==digest and fx['u16'](sprite,2)==count,'wrong effect')
        p=None;m=c=b'';frames=[];ls={}
        for k,d,*_ in fx['tags'](sprite,4):
            if k==26:
                flags=d[0];need(fx['u16'](d,1)==1 and not(flags&0xf0),'unsupported depth or placement');j=3
                if flags&2:p=fx['u16'](d,j);j+=2
                if flags&4:_,end=J['matrix'](d,j);m=d[j:end];j=end
                if flags&8:_,end=J['color_transform'](d,j);c=d[j:end];j=end
                need(p and j==len(d),'unexpected placement fields')
            elif k==28:need(d==b'\1\0','wrong removed depth');p=None;m=c=b''
            elif k==43:ls[len(frames)+1]=d.split(b'\0')[0].decode()
            elif k==1:frames.append(bytes([6+(8 if c else 0)])+struct.pack('<HH',1,p)+(m or b'\0')+c if p else None)
            else:need(k in (0,45),'unexpected sound or action')
        need(len(frames)==count and ls==({5:'loop',6:'finish'} if sym==48 else {}),'wrong effect timeline')
        cached=frames[:-1];uniq=list(dict.fromkeys(q for q in cached if q));recipes[sym]=(cached,uniq);ids[sym]=5300+i*50;labels[sym]=ls
    K['projection'].__globals__['SPECS']={s:{'classProjection':n} for s,n in ids.items()}
    data,selection=K['projection'](raw,body,items,recipes);parts=[];effects={}
    with tempfile.TemporaryDirectory() as tmp:
        td=Path(tmp);sw=td/'source.swf';sw.write_bytes(data)
        for ext in ('svg','png'):K['render'](jar,sw,td/ext,selection,ext,'java')
        for sy,(cached,unique) in recipes.items():
            index={}
            for i,place in enumerate(unique):
                x,y,w,h=fx['affine_bounds'](items,[place]);where=Path('DefineSprite_'+str(ids[sy]+i))/'1'
                # FFDec/Flash transform shape corners on the twip grid before computing
                # the bitmap bounds. Quantize BOTH edges, not just a rounded size.
                x0,y0=int(x*20)/20,int(y*20)/20;w0,h0=int((x+w)*20)/20-x0,int((y+h)*20)/20-y0
                x,y,w,h=x0,y0,w0,h0
                svg=ET.parse(td/'svg'/where.with_suffix('.svg')).getroot();nw,nh=float(svg.get('width')[:-2]),float(svg.get('height')[:-2])
                need(abs(w-nw)<.06 and abs(h-nh)<.06 and list(svg)[0].get('transform')==f'matrix(1.0, 0.0, 0.0, 1.0, {-x}, {-y})',f'F{sy} cell{i} bounds {(x,y,w,h)}, svg {nw,nh,list(svg)[0].get("transform")}')
                with Image.open(td/'png'/where.with_suffix('.png')) as orig:im=orig.convert('RGBA')
                need(im.size==(math.ceil(nw),math.ceil(nh)),'source raster extent');im=im.crop((0,0,int(w),int(h)))
                index[place]=len(parts);parts.append((x,y,im))
            effects[sy]=dict(frames=[index.get(q) for q in cached],labels=labels[sy])
    pos=[];x=y=w=h=0
    for ox,oy,im in parts:
        if x+im.width+2>1000:x=0;y+=h;h=0
        pos.append((x+1,y+1));x+=im.width+2;h=max(h,im.height+2);w=max(w,x)
    sheet=Image.new('RGBA',(w,y+h));cells=[]
    for (sx,sy),(ox,oy,im) in zip(pos,parts):sheet.paste(im,(sx,sy));cells.append(dict(sx=sx,sy=sy,sw=im.width,sh=im.height,x=ox,y=oy))
    b=io.BytesIO();sheet.save(b,'PNG',compress_level=9);png=b.getvalue();out.mkdir();audio=write_audio(source,out);(out/'effects.png').write_bytes(png)
    meta=dict(schema=schema,source=fx['EFFECT_SHA'],effects=effects,cells=cells,art=dict(width=w,height=sheet.height,sha256=sha(png)))
    if audio:meta['sounds']=audio
    data=(json.dumps(meta,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data);print(sha(data),meta['art'],len(cells))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('source','jar','out'):p.add_argument(k,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.out)
