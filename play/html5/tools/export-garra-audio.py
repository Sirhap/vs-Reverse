#!/usr/bin/env python3
"""Privately export native cues of original BVN 3.3 Gaara assist (garra)."""
import argparse
import io
import json
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import wave
import xml.etree.ElementTree as ET
import zipfile

SWF = runpy.run_path(str(Path(__file__).with_name("export-fighter-idle.py")))
ARCHIVE = runpy.run_path(str(Path(__file__).with_name("export-loading-audio.py")))
SHA = SWF["sha"]
GAARA = "assets/fighter/fz/gaara.swf"
EFFECT = "assets/effect.swf"
ASSIST = "assets/config/assist.xml"
SOURCES = {
    GAARA:(44138,"505853112b576cfb3d13c0d49018d4c4ecceb197fda268151adb2ebfc047d3df"),
    EFFECT:(5195297,"4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc"),
    ASSIST:(7759,"1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51"),
}
STARTS = ((43,15,bytes.fromhex("1b0000")),(47,15,bytes.fromhex("350000")))
# key, source, id, flags, rate, declared frames, seek, fully decoded frames,
# encoded bytes, encoded digest, PCM digest, WAV digest, non-frame trailer.
CUES = (
    ("root-43",GAARA,27,0x2A,22050,11520,0,11520,2090,
     "2bff255998c7a222b8cfd3ee4020f416b1046a9e95d6a630504ebbc9561e44ad",
     "2375dea9539fd8ee3c3802d8cca30f796947200cf7f69b7a37eeae9b0e3e0678",
     "ae65aa4d608f9a8c50474d70fd0895a6d69f636e0d7eb490cb02585c29858b84",b""),
    ("root-47",GAARA,53,0x26,11025,4130,1661,6912,1248,
     "70f2a806345bd1e6145c5c5ef8b9ab49f8ed90a8bb464ccc26a30fadaf29fcd8",
     "753935ff84d69706c969856e60a520110ec191654962a29ebc2f07b176d55c06",
     "7ed74f9a230c074178da260aa2240fa34bf37cf16850c65c2770106d4f16fd2a",b""),
    ("portal",EFFECT,10,0x2A,22050,8992,1671,11520,2080,
     "8ed79d5bb0561118cfcbf6e3dfd0593f6e9275ea2dd5829f6d490dc0d391e14a",
     "a57b40f1bd729831a77f3ed897b026dfdad4e95e3b45cfabe41a5d8b38420ba1",
     "254a03ae1be2b6c1c87348e16a8a4de71b54316926bd24e8d6e16f9a6f745949",b""),
    ("bisha",EFFECT,8,0x26,11025,13248,0,13248,2399,
     "e2ccaad9346647210e78085f75becafb114e4271e8d16fc3a4cc92fef6cc963d",
     "3aa1a1375d5b795dab14e32fbba4f4ace2da8182835ce495cb92dd9d33f76c94",
     "3fd08b8a398f8410854e3c17ed530a8afda10b30e484e2ad4e5eaeb18e502740",bytes.fromhex("ff03140000001e")),
)
TRIGGERS = {
    "root-43": [{"event":"root-start-sound","rootFrame":43,"startSoundHex":"1b0000"}],
    "root-47": [{"event":"root-start-sound","rootFrame":47,"startSoundHex":"350000"}],
    "portal": [{"event":"portal-enter","rootFrame":2,"beforeRootPlayback":True,"effectSymbol":776},
               {"event":"portal-finish","rootFrame":84,"beforeRemoval":True,"effectSymbol":776}],
    "bisha": [{"event":"bisha-start","rootFrame":16,"super":False,"effectSymbol":842}],
}


def original_members(path):
    raw = path.read_bytes()
    if SHA(raw) != ARCHIVE["MAIN"]:
        raise ValueError("expected exact original main source")
    start,size = ARCHIVE["ZIP_OFFSET"],ARCHIVE["ZIP_BYTES"]
    embedded = raw[start:start+size]
    if len(embedded) != size or SHA(embedded) != ARCHIVE["ZIP_SHA"]:
        raise ValueError("expected exact original embedded ZIP")
    members = {}
    with zipfile.ZipFile(io.BytesIO(embedded)) as original:
        for name,(length,digest) in SOURCES.items():
            if original.namelist().count(name)!=1 or original.getinfo(name).file_size!=length:
                raise ValueError("unexpected source registration")
            members[name] = original.read(name)
            if SHA(members[name]) != digest:
                raise ValueError("source asset digest differs")
    entries = [el for el in ET.fromstring(members[ASSIST]).iter("fighter") if el.get("id")=="garra"]
    if len(entries)!=1 or entries[0].get("comic_type")!="1" or entries[0].find("file").get("url")!=GAARA:
        raise ValueError("garra is not the original Naruto-family assist")
    return members


