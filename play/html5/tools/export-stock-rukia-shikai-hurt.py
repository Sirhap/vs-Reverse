#!/usr/bin/env python3
"""Real #952 F950–962 standing hurt segment. No #499 actor picture is valid here."""
import argparse,json,runpy,struct,tempfile,zlib
from pathlib import Path
R=runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')))
A,W,T=R['AIR'],R['W'],R['TITLE'];J,B=A['J'],A['BASE']
need,sha,tag=W['require'],W['sha'],T['tag']
def export(main,jar,out):
    need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'fresh separate output required')
    raw=B['get_source'](main);need(sha(raw)==B['SOURCE_SHA'] and sha(jar.read_bytes())==T['FFDEC_SHA'],'unknown source')
    root=W['load_timeline'](raw);need(J['tracked_frames'](root,{3})[3][1][1][:3]==(952,B['OUTER'],'mc'),'expected F3 new form')
    t=list(W['tags'](W['definition'](root,39,952),4));rows=[];f=1;lastBody=None;labels={};sounds=[]
    for k,d in t:
        if k in (26,28) and (W['u16'](d,1 if k==26 else 0)==27) and f<=950:lastBody=(k,d)
        if 950<=f<=962:
            if k==26 and W['u16'](d,1)==23:rows.append(tag(26,b'\x06'+d[1:] if f==950 else d))
            elif k in (15,89):sounds.append(f)
            elif k==1:rows.append(tag(1))
        if 950<=f<=963 and k==43:labels[f]=d.rstrip(b'\0').decode()
        if k==1:f+=1
    need(labels=={950:'被打',963:'击飞'} and not sounds,'wrong label range/cues')
    need(lastBody and J['tracked_frames']([lastBody,(1,b'')],{1})[1][1][27][:3]==(510,(21528,0,0,72356,-66,-416),'bdmn'),'unexpected hurt marker')
    ids=[885,887,889];frames=[885]*2+[887]*7+[889]*4
    body=zlib.decompress(raw[8:]);at=W['rect'](body)[1]+4;original=b''.join(tag(k,d) for k,d in W['tags'](body,at) if k)
    bank=b''.join(tag(39,A['sprite'](64001+i,[R['place'](23,sym,bytes.fromhex('151dcd20'))])) for i,sym in enumerate(ids))
    bank+=tag(39,R['film'](65201,[64001,64002,64003]))+tag(39,struct.pack('<HH',65202,13)+b''.join(rows)+tag(0))
    data=body[:at]+original+bank+tag(0)
    with tempfile.TemporaryDirectory() as tmp:
        td=Path(tmp);src=td/'hurt.swf';src.write_bytes(raw[:4]+struct.pack('<I',len(data)+8)+zlib.compress(data))
        sample=R['raster'](jar,src,td/'bank',65201,3);direct=R['raster'](jar,src,td/'direct',65202,13)
        for idx,(so,si) in enumerate(direct):
            o,im=sample[ids.index(frames[idx])];need(so==o and si.size==im.size and si.tobytes()==im.tobytes(),'mismatch on '+str(950+idx))
    clips={};origins={}
    for sym,((ox,oy),im) in zip(ids,sample):
        l,t,r,b=im.getbbox();pix=im.crop((l,t,r,b));clips[sym]=(pix.width,pix.height,pix.tobytes(),None,None);origins[sym]=[round(l-ox-.55,8),round(t-oy-23.7,8)]
    png,w,h,rects=W['build_atlas'](clips)
    manifest=dict(schema='bvn33-shikai-hurt/v1',source=sha(raw),actor=952,outer=3,first=950,last=962,frameIds=frames,body=[510,21528,72356,-66,-416],cells=[[sym,*rects[sym],*origins[sym]] for sym in ids],sheet=[w,h,sha(png)])
    text=(json.dumps(manifest,separators=(',',':'))+'\n').encode();out.mkdir();(out/'hurt.json').write_bytes(text);(out/'hurt.png').write_bytes(png);print(sha(text),len(text),w,h,len(png))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for a in ('main','jar','out'):p.add_argument(a,type=Path)
    a=p.parse_args();export(a.main,a.jar,a.out)
