#!/usr/bin/env python3
"""Export the pinned first-form Rukia grounded Down+J art and complete timeline sounds."""
import argparse
import io
import json
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import wave

from PIL import Image

AIR = runpy.run_path(str(Path(__file__).with_name("export-stock-rukia-air-u.py")))
BASE, TITLE, J, W = (AIR[key] for key in ("BASE", "TITLE", "J", "W"))
need, sha = W["require"], W["sha"]
ART_PIN = "95bac131b06f0dea57005cc487fd8b8c4d75b749d3080adf8fb7d487f85e5dc3"
AUDIO_PIN = "9a4c19056fa9dbbd247ddf4688eb82ed25fb78361aaad93502a9973881d955e7"
MATRIX = (65536, 0, 0, 65536, -1398, -1323)
MARKER = (57503, 0, 0, 89295, -124, -655)
SHAPES = (149,149,151,151,151,151,154,None,None,None,154,156,158,158,160,160,
          162,162,164,164,166,166,168,168,170,170,172,172,174,174)
SOUNDS = (
    (254,152,47,44100,2,18432,0,"cead78d27fb0698b38619724c4270bf357130532003afe7c3c7d59d63edd5762"),
    (262,82,42,22050,1,12691,1633,"f1a6eb58546d7139ad2233080554e483ac91eb99a6d21c617a75bc4a633aa3a6"),
)


def verify(raw, root):
    need(sha(raw) == BASE["SOURCE_SHA"] and
         W["frame_states"](root, 2)[1][1] == {1:(499,BASE["OUTER"],"mc")}, "wrong source/form")
    records = list(W["tags"](W["definition"](root,39,499),4))
    states = J["tracked_frames"](records,set(range(251,282)))
    frame, sounds, matrix = 1, [], None
    for kind, data in records:
        if kind == 1:
            frame += 1
        elif 251 <= frame <= 280 and kind in (15,89):
            sounds.append((frame,kind,data.hex()))
        elif frame == 251 and kind == 26 and W["u16"](data,1) == 23:
            value, end = W["matrix"](data,5)
            need(value == MATRIX and end == len(data), "wrong placement matrix")
            matrix = data[5:end]
    need(matrix and sounds == [(254,15,"980000"),(262,15,"520000")], "wrong StartSound")
    identity = J["COLOR_IDENTITY"]
    for f, shape in enumerate(SHAPES,251):
        label, slots = states[f]
        visible = {23} if shape else set()
        body = set() if 257 <= f <= 261 else {28}
        hit = {24} if f in (266,267) else set()
        need(label == ("砍技1" if f == 251 else None) and
             set(slots) == {1} | visible | body | hit, f"unexpected depth F{f}")
        need(slots[1][2] == "AImain" and (not body or slots[28] == (5,BASE["BODY_MATRIX"],"bdmn",identity)),
             f"wrong body at F{f}")
        if hit:
            need(slots[24] == (5,MARKER,"kj1atm",identity), f"wrong hit marker F{f}")
        if shape:
            need(slots[23] == (shape,MATRIX,None,identity), f"wrong visible placement F{f}")
    return matrix


def art_files(raw, jar, scratch, matrix):
    placements = [(23,shape) for shape in SHAPES if shape]
    rasterize = AIR["rasterize"]
    rows = rasterize(raw,jar,scratch,"sequence",matrix,placements)
    samples = []
    for f in (251,257,261,266,267,280):
        shape = SHAPES[f-251]
        _,origin,image = next(row for row in rows if row[0] == shape)
        _,solo,single = rasterize(raw,jar,scratch,f"isolated-{f}",matrix,[(23,shape)])[0]
        delta = tuple(round(solo[k]-origin[k],8) for k in (0,1))
        need(all(x.is_integer() for x in delta), f"unexpected fractional registration F{f}")
        aligned = Image.new("RGBA",image.size)
        aligned.paste(single,tuple(-int(x) for x in delta))
        need(aligned.tobytes() == image.tobytes(), f"isolated pose differs F{f}")
        samples.append({"frame":f,"delta":delta,"rgbaSha256":sha(image.tobytes())})
    cells, origins = {}, {}
    for shape,origin,image in rows:
        if shape in cells:
            need(cells[shape][2] == image.tobytes() and origins[shape] == origin, "bad hold")
        else:
            cells[shape] = (image.width,image.height,image.tobytes(),None,(0,0))
            origins[shape] = origin
    png,width,height,rects = W["build_atlas"](cells)
    layout = []
    for f,shape in enumerate(SHAPES,251):
        if shape is None:
            layout.append(dict(frame=f,visible=False))
            continue
        sx,sy,sw,sh = rects[shape]
        ox,oy = origins[shape]
        layout.append(dict(frame=f,visible=True,shape=shape,depth=23,sx=sx,sy=sy,sw=sw,sh=sh,
                           x=round(-.55-ox,8),y=round(-23.7-oy,8),width=sw,height=sh))
    source = dict(sha256=sha(raw),outerFrame=2,actorId=499,outerMatrix=BASE["OUTER"],label="砍技1",
                  start=251,last=280,idleCallback=281,noBody=list(range(257,262)),
                  marker=dict(frames=[266,267],name="kj1atm",symbol=5,depth=24,matrix=MARKER),
                  rasterizer="FFDec 26.6.0 source reconstruction, not Adobe BitmapData parity",
                  isolatedComparisons=samples)
    asset = dict(path="stock-rukia-down-j/rukia.png",sha256=sha(png),width=width,height=height)
    return {"rukia.png":png}, dict(schema="bvn33-stock-rukia-down-j/v1",source=source,asset=asset,layout=layout)


