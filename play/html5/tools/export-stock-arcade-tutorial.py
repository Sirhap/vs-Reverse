#!/usr/bin/env python3
"""Export signed original #228/#450 assets, separating the ten device-font fields."""
import argparse, base64, hashlib, io, json, runpy, struct, subprocess, tempfile, zlib
from pathlib import Path
from xml.etree import ElementTree as ET
from PIL import Image
HERE=Path(__file__).parent
ROOT=runpy.run_path(str(HERE/'export-round-opening-audio.py'))
SWF=runpy.run_path(str(HERE/'export-stock-first-j.py'))
TITLE=runpy.run_path(str(HERE/'export-stock-title-menu.py'))
TUTORIAL_SHA='e3c81c3c01a7d7bfecdc9c2c974a91aed0d0667c6d318ff69467fd3e24bc6bbe'
FFDEC_SHA='3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3'
def sha(b):return hashlib.sha256(b).hexdigest()
def compact(v):return (json.dumps(v,ensure_ascii=False,separators=(',',':'))+'\n').encode()
def project(raw):
    assert sha(raw)==TUTORIAL_SHA and raw[:3]==b'CWS'
    body=zlib.decompress(raw[8:]);_,start=SWF['rect'](body);start+=4;out=[];removed=0
    for k,p in SWF['tags'](body,start):
        if k==39 and SWF['u16'](p)==450:
            q=[]
            for t,v in SWF['tags'](p,4):
                depth=SWF['u16'](v,1) if t==26 else SWF['u16'](v) if t==28 else None
                if depth is not None and 30<=depth<=39:removed+=1;continue
                q.append(TITLE['tag'](t,v))
            p=p[:4]+b''.join(q)
        out.append(TITLE['tag'](k,p))
    assert removed==20
    content=body[:start]+b''.join(out)
    return raw[:4]+struct.pack('<I',len(content)+8)+zlib.compress(content)
def source_layout(xml):
    r=ET.parse(xml).getroot();root=next(x for x in r.iter() if x.get('spriteId')=='450');assert root.get('frameCount')=='1223'
    fields={x.get('characterID'):x for x in r.iter() if x.get('type')=='DefineEditTextTag'};slots=[];skip=None;labels={};f=1
    for t in root.find('subTags'):
        if t.get('type')=='ShowFrameTag':f+=1
        if t.get('type')=='FrameLabelTag':labels[t.get('name')]=f
        name=t.get('name','')
        if name.startswith('txt_'):
            assert f==1 and t.get('characterId') in fields
            m=t.find('matrix');field=fields[t.get('characterId')];b=field.find('bounds')
            assert field.get('fontId')=='22' and field.get('useOutlines')=='false' and field.get('fontHeight')=='280'
            key={'bisha':'superKill','special':'beckons'}.get(name[4:],name[4:]);slots.append(dict(key=key,initial=field.get('initialText'),
                x=int(m.get('translateX'))/20,y=int(m.get('translateY'))/20,scale=float(m.get('scaleX')),height=14,
                bounds=[int(b.get(k))/20 for k in ('Xmin','Ymin','Xmax','Ymax')]))
        if name=='skip_btn':
            assert f==1 and t.get('characterId')=='36';m=t.find('matrix')
            hit=next(x for x in r.iter() if x.get('shapeId')=='35').find('shapeBounds')
            x,y=int(m.get('translateX')),int(m.get('translateY'));l,top,rr,bottom=(int(hit.get(k)) for k in ('Xmin','Ymin','Xmax','Ymax'))
            skip=[(x+l)/20,(y+top)/20,(rr-l)/20,(bottom-top)/20]
    assert len(slots)==10 and labels['skip']==1199 and labels['destory']==1211 and skip==[711.95,12.0,77.0,37.0]
    return slots,skip
def main():
    ap=argparse.ArgumentParser();ap.add_argument('main',type=Path);ap.add_argument('jar',type=Path);ap.add_argument('output',type=Path);ap.add_argument('--scratch',type=Path);a=ap.parse_args()
    raw=a.main.read_bytes();assert sha(raw)==ROOT['MAIN_SHA'] and sha(a.jar.read_bytes())==FFDEC_SHA and raw[:3]==b'FWS'
    body=raw[8:];bins=[p[6:] for k,p in ROOT['tags'](body,ROOT['root_tag_start'](body)) if k==87 and ROOT['u16'](p)==228]
    assert len(bins)==1 and sha(bins[0])==TUTORIAL_SHA
    a.output.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=a.scratch) as temp:
        td=Path(temp);source=td/'source.swf';source.write_bytes(bins[0]);projected=td/'project.swf';projected.write_bytes(project(bins[0]))
        def ff(*args):subprocess.run(['java','-Xmx768m','-jar',str(a.jar),*args],stdout=subprocess.DEVNULL,check=True)
        ff('-swf2xml',str(source),str(td/'source.xml'));slots,skip=source_layout(td/'source.xml')
        ff('-selectid','450','-select','450:2','-zoom','1','-format','sprite:svg','-export','sprite',str(td/'svg'),str(projected))
        origin=TITLE['translated_origin'](next((td/'svg').rglob('*.svg')));assert origin==(1.2,3.8),origin
        ff('-selectid','450','-select','450:2-1211','-zoom','1','-format','sprite:png','-export','sprite',str(td/'frames'),str(projected))
        frameDir=next((td/'frames').iterdir());images=[];frames=[];chunks=[];pending=[];seen={}
        def flush():
            if not pending:return
            i=len(chunks);name=f'frames-{i:03}.json';data=compact({'images':pending});(a.output/name).write_bytes(data)
            chunks.append(dict(name=name,bytes=len(data),sha256=sha(data),count=len(pending)));pending.clear()
        for f in range(2,1212):
            with Image.open(frameDir/f'{f}.png') as source_img:
                assert source_img.size==(1273,610),source_img.size
                image=source_img.convert('RGBA').crop((1,3,802,604));raw_hash=sha(image.tobytes())
                if raw_hash not in seen:
                    b=io.BytesIO();image.save(b,'WEBP',lossless=True,exact=True,method=2);encoded=b.getvalue()
                    assert Image.open(io.BytesIO(encoded)).convert('RGBA').tobytes()==image.tobytes()
                    seen[raw_hash]=len(images);images.append(dict(chunk=len(chunks),offset=len(pending),sha256=sha(encoded),rgbaSha256=raw_hash))
                    pending.append(base64.b64encode(encoded).decode('ascii'))
                    if len(pending)==16:flush()
                frames.append(seen[raw_hash])
            if f%100==0:print(f,len(images),flush=True)
        flush();assert len(frames)==1210 and len(images)==1092 and len(chunks)==69
        manifest=dict(schema='bvn33-arcade-tutorial/v1',sourceBinary=TUTORIAL_SHA,sourceSymbol=450,sourceFrames=1223,playStart=2,skipFrame=1199,completeFrame=1211,fps=30,inputDelayMs=1000,
                      width=801,height=601,drawX=-.2,drawY=-.8,keys=slots,skipHitRect=skip,images=images,frames=frames,chunks=chunks)
        data=compact(manifest);print('manifest',sha(data),'uniqueFrames',len(images),'chunks',len(chunks));assert sha(data)=='31043de684f5739af3a375be98e9c38f86773679ed514c23555d7e213d194a34'
        (a.output/'manifest.json').write_bytes(data)
if __name__=='__main__':main()
