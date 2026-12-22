#!/usr/bin/env python3
"""Export only first-form #499 grounded Down+U from pinned SWF and FFDec inputs."""
import argparse
import io
import json
import subprocess
import wave
from pathlib import Path
import runpy
import struct


raster = runpy.run_path(str(Path(__file__).with_name("rukia_ground_skill_art.py")))
AIR, registered_atlas = raster["AIR"], raster["registered_atlas"]
BASE, TITLE, W, J = (AIR[k] for k in ("BASE", "TITLE", "W", "J"))
need, sha = W["require"], W["sha"]
MATRIX = (65536, 0, 0, 65536, -525, -685)
MARKERS = {f: (53092, 0, 0, 85536, -224, -618) for f in (404, 405)}
CONTROLS = (385, 388, 391, 401, 402, 404, 405, 408, 416)
PIN = "3af734d76d29d74f404276020011a094a4a7e7b0f35896f1af60587d486c9e1d"
AUDIO_PIN = "debd06c1d5f050092ee11460da39071ab7e02b668023cf559e5ecb8a50c58fec"


def trace(root, records):
    need(W["frame_states"](root, 2)[1][1] == {1: (499, BASE["OUTER"], "mc")}, "wrong Rukia form")
    states = J["tracked_frames"](records, set(range(385, 417)))
    matrix = None
    cues = []
    frame = 1
    for kind, data in records:
        if kind == 1:
            frame += 1
        elif kind in (15, 89):
            if 385 <= frame <= 416:
                cues.append((frame, kind, data.hex()))
        elif frame == 385 and kind == 26 and W["u16"](data, 1) == 23:
            m, end = W["matrix"](data, 5)
            need(data[0] & 6 == 6 and m == MATRIX and end == len(data), "bad actor placement")
            matrix = data[5:end]
    need(matrix and cues == [(387, 15, "de0000"), (402, 15, "e50000")], "wrong original Down+U StartSound")
    layouts = {}
    identity = J["COLOR_IDENTITY"]
    for frame, (label, slots) in states.items():
        visible = tuple((depth, slots[depth][0]) for depth in (23, 24) if depth in slots and slots[depth][0] != 5)
        need(visible and label == ("招2" if frame == 385 else None), "wrong label")
        need(set(slots) == {1, 28} | {d for d, _ in visible} | ({24} if frame in MARKERS else set()) and
             slots[28] == (5, BASE["BODY_MATRIX"], "bdmn", identity), "wrong display layers")
        for depth, symbol in visible:
            need(slots[depth] == (symbol, MATRIX, None, identity), "wrong visible placement")
        if frame in MARKERS:
            need(slots[24] == (5, MARKERS[frame], "zh2atm", identity), "wrong attack marker")
        layouts[frame] = visible
    return matrix, cues, layouts


def export(main, jar, dest, ffmpeg):
    dest = dest.resolve()
    need(not dest.exists() and not dest.is_relative_to(Path(__file__).resolve().parents[3]), "new private output required")
    raw = BASE["get_source"](main)
    need(sha(raw) == BASE["SOURCE_SHA"] and sha(jar.read_bytes()) == TITLE["FFDEC_SHA"], "wrong source or FFDec")
    root = W["load_timeline"](raw)
    records = list(W["tags"](W["definition"](root, 39, 499), 4))
    matrix, cues, layouts = trace(root, records)
    png, width, height, frames, checks = registered_atlas(raw, jar, records, layouts, matrix, CONTROLS)
    meta = dict(schema="bvn33-stock-rukia-down-u/v1", source=dict(sha256=sha(raw), actor=499, outerFrame=2,
                label="招2", sourceFrames=[385, 416], end=408, idle=417, visibleMatrix=MATRIX, markers=MARKERS, cues=cues,
                controls=checks, raster="FFDec 26.6.0 (not Adobe BitmapData parity)"),
                art=dict(file="rukia.png", width=width, height=height, sha256=sha(png)), frames=frames)
    encoded = (json.dumps(meta, ensure_ascii=False, indent=2) + "\n").encode()
    need(sha(encoded) == PIN, "noncanonical Down+U resource")
    sounds = export_audio(root, sha(raw), ffmpeg)
    art = dest / "stock-rukia-down-u"
    art.mkdir(mode=0o700, parents=True)
    (art / "rukia.png").write_bytes(png)
    (art / "manifest.json").write_bytes(encoded)
    sound_dir = dest / "stock-rukia-down-u-audio"
    sound_dir.mkdir(mode=0o700)
    for name, data in sounds.items():
        (sound_dir/name).write_bytes(data)
    print(f"stock-rukia-down-u-audio: {AUDIO_PIN}")
    print(f"stock-rukia-down-u: {PIN} ({len(checks)} independently registered frames)")


def export_audio(root, source, ffmpeg):
    cues, files = [], {}
    specs = ((387,222,47,44100,2,28800,0,"cdd236e5f717c489949f689b841f51885de9f9baa411e33e100d60d7f8e90c06"),
             (402,229,42,22050,1,31552,1633,"2fe4b10b7370ab21f2fce9b2f345d752933a23c145d7ce807a6e3f604bdc3242"))
    for f,symbol,flags,rate,ch,length,skip,pin in specs:
        d=W["definition"](root,14,symbol)
        mp3=d[9:]
        need(d[2]==flags and struct.unpack_from("<Ih",d,3)==(length,skip) and sha(mp3)==pin, "wrong original DefineSound")
        pcm=subprocess.run([ffmpeg,"-v","error","-xerror","-f","mp3","-i","pipe:0","-c:a","pcm_s16le","-f","s16le","pipe:1"],
                           input=mp3,capture_output=True,check=True,timeout=30).stdout
        need(len(pcm)>=(length+skip)*ch*2, "truncated sound")
        out=io.BytesIO()
        with wave.open(out,"wb") as wav:
            wav.setparams((ch,2,rate,0,"NONE","not compressed"))
            wav.writeframes(pcm[skip*ch*2:(skip+length)*ch*2])
        buf=out.getvalue()
        name=f"rukia-down-u-{symbol}.wav"
        files[name]=buf
        cues.append(dict(frame=f,soundId=symbol,flags=flags,file=name,rate=rate,channels=ch,sourceFrames=length,
                         pcmFrames=length,decodedFrames=len(pcm)//(ch*2),seekSamples=skip,startSoundInPoint44=0,
                         sourceMp3Sha256=pin,bytes=len(buf),sha256=sha(buf)))
    meta=dict(schema="bvn33-stock-rukia-down-u-audio/v1",actor=499,sourceSha256=source,cues=cues)
    encoded=(json.dumps(meta,indent=2)+"\n").encode()
    need(sha(encoded)==AUDIO_PIN,"noncanonical Down+U audio")
    files["manifest.json"]=encoded
    return files


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ("main", "ffdec", "out"):
        parser.add_argument(key, type=Path)
    parser.add_argument("--ffmpeg",default="ffmpeg")
    args = parser.parse_args()
    export(args.main, args.ffdec, args.out, args.ffmpeg)
