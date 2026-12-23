#!/usr/bin/env python3
"""Export only the reachable neutral ground J1 of the canonical base Sakura clip."""
from io import BytesIO
from pathlib import Path
import argparse
import json
import runpy
import zipfile

HERE = Path(__file__).parent
S = runpy.run_path(str(HERE / "export-stock-sakura-base.py"))
A = runpy.run_path(str(HERE / "export-naruto-first-j-effects.py"))
W, J, require, sha = (S[k] for k in ("W", "J", "require", "sha"))
ATTACK = (31563, 0, 0, 16467, 9, -201)
MP3 = "369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826"


def export(main, out):
    require(sha(main) == S["ROOT"]["MAIN_SHA"], "wrong main")
    with zipfile.ZipFile(BytesIO(main[526923:526923+65699574])) as archive:
        raw = archive.read("assets/fighter/sakura.swf")
    require(sha(raw) == S["SOURCE"], "wrong Sakura")
    root = W["load_timeline"](raw)
    require(W["frame_states"](root, 2)[1][1] == {1:(629, S["STAGE"], "mc")}, "wrong form")
    get = lambda k,i: W["definition"](root,k,i)
    actor = get(39,629)
    require(W["u16"](actor,2) == 1156, "wrong actor")
    records = list(W["tags"](actor,4))
    states = J["tracked_frames"](records, set(range(158,174)) | {182})
    require(states[182][0] == "砍2" and states[173][0] is None, "wrong action boundary")
    require(W["frame_states"](W["tags"](get(39,14),4),1)[0][1] == {1:(13,S["IDENTITY"],None)} and
            W["rect"](get(32,13),2)[0] == (0,1319,0,810), "wrong transparent bounds")
    clips = {}; rows = []
    mark = lambda m:S["stage_rect"](S["bounds"](m,0,0,1319/20,810/20))
    for f in range(158,173):
        label, layers = states[f]
        active = f in (162,163)
        sid = 110 if f<160 else 112 if f<162 else 114 if active else 116
        ci = J["COLOR_IDENTITY"]
        require(label == ("砍1" if f==158 else None) and
                layers == {1:(5,(65536,0,0,65536,10,9),"AImain",ci),
                           23:(sid,(65536,0,0,65536,-330,-507),None,ci),
                           29:(14,S["MARKER"],"bdmn",ci),
                           **({24:(14,ATTACK,"k1atm",ci)} if active else {})}, "unexpected J1 frame")
        if sid not in clips: clips[sid] = W["shape_pixels"](root,sid)
        w,h,pixels,bid,offset = clips[sid]
        rows.append(dict(frame=f,shape=sid,bitmap=bid,rgba=sha(pixels),
                         dest=S["stage_rect"](S["bounds"](layers[23][1],*offset,w,h)),active=active))
    png,w,h,rects = W["build_atlas"](clips)
    for row in rows: row["src"] = rects[row["shape"]]
    f=1; events=[]
    for kind,data in records:
        if kind==1: f+=1
        elif 158<=f<173 and kind in (15,89): events.append((f,kind,data))
    require(events == [(160,15,b"\x2d\x00\x00")], "wrong StartSound")
    A["write_wave"].__globals__["AUDIO"][45] = ("swing.wav",44100,8064,0,0x2e,3,7,MP3)
    payload = A["read_sound"]([(k,d,None,None) for k,d in root],45)
    out.mkdir(parents=True,exist_ok=True)
    sound = A["write_wave"](out,45,payload,"ffmpeg")
    (out/"j1.png").write_bytes(png)
    m = dict(schema="bvn33-sakura-j1/v1",source=S["SOURCE"],actor=629,outer=S["STAGE"],body=mark(S["MARKER"]),
             attack=mark(ATTACK),attackMatrix=ATTACK,markerShape=13,markerClip=14,image=dict(file="j1.png",
             width=w,height=h,sha256=sha(png)),cells=rows,swing=dict(frame=160,**sound))
    data=(json.dumps(m,ensure_ascii=False,separators=(",",":"))+"\n").encode()
    (out/"manifest.json").write_bytes(data)
    print(sha(data))


if __name__ == "__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("main",type=Path);p.add_argument("output",type=Path);a=p.parse_args()
    export(a.main.read_bytes(),a.output)
