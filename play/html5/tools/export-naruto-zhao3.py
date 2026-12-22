#!/usr/bin/env python3
"""Extract first-form Naruto's 招3 from the exact BVN 3.3 fighter member, never distributing the SWF."""
import argparse
import io
import json
from pathlib import Path
import re
import runpy
import struct
import subprocess
import wave

BASE = Path(__file__).resolve().parents[1]
S = runpy.run_path(str(BASE / "tools/export-stock-first-j.py"))
sha, require = S["sha"], S["require"]
OUTER = (65536, 0, 0, 65582, -13, -478)
BODY = (30392, 0, 0, 72356, -295, -416)
FIRST = (75212, 0, 0, 134659, -537, -926)
SECOND = (80636, 0, 0, 93392, -200, -356)
SOUND = {84: (0x2b, 22050, 8064, 0), 58: (0x2e, 44100, 8064, 0), 115: (0x2a, 22050, 8261, 1633)}
HITS = {"zh3": [30, 1, 10, -7, 500, 0], "zh32": [60, 3, 8, 0, 0, 1]}


def bitmap(root, shape_id):
    shape = S["definition"](root, 2, shape_id)
    (x, right, y, bottom), pos = S["rect"](shape, 2)
    fills = shape[pos]
    require(fills == 1 + bool(x or y), "unexpected null/live fills")
    pos += 1
    for i in range(fills):
        require(shape[pos] == 0x41, "not a stock bitmap fill")
        symbol = S["u16"](shape, pos + 1)
        transform, pos = S["matrix"](shape, pos + 3)
        live = i == fills - 1
        require(symbol == (shape_id - 1 if live else 65535) and
                transform == (1310720, 0, 0, 1310720, x if live else 0, y if live else 0),
                "unexpected fill/registration")
    require(shape[pos] == 0, "unexpected outline")
    tag = S["definition"](root, 36, shape_id - 1)
    w, h = struct.unpack_from("<HH", tag, 3)
    require(tag[2] == 5 and (right-x,bottom-y) == (w*20,h*20), "not a full-format5 bitmap")
    argb = S["_walk"]["_idle"]["inflate"](tag[7:], w*h*4)
    require(set(argb[::4]) == {0,255}, "unexpected fractional alpha")
    rgba = bytearray(len(argb))
    rgba[0::4], rgba[1::4], rgba[2::4], rgba[3::4] = argb[1::4], argb[2::4], argb[3::4], argb[0::4]
    return w, h, rgba, shape_id-1, (x,y)


