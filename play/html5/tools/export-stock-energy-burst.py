#!/usr/bin/env python3
"""Only project the two authored Bleach hurt-break effects from the local effect.swf."""
import argparse, io, runpy, struct, subprocess, wave
from pathlib import Path
R = runpy.run_path(str(Path(__file__).with_name('export-stock-rukia-super-effects.py')))
fx, need = R['fx'], R['need']
SPRITES = {
    875: ('XG_bsq',16,'459630c7418f0b674e04d7b74e2b9072fb9d914371d7003fbc9d8e3bc06e4fd8'),
    911: ('XG_baoqi',15,'28a1868af5aa5f41a02f11ec4a053efdb31c4162d1fb382348ac71f90d26498c'),
}
SOUNDS = {
    12: ('snd_baoqi1',21572,1672,'469edfa2ada60cc00769ef7eb1f1dbcf668bc5e2153eedd782f10645f0e1af64'),
    24: ('snd_baoqi',31505,1671,'98290161cb9aaee0c6bb860197c67438e91fa2ffbd325ad20501ed370007f040'),
}

def write_sounds(source, out):
    raw,_,items=fx['unpack_source'](source)
    classes=R['K']['selection']['symbol_class']([(k,d) for k,d,*_ in items])
    need(fx['sha'](raw)==fx['EFFECT_SHA'],'source changed')
    sounds={}
    for sid,(name,frames,seek,pin) in SOUNDS.items():
        d,*_=fx['definition'](items,14,sid)
        need(classes[name]==sid and fx['sha'](d)==pin and d[2]==42 and struct.unpack_from('<Ih',d,3)==(frames,seek),'wrong native DefineSound')
        pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','-c:a','pcm_s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout[seek*2:(seek+frames)*2]
        need(len(pcm)==frames*2,'truncated source PCM')
        buf=io.BytesIO()
        with wave.open(buf,'wb') as w:w.setparams((1,2,22050,0,'NONE','not compressed'));w.writeframes(pcm)
        data=buf.getvalue();filename=name+'.wav';(out/filename).write_bytes(data)
        sounds[sid]=dict(asset=filename,samples=frames,seek=seek,sha256=fx['sha'](data))
    return sounds

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('source','jar','out'):p.add_argument(k,type=Path)
    a=p.parse_args();R['export'](a.source,a.jar,a.out,specs=SPRITES,schema='bvn33-stock-energy-burst/v1',write_audio=write_sounds)
