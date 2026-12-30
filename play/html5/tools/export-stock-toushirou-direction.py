#!/usr/bin/env python3
"""Recover F2 #612 original Skill1, Skill2 and the Skill22 branch."""
import argparse, json, runpy, wave
from pathlib import Path
from tempfile import TemporaryDirectory

base=runpy.run_path(str(Path(__file__).with_name('export-stock-toushirou-j23.py')))
R,W,J=base['R'],base['W'],base['J']
FRAMES=set(range(215,248))|set(range(249,278))|set(range(282,303))
SHAPES={139,141,143,*range(147,190,2)}
HITS={222:('kj1atm',(101268,0,0,136720,-857,-1029)),
      **dict.fromkeys(range(223,237),('kj1atm',(118827,0,0,233896,-862,-2229))),
      **dict.fromkeys((260,261),('kj21atm',(98039,0,0,142304,-661,-1244))),
      **dict.fromkeys((265,266),('kj2atm',(81640,0,0,142498,-2,-1266))),
      **dict.fromkeys((286,287),('kj21atm',(68112,0,0,120102,-300,-991))),
      **dict.fromkeys(range(292,297),('kj2atm',(89379,0,0,142498,-263,-1283)))}
CUES={219:'900001d0070000',220:'91000b301100000090000001000000007f3eb33f',250:'900000',
      255:'8100080100000000534f8750',283:'be0000',288:'bf000a77fa00000100000000914fb950'}

def audio_files(g,out):
    audio={}
    for f,i,count,seek,start,end,levels in [
        (219,144,4507,1633,2000,None,None),(220,145,13581,1661,4400,36864,[15999,16307]),
        (250,144,4507,1633,0,None,None),(255,129,4130,1661,0,None,[20307,20615]),
        (283,190,6765,1633,0,None,None),(288,191,16029,1661,0,64119,[20369,20665])]:
        with TemporaryDirectory() as tmp:
            path=(Path(tmp) if f==255 else out)/f'sound-{i}.wav'
            a=R['decode_sound'](g,i,path)
            assert (a['hz'],a['channels'],a['count'],a['seek'])==(11025,1,count,seek)
            if f==255:
                original=Path(__file__).resolve().parents[1]/'assets/stock-toushirou-j23/sound-129.wav'
                assert path.read_bytes()==original.read_bytes()
                a['path']='../stock-toushirou-j23/sound-129.wav'
            if start or end:
                # OutPoint44 is exclusive. 64119 extends beyond the last decoded sample.
                stop=min(count,(end+3)//4) if end else count
                with wave.open(str(path),'rb') as src:
                    src.setpos(start//4)
                    pcm=src.readframes(stop-start//4)
                if f==219:path=out/'sound-144-in2000.wav'
                with wave.open(str(path),'wb') as dst:
                    dst.setparams((1,2,11025,0,'NONE','not compressed'))
                    dst.writeframes(pcm)
                a.update(path=path.name,count=len(pcm)//2,inPoint44=start,outPoint44=end,
                         bytes=path.stat().st_size,sha256=W['sha'](path.read_bytes()))
            if levels:a['levels']=levels
            audio[f]=a
    return audio

def export(source,jar,out):
    g,tags=base['actor_tags'](source,jar)
    f=1
    cues={}
    for k,b in tags:
        if f in FRAMES:
            assert k!=70
            if k in (15,89):
                assert k==15 and f not in cues
                cues[f]=b.hex()
        if k==1:f+=1
    assert f==1211 and cues==CUES
    rows={}
    leaves=set()
    for f,(label,slots) in J['tracked_frames'](tags,FRAMES).items():
        assert label=={215:'砍技1',249:'砍技2',282:'砍技22'}.get(f)
        visual=[]
        body=attack=None
        for dep,(sym,mat,name,color) in sorted(slots.items()):
            alpha=205 if sym in {149,153,157,161,163,165,167,169,171} else 256
            assert color==((256,256,256,alpha),(0,0,0,0))
            if name=='AImain':assert sym==8
            elif name=='bdmn':
                assert body is None and sym==7
                body=mat
            elif name:
                assert attack is None and sym==7 and (name,mat)==HITS[f]
                attack=mat
            else:
                visual.append([sym,mat,alpha])
                leaves.add(sym)
        assert len(visual)==1+(221<=f<=238) and body is not None and (attack is not None)==(f in HITS)
        rows[f]=[visual,body,attack]
    assert leaves==SHAPES and rows.keys()==FRAMES
    png,width,height,cells=base['rasterize'](source,jar,out,g,SHAPES)
    manifest=dict(schema='toushirou-direction/v1',actor=612,source=R['SHA'],outer=base['OUTER'],rows=rows,
      children={i:[[i,W['IDENTITY']]] for i in sorted(leaves)},cells=cells,faces={},voices={},audio=audio_files(g,out),
      atlas=dict(path='actor.png',width=width,height=height,sha256=W['sha'](png)))
    data=(json.dumps(manifest,separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(data)
    print(W['sha'](data),len(data),width,height,len(png))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    for name in ('source','jar','out'):parser.add_argument(name,type=Path)
    args=parser.parse_args()
    export(args.source,args.jar,args.out)
