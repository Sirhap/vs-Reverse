#!/usr/bin/env python3
"""Extract signed Sakura (outer F2 / #629) stand, walk, jump and corresponding body rectangles."""
import argparse
from io import BytesIO
import json
from pathlib import Path
import runpy
import zipfile

HERE = Path(__file__).parent
W = runpy.run_path(str(HERE / "export-stock-walk.py"))
J = runpy.run_path(str(HERE / "export-stock-first-j.py"))
ROOT = runpy.run_path(str(HERE / "export-round-opening-audio.py"))
sha, require = W["sha"], W["require"]
SOURCE = "8e8c07a5ac4a2fb9ba2f516e792d4993456cd0f66cb52361498da8c8c8a22099"
STAGE = (65536, 0, 0, 65582, -11, -464)
IDENTITY = W["IDENTITY"]
MARKER = (21529, 0, 0, 72356, -216, -416)


def bounds(m, x, y, w, h):
    """Parent transforms are diagonal, with translations in twips."""
    require(m[1] == m[2] == 0, "non-axis-aligned Sakura cell")
    sx, sy = m[0]/65536, m[3]/65536
    return [(m[4]+sx*x)/20, (m[5]+sy*y)/20, sx*w, sy*h]


def stage_rect(local):
    return bounds(STAGE, local[0]*20, local[1]*20, *local[2:])


def cut(root, sid):
    if sid not in (34, 36, 38, 40, 118, 120, 122, 124, *range(195,222,2)):
        return W["shape_pixels"](root, sid)
    s = W["definition"](root, 2, sid)
    box, pos = W["rect"](s, 2)
    flat = (W["BITMAP_SCALE"], 0, 0, W["BITMAP_SCALE"])
    require(s[pos] == 2 and s[pos+1] == 0x41 and W["u16"](s, pos+2) == 65535, "missing null fill")
    matrix, pos = W["matrix"](s, pos+4)
    require(matrix == flat+(0, 0) and s[pos] == 0x41, "unexpected source fills")
    bid = W["u16"](s, pos+1)
    matrix, pos = W["matrix"](s, pos+3)
    require(matrix[:4] == flat and s[pos] == 0, "non-original pixel mapping")
    w, h, pixels = W["decode_bitmap"](W["definition"](root, 36, bid))
    x, y = matrix[4:]
    require(box == (x,x+20*w,y,y+20*h), "shape does not cover full bitmap")
    return w, h, pixels, bid, (x,y)


def export(raw):
    require(sha(raw) == SOURCE and len(raw) == 568161, "unrecognized Sakura source")
    root = W["load_timeline"](raw)
    require(W["frame_states"](root,2)[1][1] == {1:(629,STAGE,"mc")}, "wrong fighter/form")
    get = lambda k, i: W["definition"](root, k, i)
    actor = get(39,629)
    require(W["u16"](actor,2) == 1156 and W["u16"](get(39,12),2) == 16, "wrong timeline")
    tags = W["tags"](actor,4)
    labels = {}; f=1
    for k,p in tags:
        if k==43: labels[f]=p.rstrip(b"\0").decode()
        elif k==1: f+=1
    require(f==1157 and all(labels.get(i)==v for i,v in {1:"站立",10:"走",48:"起跳",53:"跳",58:"跳中",63:"落",68:"落地",158:"砍1"}.items()), "timeline labels")
    states=J["tracked_frames"](W["tags"](actor,4),{1,*range(10,24),*range(48,74)})
    body_clip=W["frame_states"](W["tags"](get(39,14),4),1)[0][1]
    require(body_clip=={1:(13,IDENTITY,None)} and W["rect"](get(32,13),2)[0]==(0,1319,0,810),"wrong body marker")
    body=stage_rect(bounds(MARKER,0,0,1319/20,810/20))
    clips={}; rows=[]
    for f,(_,slots) in states.items():
        require(set(slots)=={1,23,29} and slots[1][:3]==(5,(65536,0,0,65536,10,9),"AImain") and
                slots[29][:3]==(14,MARKER,"bdmn"),"unexpected body/AI occupancy")
        char,m,name,color=slots[23]
        require(name is None and color==J["COLOR_IDENTITY"],"unexpected paint")
        phases=[(0,char)]
        if f==1:
            require(char==12,"wrong idle child")
            phases=[]
            for phase,(_,c) in J["tracked_frames"](W["tags"](get(39,12),4),set(range(1,17))).items():
                sid,mat,name,color=c[1]
                require(set(c)=={1} and mat==IDENTITY and name is None and color==J["COLOR_IDENTITY"],"wrong idle transform")
                phases.append((phase,sid))
        for phase,sid in phases:
            if sid not in clips:clips[sid]=cut(root,sid)
            w,h,p,bid,offset=clips[sid]
            rows.append(dict(frame=f,child=phase,shape=sid,bitmap=bid,actorMatrix=m,bitmapOffset=offset,
                dest=stage_rect(bounds(m,*offset,w,h)),rgba=sha(p)))
    png,w,h,rects=W["build_atlas"](clips)
    for r in rows:r["src"]=rects[r["shape"]]
    return png,dict(schema="bvn33-sakura-base/v1",source=SOURCE,actor=629,outer=STAGE,frames=1156,labels=labels,
        body=dict(marker=14,shape=13,matrix=MARKER,rect=body),image=dict(file="sakura.png",sha256=sha(png),width=w,height=h),
        cells=rows)


if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument("main",type=Path);parser.add_argument("output",type=Path);args=parser.parse_args()
    main=args.main.read_bytes(); require(sha(main)==ROOT["MAIN_SHA"],"unrecognized main")
    with zipfile.ZipFile(BytesIO(main[526923:526923+65699574])) as z:png,m=export(z.read("assets/fighter/sakura.swf"))
    args.output.mkdir(parents=True,exist_ok=True);(args.output/"sakura.png").write_bytes(png)
    data=(json.dumps(m,ensure_ascii=False,separators=(",",":"))+"\n").encode();(args.output/"manifest.json").write_bytes(data);print(sha(data))