def audio_timeline(tags):
    frame, sounds = 1, []
    for kind,body in tags:
        if kind == 1:
            frame += 1
        if kind in (15,89):
            sounds.append((frame,kind,body))
    return frame-1,tuple(sounds)


def verify_timeline(members):
    pair = {id_:SWF["load_timeline"](members[id_]) for id_ in (GAARA,EFFECT)}
    gaara,effect = pair[GAARA],pair[EFFECT]
    if audio_timeline(gaara)!=(85,STARTS):
        raise ValueError("Gaara assist root sounds changed")
    if any(audio_timeline(SWF["tags"](sprite,4))[1] for kind,sprite in gaara if kind==39):
        raise ValueError("unexpected nested assist sound")
    expected={8:"snd_bs",10:"snd_fz",776:"XG_fz_naruto_mc",842:"XG_bs"}
    ARCHIVE["AUDIO"]["verify_classes"](effect,expected)
    if any(audio_timeline(SWF["tags"](SWF["definition"](effect,39,symbol),4))[1] for symbol in (776,842)):
        raise ValueError("shared effect cues come from EffectView, not nested audio")
    return pair


def write_cue(directory, spec, movies, ffmpeg):
    key,source,id_,flags,rate,count,seek,decoded,size,mp3_sha,pcm_sha,wav_sha,trailer = spec
    tag=SWF["definition"](movies[source],14,id_)
    mp3=tag[9:]
    if (tag[2]!=flags or struct.unpack_from("<Ih",tag,3)!=(count,seek)
            or len(mp3)!=size or SHA(mp3)!=mp3_sha or not mp3.endswith(trailer)):
        raise ValueError("unexpected original DefineSound")
    # snd_bs carries seven pinned non-frame suffix bytes; never ask the strict
    # decoder to synthesize or conceal corrupted data to account for them.
    data = mp3[:-len(trailer)] if trailer else mp3
    pcm=subprocess.run([ffmpeg,"-v","error","-xerror","-f","mp3","-i","pipe:0","-map","0:a:0",
                        "-f","s16le","-c:a","pcm_s16le","pipe:1"],input=data,
                       capture_output=True,check=True,timeout=30).stdout
    if len(pcm)!=decoded*2 or not 0<=seek<seek+count<=decoded:
        raise ValueError("unexpected original PCM extent")
    audible=pcm[seek*2:(seek+count)*2]
    file=directory/f"garra-{key}.wav"
    with wave.open(str(file),"wb") as wav:
        wav.setparams((1,2,rate,0,"NONE","not compressed"))
        wav.writeframes(audible)
    if SHA(audible)!=pcm_sha or SHA(file.read_bytes())!=wav_sha:
        raise ValueError("unexpected native PCM or WAV digest")
    return {"key":key,"file":file.name,"definitionMovie":source,"soundId":id_,"rate":rate,
            "channels":1,"pcmFrames":count,"decodedFrames":decoded,"seekSamples":seek,"outPoint44100":None,
            "byteLength":file.stat().st_size,"sourceMp3Sha256":mp3_sha,"nonFrameSuffixHex":trailer.hex(),
            "pcmSha256":pcm_sha,"sha256":wav_sha,"triggers":TRIGGERS[key]}


def export(source,output,ffmpeg="ffmpeg"):
    output=ARCHIVE["AUDIO"]["private_output"](output)
    movies=verify_timeline(original_members(source))
    output.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".garra-audio-",dir=output.parent) as name:
        path=Path(name)/"pack"
        path.mkdir(mode=0o700)
        manifest={"schema":"bvn33-garra-assist-audio/v1","id":"garra","rootFrames":85,
                  "mainSha256":ARCHIVE["MAIN"],"sourceSha256":SOURCES[GAARA][1],"effectSha256":SOURCES[EFFECT][1],
                  "nativeRootStartFrames":[43,47],"silentRootFrames":[38,44],"defaultVolume":0.7,
                  "cues":[write_cue(path,spec,movies,ffmpeg) for spec in CUES]}
        (path/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf8")
        if output.exists() or output.is_symlink():
            raise ValueError("destination appeared during export")
        path.rename(output)


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("canonical_main",type=Path)
    parser.add_argument("--output",required=True,type=Path)
    parser.add_argument("--ffmpeg",default="ffmpeg")
    args=parser.parse_args()
    try:
        export(args.canonical_main,args.output,args.ffmpeg)
    except (OSError,ValueError,zipfile.BadZipFile,struct.error,subprocess.SubprocessError) as exc:
        parser.exit(1,f"Gaara assist audio export refused: {exc}\n")
    print("Exported four canonical native Gaara assist cues to a private directory.")
