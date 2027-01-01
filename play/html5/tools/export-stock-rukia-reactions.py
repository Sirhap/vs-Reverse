#!/usr/bin/env python3
"""Exact F2/#499 ordinary flight/down/victory source export from the supplied ZIP."""
import argparse
import json
from pathlib import Path
import runpy
import zipfile

T = Path(__file__).parent
W = runpy.run_path(str(T / 'export-stock-walk.py'))
J = runpy.run_path(str(T / 'export-stock-first-j.py'))
KO = runpy.run_path(str(T / 'export-stock-ko-actors.py'))
AUDIO = runpy.run_path(str(T / 'export-stock-renji.py'))['decode_sound']
sha, require = W['sha'], W['require']
ZIP_SHA = 'ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14'
SWF_SHA = '2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a'
OUTER = (65536, 0, 0, 65536, -11, -474)
KO_MATRIX = W['IDENTITY'][:4] + (-1571, -907)
WIN_MATRIX = W['IDENTITY'][:4] + (-310, -565)
KO_FILLS = {416:(0,0), 418:(80,35), 420:(245,195), 422:(385,-10), 424:(540,-100),
            427:(860,-15), 429:(840,-45), 431:(800,0)}
NESTED = {425:(416,416,418,418,420,420,422,422,424,424), 486:(483,483,483,485,485,485)}
ROOT_SEGMENTS = [(867,871,425), (872,881,427), (882,890,429), (891,899,431),
                 (1016,1017,474), (1018,1019,476), (1020,1022,479), (1023,1025,481),
                 (1026,1028,483), (1029,1031,485), (1032,1034,479), (1035,1037,481), (1038,1038,486)]
LABELS = {867:'击飞',872:'击飞_落',882:'击飞_弹',891:'击飞_倒',1016:'胜利'}

def export(archive, out):
    require(sha(archive.read_bytes()) == ZIP_SHA, 'wrong supplied ZIP')
    with zipfile.ZipFile(archive) as z:
        raw = z.read('assets/fighter/rukia.swf')
    require(sha(raw) == SWF_SHA, 'wrong original Rukia SWF')
    root = W['load_timeline'](raw)
    get = lambda tag, sid: W['definition'](root, tag, sid)
    require(W['frame_states'](root,2)[1][1] == {1:(499,OUTER,'mc')}, 'wrong outer form')
    actor = get(39,499)
    require(W['u16'](actor,2) == 1111, 'wrong ordinary actor')
    records = tuple(W['tags'](actor,4))
    expected = {f:sid for start,end,sid in ROOT_SEGMENTS for f in range(start,end+1)}
    states = J['tracked_frames'](records,set(expected)|{900,1046})
    require(states[900][0]=='击飞_起' and states[1046][0]=='失败','unexpected excluded labels')
    for frame,sid in expected.items():
        label,slots=states[frame]
        require(label==LABELS.get(frame) and set(slots)=={1,23} and slots[1][0]==6 and slots[1][2]=='AImain' and
                slots[23]==(sid,KO_MATRIX if frame<900 else WIN_MATRIX,None,J['COLOR_IDENTITY']), 'wrong reaction layer')
    for sid,leaves in NESTED.items():
        body=get(39,sid)
        require(W['u16'](body,2)==len(leaves),'wrong nested source count')
        child=J['tracked_frames'](W['tags'](body,4),set(range(1,len(leaves)+1)))
        require(all(label is None and slots=={1:(leaves[f-1],W['IDENTITY'],None,J['COLOR_IDENTITY'])}
                    for f,(label,slots) in child.items()), 'wrong nested placement')
    frame=1;sounds=[]
    for tag,data in records:
        if tag==15 and frame in expected:sounds.append((frame,data.hex()))
        if tag==1:frame+=1
    require(sounds==[(1018,'dd0100')],'unexpected reaction frame sound')
    symbol_class=runpy.run_path(str(T/'export-stock-character-select.py'))['symbol_class']
    require(symbol_class(root).get('snd_hurt1')==1,'wrong Rukia native hurt/death voice binding')
    clips={sid:KO['shape_pixels'](root,sid,offset) for sid,offset in KO_FILLS.items()}
    for sid in (474,476,479,481,483,485):
        clips[sid]=W['shape_pixels'](root,sid)
        require(clips[sid][:2]==(27,60) and clips[sid][4]==(0,0),'wrong victory bitmap registration')
    png,w,h,rects=W['build_atlas'](clips)
    cells={}
    for sid,(width,height,rgba,bitmap,offset) in clips.items():
        matrix=KO_MATRIX if sid in KO_FILLS else WIN_MATRIX
        cells[sid]={'rect':rects[sid],'x':(OUTER[4]+matrix[4]+offset[0])/20,'y':(OUTER[5]+matrix[5]+offset[1])/20,
                    'bitmap':bitmap,'offset':offset,'rgbaSha256':sha(rgba)}
    out.mkdir(parents=True,exist_ok=True)
    (out/'actor.png').write_bytes(png)
    audio={name:AUDIO(get,sid,out/name) for name,sid in [('winner.wav',477),('hurt.wav',1)]}
    require((audio['winner.wav']['hz'],audio['winner.wav']['channels'],audio['winner.wav']['count'],audio['winner.wav']['seek'])==(44100,2,108288,0),'wrong winner PCM')
    require((audio['hurt.wav']['hz'],audio['hurt.wav']['channels'],audio['hurt.wav']['count'],audio['hurt.wav']['seek'])==(44100,2,17280,0),'wrong original hurt PCM')
    manifest={'schema':'bvn33-rukia-reactions/v1','source':SWF_SHA,'archive':ZIP_SHA,'outerFrame':2,'actor':499,'outer':OUTER,
              'labels':LABELS,'root':expected,'nested':NESTED,'cells':cells,'atlas':{'file':'actor.png','width':w,'height':h,'bytes':len(png),'sha256':sha(png)},
              'audio':audio,'winnerSoundFrame':1018,'winnerStopFrame':1038,'retainedDownFrame':891,'excluded':[900,1046]}
    b=(json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+'\n').encode()
    (out/'manifest.json').write_bytes(b);print(sha(b))

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('archive',type=Path);p.add_argument('out',type=Path);a=p.parse_args()
    require(not a.out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),'use private source export directory')
    export(a.archive,a.out)
