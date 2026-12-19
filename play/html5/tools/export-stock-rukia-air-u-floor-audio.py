#!/usr/bin/env python3
"""Privately export shared BVN 3.3 heavy floor #19 audio."""
import argparse
import io
import json
from pathlib import Path
import runpy
import struct
import subprocess
import wave
import zipfile

HERE = Path(__file__).with_name
SWF = runpy.run_path(str(HERE("export-fighter-idle.py")))
KO = runpy.run_path(str(HERE("export-normal-ko-audio.py")))
ROOT = runpy.run_path(str(HERE("export-round-opening-audio.py")))
EFFECT = "4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc"
MP3 = "e2f5980709dd943920166cdde42c60603341b6b56f570e16243d5ab708e14af2"


def export(main, out, ffmpeg):
    need, sha = SWF["require"], SWF["sha"]
    out = KO["private_output"](out)
    raw = main.read_bytes()
    need(sha(raw) == ROOT["MAIN_SHA"], "wrong source main")
    with zipfile.ZipFile(io.BytesIO(raw[526923:526923 + 65699574])) as archive:
        effects = archive.read("assets/effect.swf")
    need(sha(effects) == EFFECT, "wrong original effect SWF")
    items = SWF["load_timeline"](effects)
    KO["verify_classes"](items, {19:"snd_hitfloor_heavy", 280:"xg_hitfllor_heavy", 246:"xg_hitfloor_yan"})
    for id in (280, 246):
        sprite = SWF["definition"](items, 39, id)
        need(not any(k in (15, 89) for k, _ in SWF["tags"](sprite, 4)),
             "unexpected embedded floor cue")
    sound = SWF["definition"](items, 14, 19)
    payload = sound[9:]
    need(sound[2] == 0x2a and struct.unpack_from("<Ih", sound, 3) == (33888, 1671) and
         len(payload) == 6448 and sha(payload) == MP3, "wrong original heavy floor cue")
    pcm = subprocess.run([ffmpeg,"-v","error","-xerror","-f","mp3","-i","pipe:0","-map","0:a:0",
                          "-f","s16le","-c:a","pcm_s16le","pipe:1"], input=payload,
                         capture_output=True, check=True, timeout=30).stdout
    need(len(pcm) == 35712 * 2, "wrong floor native decoded count")
    buf = io.BytesIO()
    with wave.open(buf,"wb") as track:
        track.setparams((1,2,22050,0,"NONE","not compressed"))
        track.writeframes(pcm[1671*2:(1671+33888)*2])
    wav = buf.getvalue()
    data = (json.dumps({"schema":"bvn33-stock-heavy-floor-audio/v1", "effectSha256":EFFECT,
                        "effectSymbol":280, "secondarySilentEffectSymbol":246,
                        "soundId":19, "soundClass":"snd_hitfloor_heavy", "file":"heavy-floor.wav",
                        "sha256":sha(wav), "sourceMp3Sha256":MP3, "byteLength":len(wav),
                        "rate":22050, "channels":1, "pcmFrames":33888, "swfSeekSamples":1671},
                       indent=2) + "\n").encode()
    out.mkdir(mode=0o700,parents=True)
    (out/"heavy-floor.wav").write_bytes(wav)
    (out/"manifest.json").write_bytes(data)
    return sha(data)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("main",type=Path)
    p.add_argument("out",type=Path)
    p.add_argument("--ffmpeg",default="ffmpeg")
    args = p.parse_args()
    print(export(args.main,args.out,args.ffmpeg))
