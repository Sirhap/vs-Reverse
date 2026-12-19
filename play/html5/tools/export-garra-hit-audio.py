#!/usr/bin/env python3
"""Private conditional Gaara Type-5 hit sound only; no guard or root cues."""
import argparse
import json
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import wave
import zipfile

SOURCE=runpy.run_path(str(Path(__file__).with_name("export-garra-audio.py")))
SWF=SOURCE["SWF"]
EFFECT=SOURCE["EFFECT"]
MP3_SHA="eeb9f32c44fb496becf4eced420414a075d4f6a4a12bdc3797bb00d223f6ae68"
MPEG_SHA="e45511684e8dddbd9291e7cf229e9ed82842fb777fffab7ca369726090415bff"
PCM_SHA="aed348f154494f8d55a3f135326eadc0696f5cad77b81e8ad0663c0b8ca2e82c"
WAV_SHA="21d190ea86e830bdd1ea6cdce6af6daa9f2f82c2f235c8b65395efee1d6dbb60"
TRAILER=bytes.fromhex("ff031c000000f8")


def export(original, output, ffmpeg="ffmpeg"):
    output=SOURCE["ARCHIVE"]["AUDIO"]["private_output"](output)
    items=SWF["load_timeline"](SOURCE["original_members"](original)[EFFECT])
    SOURCE["ARCHIVE"]["AUDIO"]["verify_classes"](items,{6:"snd_mfdjx",679:"XG_mfdjx",26:"snd_defx",663:"XG_mffyx"})
    sprite=SWF["definition"](items,39,679)
    if SOURCE["audio_timeline"](SWF["tags"](sprite,4))!=(17,()):
        raise ValueError("expected the independent, non-embedded Type-5 hit effect sound")
    tag=SWF["definition"](items,14,6)
    payload=tag[9:]
    if (tag[2]!=0x26 or struct.unpack_from("<Ih",tag,3)!=(9216,0) or len(payload)!=1671
            or SWF["sha"](payload)!=MP3_SHA or payload[-7:]!=TRAILER or SWF["sha"](payload[:-7])!=MPEG_SHA):
        raise ValueError("canonical #6 DefinitionSound differs")
    pcm=subprocess.run([ffmpeg,"-v","error","-xerror","-f","mp3","-i","pipe:0","-map","0:a:0",
                        "-f","s16le","-c:a","pcm_s16le","pipe:1"],input=payload[:-7],capture_output=True,
                       check=True,timeout=30).stdout
    if len(pcm)!=18432 or SWF["sha"](pcm)!=PCM_SHA:
        raise ValueError("canonical #6 native PCM differs")
    output.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".garra-hit-audio-",dir=output.parent) as name:
        out=Path(name)/"pack"
        out.mkdir(mode=0o700)
        file=out/"garra-type5-hit.wav"
        with wave.open(str(file),"wb") as track:
            track.setparams((1,2,11025,0,"NONE","not compressed"))
            track.writeframes(pcm)
        if SWF["sha"](file.read_bytes())!=WAV_SHA:
            raise ValueError("canonical #6 WAV differs")
        manifest={"schema":"bvn33-garra-type5-hit-audio/v1","source":"assets/effect.swf",
                  "effectSha256":SOURCE["SOURCES"][EFFECT][1],"effectClass":"XG_mfdjx","effectSymbol":679,
                  "soundId":6,"soundClass":"snd_mfdjx","mimeType":"audio/wav","file":file.name,
                  "rate":11025,"channels":1,"pcmFrames":9216,"seekSamples":0,"byteLength":file.stat().st_size,
                  "rawMp3Sha256":MP3_SHA,"nativePcmSha256":PCM_SHA,"sha256":WAV_SHA,
                  "removedNonMpegSuffixHex":TRAILER.hex(),"trigger":{"kind":"successful-nonlethal-standing-hit",
                  "assist":"garra","attacker":"atmmc","hitId":"atm1","hitType":5,"childFrames":[7,8,9],
                  "freezeMs":400,"defaultVolume":0.7},"excludedGuard":{"effectSymbol":663,"soundId":26}}
        (out/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf8")
        if output.exists() or output.is_symlink():
            raise ValueError("destination appeared during export")
        out.rename(output)


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("canonical_main",type=Path)
    parser.add_argument("--output",required=True,type=Path)
    parser.add_argument("--ffmpeg",default="ffmpeg")
    args=parser.parse_args()
    try:
        export(args.canonical_main,args.output,args.ffmpeg)
    except (OSError,ValueError,zipfile.BadZipFile,struct.error,subprocess.SubprocessError) as exc:
        parser.exit(1,f"Gaara Type-5 hit audio export refused: {exc}\n")
    print("Exported private canonical #6 Gaara Type-5 hit cue.")