def sound_files(root, ffmpeg):
    cues, files = [], {}
    for f,n,flags,rate,channels,count,seek,pin in SOUNDS:
        sound = W["definition"](root,14,n)
        payload = sound[9:]
        need(sound[2] == flags and struct.unpack_from("<Ih",sound,3) == (count,seek) and
             sha(payload) == pin, f"wrong source sound #{n}")
        pcm = subprocess.run([ffmpeg,"-v","error","-xerror","-f","mp3","-i","pipe:0",
                              "-c:a","pcm_s16le","-f","s16le","pipe:1"],
                             input=payload,capture_output=True,check=True,timeout=30).stdout
        total = len(pcm)//(channels*2)
        need(seek+count <= total, f"truncated #{n}")
        out = io.BytesIO()
        with wave.open(out,"wb") as w:
            w.setparams((channels,2,rate,0,"NONE","not compressed"))
            w.writeframes(pcm[seek*channels*2:(seek+count)*channels*2])
        file = f"rukia-down-j-{n}.wav"
        wav = files[file] = out.getvalue()
        # Unlike neutral U's #82, Down+J's verified StartSound above has no InPoint.
        cues.append(dict(actorFrame=f,soundId=n,file=file,rate=rate,channels=channels,sourcePCMFrames=count,
                         pcmFrames=count,decodedPCMFrames=total,swfSeekSamples=seek,startSoundInPoint44=0,
                         sourceMp3Sha256=pin,sha256=sha(wav),byteLength=len(wav)))
    return files, dict(schema="bvn33-stock-rukia-down-j-audio/v1",
                       source=dict(sha256=BASE["SOURCE_SHA"],outerFrame=2,actorId=499),startSounds=cues)


def export(main, jar, dest, ffmpeg):
    dest = dest.resolve()
    need(not dest.exists() and not dest.is_relative_to(Path(__file__).resolve().parents[3]), "new private output required")
    raw = BASE["get_source"](main)
    root = W["load_timeline"](raw)
    matrix = verify(raw,root)
    need(sha(jar.read_bytes()) == TITLE["FFDEC_SHA"], "wrong FFDec build")
    with tempfile.TemporaryDirectory() as scratch:
        art = art_files(raw,jar,Path(scratch),matrix)
    packs = [("stock-rukia-down-j",ART_PIN,art),("stock-rukia-down-j-audio",AUDIO_PIN,sound_files(root,ffmpeg))]
    # Compare both manifests before creating output; this includes hashes of every pixel and PCM file.
    for name,pin,(files,meta) in packs:
        encoded = (json.dumps(meta,indent=2,ensure_ascii=False)+"\n").encode()
        need(sha(encoded) == pin, f"noncanonical output: {name}")
        files["manifest.json"] = encoded
    dest.mkdir(mode=0o700,parents=True)
    for name,pin,(files,_) in packs:
        target = dest/name
        target.mkdir(mode=0o700)
        for path,data in files.items():
            (target/path).write_bytes(data)
        print(f"{name}: {pin}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main",type=Path)
    parser.add_argument("ffdec",type=Path)
    parser.add_argument("out",type=Path)
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    export(args.main,args.ffdec,args.out,args.ffmpeg)
