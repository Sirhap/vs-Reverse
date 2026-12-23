#!/usr/bin/env python3
"""Only the transformed Rukia actor's first ground slash, including source contact and sound placement."""
import argparse,json,runpy,struct,tempfile,zlib
from pathlib import Path
R=runpy.run_path(str(Path(__file__).with_name('rukia_ground_skill_art.py')))
A,W,T=R['AIR'],R['W'],R['TITLE']; J,B=A['J'],A['BASE']
need,sha,tag=W['require'],W['sha'],T['tag']
def export(main,jar,out):
    need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'new private output required')
    raw=B['get_source'](main);need(sha(raw)==B['SOURCE_SHA'] and sha(jar.read_bytes())==T['FFDEC_SHA'],'wrong source')
    root=W['load_timeline'](raw);eq=J['COLOR_IDENTITY']
    need(J['tracked_frames'](root,{3})[3][1]=={1:(952,B['OUTER'],'mc',eq)},'wrong form')
    t=list(W['tags'](W['definition'](root,39,952),4));ss=J['tracked_frames'](t,set(range(151,172)))
    ids=[590,592,594,596,598];first=151;frames=[]
    for f,(label,slots) in ss.items():
        s=ids[min(4,(f-first)//2)];act=f in (155,156);frames.append(s)
        need(set(slots)==({1,23,24,28} if act else {1,23,28}) and label==('砍1' if f==first else None) and
             slots[23]==(s,(65536,0,0,65536,-340,-487),None,eq) and slots[28]==(510,B['BODY_MATRIX'],'bdmn',eq) and
             slots[1]==(500,(65536,0,0,65536,10,9),'AImain',eq) and
             (not act or slots[24]==(510,(63444,0,0,118352,-155,-970),'k1atm',eq)),'unexpected actor geometry')
    need(W['frame_states'](W['tags'](W['definition'](root,39,510),4),1)[0][1]=={1:(4,W['IDENTITY'],None)} and
         W['rect'](W['definition'](root,32,4),2)[0]==(0,1319,0,810),'unknown contact marker')
    f=1;records=[];snd=[]
    for k,d in t:
        if first<=f<=170:
            if k in (15,89):snd.append((f,d.hex()))
            if k==26 and W['u16'](d,1)==23:records.append(tag(26,(b'\x06'+d[1:]) if f==first else d))
            elif k==1:records.append(tag(1))
        if k==1:f+=1
    audio=W['definition'](root,14,72)
    need(snd==[(154,'480000')] and sha(audio[9:])=='369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826','wrong transformed swing')
    # Compare a symbol lookup film with all actual visible PlaceObject changes from #952.
    body=zlib.decompress(raw[8:]);at=W['rect'](body)[1]+4
    original=b''.join(tag(k,d) for k,d in W['tags'](body,at) if k)
    bank=b''.join(tag(39,A['sprite'](64001+i,[R['place'](23,s,bytes.fromhex('15564320'))])) for i,s in enumerate(ids))
    bank+=tag(39,R['film'](65201,list(range(64001,64006))))+tag(39,struct.pack('<HH',65202,20)+b''.join(records)+tag(0))
    data=body[:at]+original+bank+tag(0)
    with tempfile.TemporaryDirectory() as tmp:
        tmp=Path(tmp);src=tmp/'slash.swf';src.write_bytes(raw[:4]+struct.pack('<I',8+len(data))+zlib.compress(data))
        bank=R['raster'](jar,src,tmp/'bank',65201,5);direct=R['raster'](jar,src,tmp/'direct',65202,20)
        for n,(origin,im) in enumerate(direct):
            o,e=bank[ids.index(frames[n])];need(o==origin and e.size==im.size and e.tobytes()==im.tobytes(),f'FFDec F{151+n} mismatch')
    clips={};origins={}
    for s,((ox,oy),im) in zip(ids,bank):
        box=im.getbbox();pix=im.crop(box);clips[s]=(pix.width,pix.height,pix.tobytes(),None,(0,0))
        origins[s]=[round(box[0]-.55-ox,8),round(box[1]-23.7-oy,8)]
    png,w,h,rects=W['build_atlas'](clips);out.mkdir()
    manifest=dict(schema='bvn33-rukia-shikai-j1/v1',source=sha(raw),outer=3,actor=952,first=151,last=170,idle=171,
                  swing=[154,72],hit=[155,156,510,63444,118352,-155,-970],sheet=[w,h,sha(png)],cells=[[s,*rects[s],*origins[s]] for s in ids])
    raw=(json.dumps(manifest,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(raw);(out/'slash.png').write_bytes(png)
    print(sha(raw),w,h,len(png),manifest)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('main','jar','out'):p.add_argument(k,type=Path)
    a=p.parse_args();export(a.main,a.jar,a.out)
