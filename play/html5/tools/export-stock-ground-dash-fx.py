#!/usr/bin/env python3
"""Extract original BVN 3.3 ordinary ground dash effect #386 and sound #18, offline."""
import argparse
import io
import json
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import wave
import zipfile
import zlib

from PIL import Image

TOOLS = Path(__file__).parent
TITLE = runpy.run_path(str(TOOLS / "export-stock-title-menu.py"))
NARUTO = runpy.run_path(str(TOOLS / "export-naruto-first-j-effects.py"))
KO = runpy.run_path(str(TOOLS / "export-normal-ko-audio.py"))
SWF = NARUTO["swf"]
SHA = SWF.sha
ROOT = 386
SOUND = 18
FIRST = bytes.fromhex("0601006f01c2ea1d15e4964b2c")
MP3 = "531dec82a438e9e1311955e360c7afb977ba25e9a69f402246472dedd519e85d"
WAV = "5505d0d645b40478393b9cbe88e4b0479a5fcae63ba1e08c1df097c9184d1766"


def check(value, reason):
    if not value:
        raise ValueError(reason)


def source(main):
    raw = main.read_bytes()
    check(SHA(raw) == TITLE["MAIN_SHA"], "unrecognized original main SWF")
    with zipfile.ZipFile(io.BytesIO(raw[526923:526923 + 65699574])) as archive:
        data = archive.read("assets/effect.swf")
    check(SHA(data) == NARUTO["EFFECT_SHA"], "unrecognized original effect SWF")
    body = zlib.decompress(data[8:])
    return data, body, list(SWF.tags(body, (5 + 4 * (body[0] >> 3) + 7) // 8 + 4))


def shapes(sprite):
    check(struct.unpack_from("<HH", sprite) == (ROOT, 20), "wrong ground rush timeline")
    frame, positions = 1, []
    for kind, data, *_ in SWF.tags(sprite, 4):
        if kind == 1:
            frame += 1
        elif kind == 26:
            i = len(positions)
            ident = 367 + i * 2
            expected = FIRST if i == 0 else b"\x03\x01\x00" + struct.pack("<H", ident)
            check(frame == i * 2 + 1 and data == expected, "wrong ground rush placement")
            positions.append((frame, ident, FIRST[:3] + struct.pack("<H", ident) + FIRST[5:]))
        else:
            check(kind in (0, 45), "unexpected ground rush timeline event")
    check(frame == 21 and len(positions) == 10, "incomplete ground rush")
    # EffectVO caches F1–19, but EffectView removes before drawing F19.
    return positions[:9]


def audio(out, items, ffmpeg):
    sound, *_ = SWF.definition(items, 14, SOUND)
    payload = sound[9:]
    check(sound[2] == 0x2a and struct.unpack_from("<Ih", sound, 3) == (17952, 1671) and
          len(payload) == 3744 and SHA(payload) == MP3, "wrong original dash sound")
    pcm = subprocess.run([ffmpeg,"-v","error","-xerror","-f","mp3","-i","pipe:0","-map","0:a:0",
                          "-f","s16le","-c:a","pcm_s16le","pipe:1"], input=payload,
                         capture_output=True, check=True, timeout=30).stdout
    check(len(pcm) == 20736 * 2, "wrong native dash PCM count")
    path = out/"dash.wav"
    with wave.open(str(path),"wb") as wav:
        wav.setparams((1,2,22050,0,"NONE","not compressed"))
        wav.writeframes(pcm[1671*2:(1671+17952)*2])
    data = path.read_bytes()
    check(SHA(data) == WAV, "dash WAV pin mismatch")
    return {"file":path.name,"id":SOUND,"channels":1,"sampleRate":22050,"pcmFrames":17952,
            "sourceMp3Sha256":MP3,"seekSamples":1671,"byteLength":len(data),"sha256":WAV}


def art(tmp, out, raw, body, items, jar, placements, start, end, *, symbol=ROOT, filename="dust.png"):
    pics, cells = [], []
    height = 1
    for frame, shape, record in placements:
        x,y,w,h = SWF.affine_bounds(items,[record])
        width,cell_h = int(w),int(h)
        prefix = struct.pack("<HH", symbol, 1)
        clip = prefix + SWF.raw_tag(26,record) + SWF.raw_tag(1) + SWF.raw_tag(0)
        proj = body[:start] + SWF.raw_tag(39,clip) + body[end:]
        swf = tmp/f"dust-{frame}.swf"
        swf.write_bytes(raw[:4]+struct.pack("<I",len(proj)+8)+zlib.compress(proj))
        png = tmp/f"cel-{frame}"
        TITLE["ffdec"](jar,swf,png,f"{symbol}:1",str(symbol),"sprite","png")
        with Image.open(next(png.rglob("*.png"))) as im:
            check(im.mode=="RGBA" and width<=im.width<=width+1 and cell_h<=im.height<=cell_h+1,
                  f"ground dash F{frame} raster bounds differ")
            cel=im.crop((0,0,width,cell_h))
            check(cel.getbbox() is not None, f"blank source ground dash F{frame}")
        pics.append(cel)
        cells.append({"sourceFrame":frame,"shapeId":shape,"sx":1,"sy":height,"width":width,"height":cell_h,
                      "x":x,"y":y,"rgbaSha256":SHA(cel.tobytes())})
        height+=cell_h+2
    atlas=Image.new("RGBA",(max(p.width for p in pics)+2,height))
    for pic, cell in zip(pics,cells,strict=True):
        atlas.paste(pic,(1,cell["sy"]))
    png=out/filename
    atlas.save(png,compress_level=9)
    return {"file":png.name,"width":atlas.width,"height":atlas.height,"sha256":SHA(png.read_bytes()),
            "byteLength":png.stat().st_size,"cells":cells}


def export(main, jar, out, ffmpeg):
    out=KO["private_output"](out)
    check(SHA(jar.read_bytes())==TITLE["FFDEC_SHA"], "wrong offline FFDec")
    raw,body,items=source(main)
    KO["verify_classes"](tuple((k,d) for k,d,*_ in items), {ROOT:"XG_rush",SOUND:"snd_dash_air"})
    sprite,start,end=SWF.definition(items,39,ROOT)
    placements=shapes(sprite)
    out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".stock-ground-dash-",dir=out.parent) as name:
        tmp=Path(name)
        built=tmp/"pack"
        built.mkdir(mode=0o700)
        manifest={"schema":"bvn33-stock-ground-dash-fx/v1","sourceSha256":NARUTO["EFFECT_SHA"],
                  "effect":{"id":ROOT,"name":"XG_rush","sourceFrames":20,"first":1,"last":18,
                            "removeBefore":19,"cache":[i//2 for i in range(18)],
                            "firstAnimateRepeats":True,"blendMode":"normal"},
                  "art":art(tmp,built,raw,body,items,jar,placements,start,end),"sound":audio(built,items,ffmpeg)}
        data=(json.dumps(manifest,indent=2)+"\n").encode()
        (built/"manifest.json").write_bytes(data)
        check(not out.exists() and not out.is_symlink(), "private output already present")
        built.rename(out)
    return SHA(data)


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("main",type=Path)
    p.add_argument("jar",type=Path)
    p.add_argument("out",type=Path)
    p.add_argument("--ffmpeg",default="ffmpeg")
    a=p.parse_args()
    print(export(a.main,a.jar,a.out,a.ffmpeg))
