#!/usr/bin/env python3
"""Private native first-form Ichigo and Naruto opening cues and envelopes."""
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

SOURCE=runpy.run_path(str(Path(__file__).with_name("export-loading-audio.py")))
SWF=runpy.run_path(str(Path(__file__).with_name("export-fighter-idle.py")))
SHA=SWF["sha"]
ENVELOPE=bytes.fromhex("4b0008020000000094401e3d5682000000000000")
ACTORS={
    "ichigo":(642,861,941,(16,17),((871,bytes.fromhex("fc0100")),)),
    "naruto":(737,1118,1198,(9,10),((1121,ENVELOPE),(1148,bytes.fromhex("8e0200")),(1148,ENVELOPE))),
}
# file, owner, DefinitionSound id, flags, native rate/channels, sample count,
# SWF MP3 seek, full decode count, payload length, MP3/PCM/WAV SHA256, trailer.
CUES=(
    ("ichigo-508.wav","ichigo",508,0x2A,22050,1,49737,1633,52416,9464,
     "d41e7e13313867a1340837d2b8dc41f4e744a67ff6ae014094c8854ec211bd5d",
     "9531cf9ad0c51c90616c8ebc5a6861ca23d2032b62098bcd06d38c91662ee875",
     "8cc6147d6d281ff0d8fa484571b3bebd6c1979166b032201405f66c387ad3223",b""),
    ("naruto-75.wav","naruto",75,0x26,11025,1,9792,0,9792,1775,
     "f06b8d112d96c544b09bf2bbf898832592630e6529b800a33a2efa87a24b38a7",
     "2b9ea27b4b0560ad97700ca1bff4cb36693379ecf08efbe9c220cdecd3167a35",
     "fbb65b486a24f8b920fdc9c5f037c86137780ccab0ad14711137ad71f9fd5f32",bytes.fromhex("ff030c0000002b")),
    ("naruto-654.wav","naruto",654,0x2B,22050,2,40320,0,40320,12800,
     "652f27c0dd8b40f6ae34182967380f20b2db7fc6fd6c3698a8e17db76f826edb",
     "8f478210f004e5709bd1b351f41219448f4f42f1085082b3e895b2372465564e",
     "a225b44d66d944c7e1a4efc605e48ee91dad266b475e0b550bcae247b9ef0411",b""),
)


def exact_sources(original):
    main=original.read_bytes()
    if SHA(main)!=SOURCE["MAIN"]:
        raise ValueError("expected canonical main movie")
    start,n=SOURCE["ZIP_OFFSET"],SOURCE["ZIP_BYTES"]
    archive=main[start:start+n]
    if len(archive)!=n or SHA(archive)!=SOURCE["ZIP_SHA"]:
        raise ValueError("expected canonical embedded ZIP")
    actors={}
    with zipfile.ZipFile(io.BytesIO(archive)) as z:
        for id_ in ACTORS:
            path=f"assets/fighter/{id_}.swf"
            if z.namelist().count(path)!=1:
                raise ValueError("duplicate or missing first-form actor")
            raw=z.read(path)
            if SHA(raw)!=SWF["SOURCE"][id_][0]:
                raise ValueError("expected canonical exact first-form source")
            actors[id_]=SWF["load_timeline"](raw)
    return actors


def place_character(kind, body):
    if kind==4:
        char,depth=struct.unpack_from("<HH",body)
        return depth,char
    if kind not in (26,70,94):
        return None
    flags=body[0]
    at=3 if kind==26 else 4
    depth=SWF["u16"](body,at-2)
    if not flags&2:
        return None
    flags2=0 if kind==26 else body[1]
    if flags2&8 or flags2&16:
        at=body.index(0,at)+1
    return depth,SWF["u16"](body,at)


def child_symbols(movie,start=1,stop=None):
    frame, active, seen = 1, {}, set()
    for kind,body in SWF["tags"](movie,4):
        p=place_character(kind,body)
        if p is not None:
            depth,char=p
            active[depth]=char
        elif kind==5:
            active.pop(SWF["u16"](body,2),None)
        elif kind==28:
            active.pop(SWF["u16"](body),None)
        elif kind==1:
            if frame>=start and (stop is None or frame<stop):
                seen.update(active.values())
            frame+=1
    return seen


