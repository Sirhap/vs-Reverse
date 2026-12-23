#!/usr/bin/env python3
"""Native #330 voice: keep authored 44.1kHz in/out clocks, even half-native-sample positions."""
import argparse,io,json,runpy,struct,subprocess,wave
from pathlib import Path
A=runpy.run_path(str(Path(__file__).with_name('export-stock-rukia-air-bisha.py')))
W=A['W'];need,sha=W['require'],W['sha']
def export(main,effect,out):
    need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'fresh private output required')
    raw=A['A']['BASE']['get_source'](main);e=effect.read_bytes();need(sha(raw)==A['SOURCE'] and sha(e)=='4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc','wrong original sources')
    root=W['load_timeline'](raw);fx=W['load_timeline'](e);need(any(k==76 and b'\x04\x00snd_cbs\0' in d for k,d in fx),'wrong shared sound')
    rec=list(W['tags'](W['definition'](root,39,499),4));events=[];f=1
    for k,d in rec:
        if 726<=f<823 and k in (15,89):events.append((f,d.hex()))
        if k==1:f+=1
    need(events==[(726,'4a01022ded0100'),(785,'4a0103c1040200eb4a0300')],'wrong StartSound markers')
    rows=[];out.mkdir()
    for sy,source,count,seek,mp3sha in [(330,root,107893,1633,'1189d62be7f6b7c967f212ce713e4d7f5a05cb84946b4c0d9625152c73136095'),(4,fx,29952,0,'7ad97f4a5e9b2631cdc6a817725355a392f679ddb5cc5413a7a9db66998967de')]:
        d=W['definition'](source,14,sy);p=d[9:];need(d[2]==42 and struct.unpack_from('<Ih',d,3)==(count,seek) and sha(p)==mp3sha,'wrong DefineSound')
        if sy==4:
            need(len(p)==6767 and p[6760:]==bytes.fromhex('3f09ec1100000e') and all(p[o:o+4]==bytes.fromhex('fff350c0') for o in range(0,6760,130)),'changed original 52 MPEG2 frames and 7-byte trailer');p=p[:6760]
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-c:a','pcm_s16le','-f','s16le','pipe:1'],input=p,capture_output=True,check=True).stdout
        need(len(pcm)//2==(110592 if sy==330 else 29952),'wrong decoded count');b=io.BytesIO()
        with wave.open(b,'wb') as wf:wf.setparams((1,2,22050,0,'NONE','not compressed'));wf.writeframes(pcm[2*seek:2*(seek+count)])
        data=b.getvalue();name='voice.wav' if sy==330 else 'super.wav';(out/name).write_bytes(data)
        rows.append(dict(symbol=sy,source='fighter' if sy==330 else 'effect',samples=count,rate=22050,seek=seek,file=name,sha256=sha(data)))
    m=dict(schema='bvn33-stock-rukia-super-bisha-audio/v1',actor=499,outerFrame=2,rows=rows,
        cues=[[726,330,0,126253],[729,4,0,59904],[785,330,132289,215787]])
    data=(json.dumps(m,separators=(',',':'))+'\n').encode();(out/'manifest.json').write_bytes(data);print(sha(data),rows)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('main','effect','out'):p.add_argument(k,type=Path)
    a=p.parse_args();export(a.main,a.effect,a.out)
