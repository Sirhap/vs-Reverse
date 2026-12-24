#!/usr/bin/env python3
"""Export Madara ordinary F917–934 layered guard from user-owned original SWF."""
import argparse,json,math,runpy,struct,subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from PIL import Image
import numpy as np
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
T=runpy.run_path(str(Path(__file__).with_name('export-stock-title-menu.py')))
J=T['_SPRITES'];sha=W['sha']
PIN='7f0d543386657aa5a36939b13f06b7e80fc213998994a5d74f641fc1b14dad4d'
OUTER=(52429,0,0,51922,-13,-344)
M=(27927,0,0,115900,-295,-1033)
FX=bytes.fromhex('01063460b9bee489d83f5cc7a8be0000000000000000afe4a63e9adecb3eb53c8d3e0000000000000000927c4a3f90097a3f228644bf00000000000000000000000000000000000000000000803f0000000004')
V=struct.unpack('<20f',FX[2:-1])
def source_rows(tags):
    slots={};rows={};f=1
    for k,b in tags:
        if k in (26,70):
            flag=b[0];dep=W['u16'](b,1 if k==26 else 2);n=3 if k==26 else 4
            sym,mat,name,color,clip,fx=slots[dep] if flag&1 else (None,W['IDENTITY'],None,J['COLOR_IDENTITY'],None,None)
            if flag&2:sym=W['u16'](b,n);n+=2
            if flag&4:mat,n=J['matrix'](b,n)
            if flag&8:color,n=J['color_transform'](b,n)
            if flag&16:n+=2
            if flag&32:end=b.index(0,n);name=b[n:end].decode();n=end+1
            if flag&64:clip=W['u16'](b,n);n+=2
            if k==70:fx=(b[1],b[n:])
            else:assert n==len(b)
            slots[dep]=(sym,mat,name,color,clip,fx)
        elif k==28:del slots[W['u16'](b)]
        elif k==1:
            if 917<=f<=934:
                assert set(slots)=={1,25,27,29,31}
                assert slots[1][0:3:2]==(8,'AImain') and slots[31][0:3]==(7,M,'bdmn')
                expected=(760,(85198,-1,0,75230,-8855,-6250)) if 919<=f<=922 else (757,(84432,1,0,74892,-615,-1470))
                assert slots[25]==(17,(65536,0,0,65536,-435,-547),None,J['COLOR_IDENTITY'],None,None)
                assert slots[27]==(*expected,None,J['COLOR_IDENTITY'],None,(2,b'\x04'))
                assert slots[29]==(156,(25600,0,0,17750,-6895,-4450),None,J['COLOR_IDENTITY'],None,(3,FX))
                rows[f]=[[sym,mat,'screen' if dep in (27,29) else 'source-over'] for dep,(sym,mat,*_) in sorted(slots.items()) if dep in (25,27,29)]
            f+=1
    assert f==1349 and len(rows)==18
    return rows
def export(assets,jar,dest):
    src=assets/'fighter/madara.swf';raw=src.read_bytes();assert sha(raw)==PIN and sha(jar.read_bytes())==T['FFDEC_SHA']
    root=W['load_timeline'](raw);g=lambda k,i:W['definition'](root,k,i)
    assert W['frame_states'](root,2)[1][1]=={1:(906,OUTER,'mc')}
    rows=source_rows(W['tags'](g(39,906),4));children={}
    for sym,expected in {17:[10,10,12,12,14,14,16,16],757:[756]*3,760:[759]*65,156:[147,147,149,149,151,151,153,153,155,155]}.items():
        s=g(39,sym);assert W['u16'](s,2)==len(expected);cells=[]
        for _,layers in J['tracked_frames'](W['tags'](s,4),set(range(1,len(expected)+1))).values():
            assert set(layers)=={1};leaf,m,name,color=layers[1]
            assert m==W['IDENTITY'] and name is None and color==J['COLOR_IDENTITY'];cells.append(leaf)
        assert cells==expected;children[sym]=cells
    def run(out,fmt,kind,ids,frames=None):
        cmd=['java','-Djava.awt.headless=true','-Xmx480m','-jar',str(jar),'-selectid',ids]
        if frames:cmd+=['-select',frames]
        proc=subprocess.run(cmd+['-zoom','1','-format',kind+':'+fmt,'-export',kind,str(out),str(src)],capture_output=True,check=True,timeout=180)
        assert b'Export finished.' in proc.stdout
    leaves=sorted(set(x for c in children.values() for x in c));rasters={}
    with TemporaryDirectory() as tmp:
        tmp=Path(tmp);ids=','.join(map(str,leaves))
        run(tmp/'svg','svg','shape',ids);run(tmp/'png','png','shape',ids)
        run(tmp/'reference','svg','sprite','906','906:917,919,923,934')
        # Independent source SVG records the same two screen blends and exact
        # sRGB 4x5 filter matrix. Do not approximate with a single blue overlay.
        ns='{http://www.w3.org/2000/svg}'
        for f in (917,919,923,934):
            ref=ET.parse(next((tmp/'reference').rglob(f'{f}.svg'))).getroot()
            filters=list(ref.iter(ns+'feColorMatrix'));assert len(filters)==1
            actual=list(map(float,filters[0].get('values').split()));assert len(actual)==20 and max(abs(a-b) for a,b in zip(actual,V))<1e-6
            uses=[u for u in ref.iter(ns+'use') if u.get('style')=='mix-blend-mode: screen']
            assert [int(u.get('{https://www.free-decompiler.com/flash}characterId')) for u in uses]==[760 if f==919 else 757,156]
        for leaf in leaves:
            l,r,t,b=W['rect'](g(2,leaf),2)[0]
            assert T['translated_origin'](next((tmp/'svg').rglob(f'{leaf}.svg')))==(-l/20,-t/20)
            im=Image.open(next((tmp/'png').rglob(f'{leaf}.png'))).convert('RGBA')
            assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
            px=np.asarray(im,dtype=np.float64)
            if leaf in children[156]:
                # Flash ColorMatrixFilter operates on straight source RGBA.
                matrix=np.asarray(V,dtype=np.float64).reshape(4,5)
                rgba=np.rint(np.clip(px@matrix[:,:4].T+matrix[:,4],0,255)).astype(np.uint8)
                assert np.array_equal(rgba[:,:,3],px[:,:,3])
                px=rgba
            rasters[leaf]=(*im.size,px.astype(np.uint8).tobytes(),None,(l,t))
    png,w,h,rects=W['build_atlas'](rasters);dest.mkdir(parents=True,exist_ok=True);(dest/'actor.png').write_bytes(png)
    cells={k:[*rects[k],v[4][0]/20,v[4][1]/20] for k,v in rasters.items()}
    m=dict(schema='madara-guard/v1',source=PIN,actor=906,outer=OUTER,body=M,rows=rows,children=children,cells=cells,filter=V,
       atlas=dict(path='actor.png',width=w,height=h,sha256=sha(png)))
    doc=(json.dumps(m,separators=(',',':'))+'\n').encode();(dest/'manifest.json').write_bytes(doc);print(sha(doc),w,h,len(png))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ('assets','jar','dest'):p.add_argument(arg,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.dest)
