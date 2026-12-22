#!/usr/bin/env python3
"""Reproduce EffectModel's type-11 (CATCH) from verified assets/effect.swf."""
import argparse
import io
import json
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import wave
import zlib

from PIL import Image

FX = runpy.run_path(str(Path(__file__).with_name("export-stock-light-magic-hit-effects.py")))
S, N, T = FX["SWF"], FX["NORMAL"], FX["TITLE"]
SHA = "cd96997dc33127ece802c506599c0db921fe52317868714f57924450d00a7818"
SOUND = "4a6f9d053775dbe78f5acf1b7fe24e13fe1487f4ae715c070bf27afea8f06510"
REPS = (1, 3, 5, 7, 9)


def need(ok, why):
    if not ok:
        raise ValueError(why)


def export(effect, jar, dest, ffmpeg):
    dest = dest.resolve()
    need(not dest.exists() and not dest.is_relative_to(Path(__file__).resolve().parents[3]), "new private output required")
    raw, body, items = N["read_source"](effect, N["EFFECT_SHA"])
    need(S.sha(jar.read_bytes()) == T["FFDEC_SHA"] and
         N["find_class"](items, 397) == "xg_catch_hit" and N["find_class"](items, 25) == "snd_hit_cache",
         "wrong original FFDec build or class")
    sprite, start, end = S.definition(items, 39, 397)
    need(S.sha(sprite) == SHA and struct.unpack_from("<HH", sprite) == (397, 11), "wrong #397 clip")
    frame, place, cells = 1, None, []
    for kind, payload, *_ in S.tags(sprite, 4):
        if kind == 26 and frame == 1:
            need(payload.hex() == "0601008401c1a7dda7dccae1b100", "bad placement")
            place = payload
        elif kind == 26:
            need(frame in REPS and place and len(payload) == 5 and payload[:3] == b"\x03\x01\x00", "bad update")
            place = place[:3] + payload[3:] + place[5:]
        elif kind == 28:
            need(frame == 11 and payload == b"\x01\x00", "wrong terminal removal")
            place = None
        elif kind == 1:
            if frame <= 10:
                need(S.u16(place,3) == 388 + 2*((frame-1)//2), "unexpected effect cel")
                if frame in REPS:
                    cells.append(place)
            else:
                need(not place, "F11 is blank")
            frame += 1
        else:
            need(kind in (0,45), "embedded action or sound not admitted")
    need(frame == 12 and len(cells) == 5, "incomplete clip")
    atlas = Image.new("RGBA", (134, 630))
    rows = []
    with tempfile.TemporaryDirectory() as tmp:
        scratch = Path(tmp)
        # Full #397 is also rendered unmodified. All visible cells have the same
        # bounds; this is an independent pixel control for each static projection.
        T["ffdec"](jar, effect, scratch/"whole", "397:1-10", "397", "sprite", "png")
        for i,(f,record) in enumerate(zip(REPS,cells,strict=True)):
            x,y,w,h = S.affine_bounds(items,[record])
            need((x,y,int(w),int(h)) == (-65.55,-63.2,132,124), "unexpected bitmap registration")
            clip = struct.pack("<HH",397,1)+S.raw_tag(26,record)+S.raw_tag(1)+S.raw_tag(0)
            data = body[:start]+S.raw_tag(39,clip)+body[end:]
            single = scratch/f"frame-{f}.swf"
            single.write_bytes(raw[:4]+struct.pack("<I",len(data)+8)+zlib.compress(data))
            target = scratch/f"frame-{f}"
            T["ffdec"](jar,single,target,"397:1","397","sprite","png")
            with Image.open(next(target.rglob("1.png"))) as a, Image.open(next((scratch/"whole").rglob(f"{f}.png"))) as b:
                a,b = a.convert("RGBA"),b.convert("RGBA")
                need(a.size==b.size and a.tobytes()==b.tobytes() and a.size==(133,125),f"F{f} isolated source pixels differ")
                cell=a.crop((0,0,132,124))
            sy=1+126*i
            atlas.paste(cell,(1,sy))
            rows.append(dict(frame=f,shape=S.u16(record,3),sx=1,sy=sy,sw=132,sh=124,x=x,y=y,
                             rgbaSha256=S.sha(cell.tobytes())))
    sound,*_ = S.definition(items,14,25)
    need(sound[2]==0x2a and struct.unpack_from("<Ih",sound,3)==(5344,1671) and S.sha(sound[9:])==SOUND,"wrong #25 MP3")
    pcm=subprocess.run([ffmpeg,"-v","error","-xerror","-f","mp3","-i","pipe:0","-c:a","pcm_s16le","-f","s16le","pipe:1"],
                       input=sound[9:],capture_output=True,check=True,timeout=30).stdout
    need(len(pcm)==8064*2,"wrong PCM length")
    wb=io.BytesIO()
    with wave.open(wb,"wb") as out:
        out.setparams((1,2,22050,0,"NONE","not compressed"));out.writeframes(pcm[1671*2:(1671+5344)*2])
    wav=wb.getvalue();img=io.BytesIO();atlas.save(img,"PNG",compress_level=9);png=img.getvalue()
    meta=dict(schema="bvn33-stock-catch-hit/v1",sourceSha256=N["EFFECT_SHA"],symbol=397,symbolClass="xg_catch_hit",
              sourceFrames=11,cacheFrames=10,firstRepeat=True,removeAtCallback=10,blendMode="normal",freezeMs=400,
              cells=rows,art=dict(file="catch-hit.png",width=134,height=630,sha256=S.sha(png)),
              sound=dict(file="catch-hit.wav",id=25,symbolClass="snd_hit_cache",rate=22050,channels=1,pcmFrames=5344,
                         decodedFrames=8064,seekSamples=1671,sourceMp3Sha256=SOUND,sha256=S.sha(wav)))
    encoded=(json.dumps(meta,indent=2)+"\n").encode()
    need(S.sha(encoded)=="ae6ef37d60dddb03beaa3f654a4d5f492715ced264824e9b1a56c3a412e223ce","noncanonical #397/#25 output")
    dest.mkdir(mode=0o700,parents=True)
    for name,buf in (("manifest.json",encoded),("catch-hit.png",png),("catch-hit.wav",wav)):
        (dest/name).write_bytes(buf);print(name,S.sha(buf))


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    for name in ("effect","ffdec","out"):
        parser.add_argument(name,type=Path)
    parser.add_argument("--ffmpeg",default="ffmpeg")
    args=parser.parse_args()
    export(args.effect,args.ffdec,args.out,args.ffmpeg)
