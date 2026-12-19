#!/usr/bin/env python3
"""Export authentic shared type-3 impact and Naruto hurt voice, privately."""
import argparse
import io
import json
from pathlib import Path
import re
import runpy
import struct
import subprocess
import wave
import zipfile

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
FIGHTER = runpy.run_path(str(HERE / "export-fighter-idle.py"))
KO = runpy.run_path(str(HERE / "export-normal-ko-audio.py"))
ROOT = runpy.run_path(str(HERE / "export-round-opening-audio.py"))
NARUTO_SHA = "73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad"
EFFECT_SHA = "4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc"
need, sha = FIGHTER["require"], FIGHTER["sha"]
CUES = (
    ("impact", "assets/effect.swf", EFFECT_SHA, 9, "snd_hit_heavy", 0x26, 11025, 8064, 1463,
     "3126f97c97fc540fe8f1035a7e6a975b846a1fef1da561815d973690142106dc"),
    ("naruto-hurt", "assets/fighter/naruto.swf", NARUTO_SHA, 1, "snd_hurt1", 0x2a, 22050, 10944, 1985,
     "4238dc9588cfa0af6d757066dab90602146533cfb8fbd8c021f9be0328e8032d"),
)


def verify_voice_registration(items):
    script = (REPO / "decompiled/fighters/naruto/scripts/naruto_fla/MainTimeline.as").read_text(encoding="utf-8")
    f2 = re.findall(r"function frame2\(\)\s*:\s*\*\s*\{(.*?)(?=\n\s*internal function frame3\()", script, re.S)
    need(len(f2) == 1 and re.findall(r"defineHurtSound\(([^)]*)\);", f2[0]) == ["snd_hurt1"],
         "first-form Naruto must register ordinary snd_hurt1")
    outer = FIGHTER["frame_states"](items, 2)[1][1]
    need(set(outer) == {1} and (outer[1][0], outer[1][2]) == (737, "mc"), "wrong Naruto outer frame")


def export(main, out, ffmpeg):
    out = KO["private_output"](out)
    raw = main.read_bytes()
    need(sha(raw) == ROOT["MAIN_SHA"], "wrong BVN 3.3 SWF")
    rows, files = {}, []
    with zipfile.ZipFile(io.BytesIO(raw[526923:526923 + 65699574])) as archive:
        for key, member, source_sha, ident, sound_class, flags, rate, frames, size, digest in CUES:
            source = archive.read(member)
            need(sha(source) == source_sha, "wrong canonical source member")
            items = FIGHTER["load_timeline"](source)
            KO["verify_classes"](items, {ident: sound_class})
            if key == "naruto-hurt":
                verify_voice_registration(items)
            sound = FIGHTER["definition"](items, 14, ident)
            payload = sound[9:]
            need(sound[2] == flags and struct.unpack_from("<Ih", sound, 3) == (frames, 0)
                 and len(payload) == size and sha(payload) == digest, "wrong source sound")
            if key == "impact":
                # The pinned DefineSound includes seven non-MPEG trailer bytes.
                end = 14 * 104
                need(payload[end:] == bytes.fromhex("ff030c00000013") and
                     all(payload[i:i+4] == bytes.fromhex("ffe320c0") for i in range(0, end, 104)),
                     "unexpected heavy-effect MP3 framing")
                payload = payload[:end]
            pcm = subprocess.run([ffmpeg, "-v", "error", "-xerror", "-f", "mp3", "-i", "pipe:0",
                                  "-map", "0:a:0",
                                  "-c:a", "pcm_s16le", "-f", "s16le", "pipe:1"],
                                 input=payload, capture_output=True, check=True, timeout=30).stdout
            need(len(pcm) == 2 * frames, f"wrong decoded frame count ({key}: {len(pcm)//2})")
            buf = io.BytesIO()
            with wave.open(buf, "wb") as wav:
                wav.setparams((1, 2, rate, 0, "NONE", "not compressed"))
                wav.writeframes(pcm)
            wav = buf.getvalue()
            file = key + ".wav"
            files.append((file, wav))
            rows[key] = {"file": file, "soundId": ident, "soundClass": sound_class,
                         "rate": rate, "channels": 1, "pcmFrames": frames, "swfSeekSamples": 0,
                         "sourceSha256": source_sha, "sourceMp3Sha256": digest,
                         "byteLength": len(wav), "sha256": sha(wav)}
    data = (json.dumps({"schema": "bvn33-stock-type3-impact-audio/v1", "sources": rows,
                        "voice": {"fighter": "naruto", "outerFrame": 2, "actorId": 737,
                                  "type": 0, "hurtType": 0, "requiresLiving": True,
                                  "probability": 0.5, "blocksWhileVoicePlaying": True,
                                  "drawBeforeEffectRandomRotation": True,
                                  "volume": "actor-construction-configured-sound-volume"}}, indent=2) + "\n").encode()
    out.mkdir(mode=0o700, parents=True)
    for name, file in files:
        (out / name).write_bytes(file)
    (out / "manifest.json").write_bytes(data)
    return sha(data)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("main", type=Path)
    p.add_argument("out", type=Path)
    p.add_argument("--ffmpeg", default="ffmpeg")
    args = p.parse_args()
    print(export(args.main, args.out, args.ffmpeg))
