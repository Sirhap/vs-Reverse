#!/usr/bin/env python3
"""Extract only the original F554 and F592 StartSound clips (SWF event outPoint in 44.1kHz units)."""
import argparse, io, json, runpy, struct, subprocess, wave
from pathlib import Path

BASE=runpy.run_path(str(Path(__file__).with_name('export-stock-rukia-walk.py')))
W=BASE['WALK'];sha,need=W['sha'],W['require']
SOUNDS=((284,554,55296,55296,'e9e66da4155a26963796c4f944d7a45550850a1f8794cbd67806028e664f1ffa','5008dad5a47d00eb72a6939f9ffacdc9243cf0c3f4dfe577559a93a88b335edd'),
        (285,592,48384,48288,'2e6c6eda29abfd5a4fb849924824ba89d46f6b25078d493b3cdcb10126415061','90bfd1dfaf64f53a95f61ec46f6607033aa2a921310658ba2faffa3d94a19ba7'))
def export(main,out,ffmpeg):
    need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'fresh private output required')
    raw=BASE['get_source'](main);need(sha(raw)==BASE['SOURCE_SHA'],'wrong Rukia source')
    root=W['load_timeline'](raw); need(W['frame_states'](root,2)[1][1]=={1:(499,BASE['OUTER'],'mc')},'wrong form')
    frame=1;events=[]
    for k,d in W['tags'](W['definition'](root,39,499),4):
        if 543<=frame<=625 and k in (15,89):events.append((frame,k,d.hex()))
        if k==1:frame+=1
    need(events==[(554,15,'1c0100'),(592,15,'1d0102a0bc0000'),(593,15,'520001f00a0000')],'wrong event or clip bounds')
    out.mkdir(parents=True);rows=[]
    for sound,frame,count,played,mp3sha,wavsha in SOUNDS:
        d=W['definition'](root,14,sound);need(d[2]==47 and struct.unpack_from('<Ih',d,3)==(count,0) and sha(d[9:])==mp3sha,'source MP3 mismatch')
        pcm=subprocess.run([ffmpeg,'-v','error','-xerror','-f','mp3','-i','pipe:0','-c:a','pcm_s16le','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
        need(count*4<=len(pcm)<(count+1152)*4,'decoded duration');b=io.BytesIO()
        with wave.open(b,'wb') as wf:
            wf.setparams((2,2,44100,0,'NONE','not compressed'));wf.writeframes(pcm[:played*4])
        data=b.getvalue();need(sha(data)==wavsha,'PCM mismatch; check decoder');name=f'rukia-ground-bisha-{sound}.wav';(out/name).write_bytes(data)
        rows.append(dict(frame=frame,sound=sound,name=name,rate=44100,channels=2,count=played,sourceSamples=count,outPoint44=played if played!=count else None,bytes=len(data),sha256=wavsha,sourceMp3=mp3sha))
    obj=dict(schema='bvn33-stock-rukia-ground-bisha-audio/v1',source=BASE['SOURCE_SHA'],actor=499,outerFrame=2,events=events,rows=rows)
    data=(json.dumps(obj,indent=2)+'\n').encode();(out/'manifest.json').write_bytes(data);print(sha(data))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('main',type=Path);p.add_argument('out',type=Path);p.add_argument('--ffmpeg',default='ffmpeg');a=p.parse_args();export(a.main,a.out,a.ffmpeg)
