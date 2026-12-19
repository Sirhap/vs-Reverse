#!/usr/bin/env python3
"""Privately export shared BVN 3.3 ordinary floor #16 audio."""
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
MP3 = "cf158075ad07fb3caf189e48e52db631f7c0cfe7b979c3d9f6159c1c8bbf5030"


def export(main, out, ffmpeg):
    need, sha = SWF["require"], SWF["sha"]
    out = KO["private_output"](out)
    raw = main.read_bytes()
    need(sha(raw) == ROOT["MAIN_SHA"], "wrong source main")
    with zipfile.ZipFile(io.BytesIO(raw[526923:526923 + 65699574])) as archive:
        effects = archive.read("assets/effect.swf")
    need(sha(effects) == EFFECT, "wrong original effect SWF")
    items = SWF["load_timeline"](effects)
    KO["verify_classes"](items, {16:"snd_hitfloor", 543:"XG_hitfloor"})
    for id in (543,):
        sprite = SWF["definition"](items, 39, id)
        need(not any(k in (15, 89) for k, _ in SWF["tags"](sprite, 4)),
             "unexpected embedded floor cue")
    sound = SWF["definition"](items, 14, 16)
    payload = sound[9:]
    need(sound[2] == 0x2a and struct.unpack_from("<Ih", sound, 3) == (26262, 1671) and
         len(payload) == 5200 and sha(payload) == MP3, "wrong original ordinary floor cue")
    pcm = subprocess.run([ffmpeg,"-v","error","-xerror","-f","mp3","-i","pipe:0","-map","0:a:0",
                          "-f","s16le","-c:a","pcm_s16le","pipe:1"], input=payload,
                         capture_output=True, check=True, timeout=30).stdout
    need(len(pcm) == 28800 * 2, "wrong floor native decoded count")
    buf = io.BytesIO()
    with wave.open(buf,"wb") as track:
        track.setparams((1,2,22050,0,"NONE","not compressed"))
        track.writeframes(pcm[1671*2:(1671+26262)*2])
    wav = buf.getvalue()
    data = (json.dumps({"schema":"bvn33-stock-normal-floor-audio/v1", "effectSha256":EFFECT,
                        "effectSymbol":543,
                        "soundId":16, "soundClass":"snd_hitfloor", "file":"normal-floor.wav",
                        "sha256":sha(wav), "sourceMp3Sha256":MP3, "byteLength":len(wav),
                        "rate":22050, "channels":1, "pcmFrames":26262, "swfSeekSamples":1671},
                       indent=2) + "\n").encode()
    out.mkdir(mode=0o700,parents=True)
    (out/"normal-floor.wav").write_bytes(wav)
    (out/"manifest.json").write_bytes(data)
    return sha(data)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("main",type=Path)
    p.add_argument("out",type=Path)
    p.add_argument("--ffmpeg",default="ffmpeg")
    args = p.parse_args()
    print(export(args.main,args.out,args.ffmpeg))