def sound(root, ident):
    flags, rate, count, seek = SOUND[ident]
    tag = S["definition"](root, 14, ident)
    require(tag[2] == flags and struct.unpack_from("<Ih", tag, 3) == (count, seek), "wrong DefineSound")
    channels = (flags & 1)+1
    row = dict(rate=rate, channels=channels, samples=count, seek=seek, mp3Sha256=sha(tag[9:]))
    if ident == 58:
        path = "../effects/naruto-j-swing.wav"
        data = (BASE/"assets/naruto-zhao3"/path).resolve().read_bytes()
        require(sha(data) == "aea0cc09bcad43244dcbcaa9de1776fa149b653f30a98132b05781d72ac92b29",
                "existing source-pinned #58 absent")
        return dict(row, file=path, sha256=sha(data)), None
    pcm = subprocess.run(["ffmpeg","-nostdin","-v","error","-xerror","-f","mp3","-i","pipe:0",
                          "-f","s16le","-c:a","pcm_s16le","pipe:1"], input=tag[9:],
                         check=True, capture_output=True, timeout=30).stdout
    stride = channels*2
    require(len(pcm)//stride == (8064 if ident == 84 else 10944), "unexpected MP3 decode length")
    buf = io.BytesIO()
    with wave.open(buf,"wb") as wav:
        wav.setparams((channels,2,rate,0,"NONE","not compressed"))
        wav.writeframes(pcm[seek*stride:(seek+count)*stride])
    data = buf.getvalue()
    return dict(row, file=f"sound-{ident}.wav", sha256=sha(data)), data


def actions():
    scripts = BASE.parents[1]/"decompiled/fighters/naruto/scripts/naruto_fla"
    source = (scripts/"鸣人全动作_1.as").read_text()
    found = {}
    for frame, code in re.findall(r"internal function frame(\d+)\(\) : \*\s*\{([^}]*)\}",source):
        if 490 <= int(frame) <= 511:
            found[int(frame)] = re.sub(r"\s+","",code).replace("parent.$mc_ctrler.","")
    require(found == {491:"addQi(5);setSteelBody(true);",496:"setSteelBody(false);movePercent(2,-2.4);dampingPercent(0.05,0.1);",
                      511:"idle();"}, "mismatched actor callbacks")
    outer = (scripts/"MainTimeline.as").read_text().split("internal function frame3()")[0]
    hit_defs = {}
    for hit, spec in HITS.items():
        definition = json.loads(re.search(r'this.defineAction\("' + hit + r'",(\{[^}]+\})\);',outer).group(1))
        require([definition[k] for k in ["power","hitType","hitx","hity","hurtTime","hurtType"]] == spec and
                definition["isBreakDef"] is False, "wrong first-form HitVO")
        hit_defs[hit] = definition
    return {491:{"addQi":5,"steel":True},496:{"steel":False,"movePercent":[2,-2.4],"dampingPercent":[.05,.1]},
            511:{"idle":True}}, hit_defs


def export(source, out):
    raw = source.read_bytes()
    require(sha(raw) == S["SOURCE"]["naruto"][0], "wrong first-form Naruto SWF")
    root = S["load_timeline"](raw)
    require(S["frame_states"](root,2)[1][1] == {1:(737,OUTER,"mc")}, "wrong base-form registration")
    marker = S["frame_states"](S["tags"](S["definition"](root,39,9),4),1)[0][1]
    require(marker == {1:(8,S["IDENTITY"],None)} and S["rect"](S["definition"](root,32,8),2)[0] == (0,1319,0,810),
            "unexpected collision marker")
    tags = list(S["tags"](S["definition"](root,39,737),4))
    states = S["tracked_frames"](tags,set(range(490,511)))
    clips = {sid:bitmap(root,sid) for sid in range(364,384,2)}
    png, width, height, atlas = S["build_atlas"](clips)
    rows = []; sy = OUTER[3]/65536
    for frame, (label, slots) in states.items():
        hit = "zh3" if 496 <= frame <= 498 else "zh32" if 504 <= frame <= 505 else None
        require(label == ("招3" if frame == 490 else None) and set(slots) == ({1,23,32,24} if hit else {1,23,32}) and
                slots[1][2] == "AImain" and slots[32][:3] == (9,BODY,"bdmn"), "unexpected hidden/visible slots")
        sid, mat, name, color = slots[23]
        require(sid == 364+min((frame-490)//2,9)*2 and mat[:4] == S["IDENTITY"][:4] and
                name is None and color == S["COLOR_IDENTITY"], "wrong actor cel")
        if hit:
            require(slots[24][:3] == (9,FIRST if hit=="zh3" else SECOND,hit+"atm"), "wrong hit marker")
        ox,oy = clips[sid][4]; sx,ay,w,h = atlas[sid]
        rows.append(dict(frame=frame,shape=sid,sx=sx,sy=ay,sw=w,sh=h,x=(mat[4]+ox+OUTER[4])/20,
                         y=((mat[5]+oy)*sy+OUTER[5])/20,width=w,height=h*sy,hit={"id":hit} if hit else None))
    events=[]; frame=1
    for code, data in tags:
        if 490<=frame<=510 and code in (15,89):
            require(code==15 and len(data)==3 and data[2]==0,"unexpected StartSound control")
            events.append((frame,S["u16"](data)))
        if code==1: frame+=1
    require(events == [(494,84),(495,58),(503,84),(505,115)],"wrong sound order")
    callbacks, hit_defs = actions()
    audio={}; files={"naruto.png":png}
    for ident in SOUND:
        row,data=sound(root,ident);audio[ident]=row
        if data: files[row["file"]]=data
    manifest=dict(schema="bvn33-naruto-zhao3/v1",source=dict(fighterSha256=sha(raw),outerFrame=2,actor=737,outer=OUTER),
                  atlas=dict(width=width,height=height,sha256=sha(png)),frames=rows,actions=callbacks,
                  marker=dict(shapeBounds=[0,1319,0,810],body=BODY,zh3=FIRST,zh32=SECOND),hits=hit_defs,
                  sounds=[dict(frame=f,id=i) for f,i in events],audio=audio)
    files["manifest.json"]=(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n").encode()
    out.mkdir(parents=True,exist_ok=True)
    for name,data in files.items(): (out/name).write_bytes(data)


if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("naruto",type=Path);parser.add_argument("output",type=Path)
    args=parser.parse_args();export(args.naruto,args.output)