def inspect_actor(id_, items):
    symbol,entry,end,silent_children,expected=ACTORS[id_]
    outer=SWF["frame_states"](items,2)[1][1]
    if set(outer)!={1} or outer[1][0]!=symbol or outer[1][2]!="mc":
        raise ValueError("expected first-form actor rooted at source F2")
    root=SWF["definition"](items,39,symbol)
    frame,labels,starts=1,[],[]
    for kind,payload in SWF["tags"](root,4):
        if kind==1:
            frame+=1
        elif kind==43 and entry<=frame<=end:
            labels.append((frame,payload.split(b"\0",1)[0].decode("utf8")))
        elif kind in (15,18,19,45,89) and entry<=frame<end:
            if kind!=15:
                raise ValueError("unexpected alternate actor opening audio track")
            starts.append((frame,payload))
    if labels!=[(entry,"开场"),(end,"胜利")] or tuple(starts)!=expected:
        raise ValueError("actor opening StartSound authoring differs")
    sprites={SWF["u16"](d):d for k,d in items if k==39}
    visited=set()
    todo=child_symbols(root,entry,end)&sprites.keys()
    while todo:
        i=todo.pop()
        visited.add(i)
        child=sprites[i]
        if any(t in (15,19,89) for t,_ in SWF["tags"](child,4)):
            raise ValueError("unexpected child opening audio samples")
        todo|=(child_symbols(child)&sprites.keys())-visited
    if tuple(sorted(visited))!=silent_children:
        raise ValueError("opening child track registration differs")
    timed=[]
    for frame,data in starts:
        sound_id=SWF["u16"](data)
        flags=data[2]
        envelope=[]
        if flags==8 and len(data)==4+8*data[3]:
            envelope=[{"position44100":pos,"leftLevel":l,"rightLevel":r} for pos,l,r in
                      struct.iter_unpack("<IHH",data[4:])]
        elif flags!=0 or len(data)!=3:
            raise ValueError("unknown source SOUNDINFO window")
        timed.append({"frame":frame,"soundId":sound_id,"startSoundHex":data.hex(),"envelope":envelope})
    return {"symbolId":symbol,"outerFrame":2,"entryLabelFrame":entry,"nextLabelFrame":end,
            "silentChildren":list(silent_children),"orderedCues":timed}


def export_cue(path,row,assets,ffmpeg):
    file,actor,id_,flags,rate,channels,n,seek,full,size,mp3_sha,pcm_sha,wav_sha,trailer=row
    tag=SWF["definition"](assets[actor],14,id_)
    data=tag[9:]
    if (tag[2]!=flags or struct.unpack_from("<Ih",tag,3)!=(n,seek) or len(data)!=size or SHA(data)!=mp3_sha
            or not data.endswith(trailer)):
        raise ValueError("opening native DefinitionSound differs")
    input_=data[:-len(trailer)] if trailer else data
    full_pcm=subprocess.run([ffmpeg,"-v","error","-xerror","-f","mp3","-i","pipe:0","-map","0:a:0",
                             "-f","s16le","-c:a","pcm_s16le","pipe:1"],input=input_,capture_output=True,
                            check=True,timeout=30).stdout
    width=channels*2
    if len(full_pcm)!=full*width or not 0<=seek<seek+n<=full:
        raise ValueError("opening native PCM size differs")
    pcm=full_pcm[seek*width:(seek+n)*width]
    out=path/file
    with wave.open(str(out),"wb") as dest:
        dest.setparams((channels,2,rate,0,"NONE","not compressed"));dest.writeframes(pcm)
    if SHA(pcm)!=pcm_sha or SHA(out.read_bytes())!=wav_sha:
        raise ValueError("opening native PCM or WAV digest differs")
    return {"file":file,"actor":actor,"soundId":id_,"rate":rate,"channels":channels,"frames":n,
            "seekSamples":seek,"encodedFramesAfterDecode":full,"mp3Sha256":mp3_sha,"pcmSha256":pcm_sha,
            "sha256":wav_sha,"byteLength":out.stat().st_size,"nonMpegSuffixHex":trailer.hex()}


def export(original,output,ffmpeg="ffmpeg"):
    output=SOURCE["AUDIO"]["private_output"](output)
    actors=exact_sources(original)
    tables={id_:inspect_actor(id_,items) for id_,items in actors.items()}
    output.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".stock-intro-audio-",dir=output.parent) as name:
        d=Path(name)/"pack"
        d.mkdir(mode=0o700)
        manifest={"schema":"bvn33-stock-intro-actor-audio/v1","sourceSha256":SOURCE["MAIN"],
                  "envelopeClock":44100,"envelopeUnityLevel":32768,"defaultSoundVolume":0.7,"actors":tables,
                  "assets":[export_cue(d,row,actors,ffmpeg) for row in CUES]}
        (d/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf8")
        if output.exists() or output.is_symlink():
            raise ValueError("destination appeared during export")
        d.rename(output)


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("canonical_main",type=Path)
    parser.add_argument("--output",required=True,type=Path)
    parser.add_argument("--ffmpeg",default="ffmpeg")
    args=parser.parse_args()
    try:
        export(args.canonical_main,args.output,args.ffmpeg)
    except (OSError,ValueError,KeyError,zipfile.BadZipFile,struct.error,subprocess.SubprocessError) as exc:
        parser.exit(1,f"Stock intro-audio export refused: {exc}\n")
    print("Exported exact first-form actor intro cues to a private directory.")
