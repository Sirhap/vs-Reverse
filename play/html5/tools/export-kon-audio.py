#!/usr/bin/env python3
"""Extract native Kon root and dedicated effect cues from pinned BVN 3.3 bytes."""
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
SOURCE = runpy.run_path(str(Path(__file__).with_name("export-loading-audio.py")))
PRIVATE_OUTPUT = SOURCE["AUDIO"]["private_output"]
KON_PATH, EFFECT_PATH, ASSIST_PATH = "assets/fighter/fz/kon.swf", "assets/effect.swf", "assets/config/assist.xml"
ROWS = {
    KON_PATH: (27801, "1bd1f24764606358c1f64037d0881051fd1a2b98e8835c4a2c7f2a71538682fe"),
    EFFECT_PATH: (5195297, "4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc"),
    ASSIST_PATH: (7759, "1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51"),
}
EXPECTED_STARTS = ((37, 15, bytes.fromhex("130000")), (62, 15, bytes.fromhex("2c000214130100")))
# key, file stem, movie, DefineSound id, encoded flag, native rate, signed seek,
# declared samples, decoded samples, StartSound OutPoint44100 or None, raw
# MP3 byte count, MP3 SHA-256, and resulting lossless PCM WAV SHA-256.
CUES = (
    ("root-37", "kon-root-37", KON_PATH, 19, 0x26, 11025, 1661, 4130, 6912, None, 1248,
     "9921dc3bed9749ee0833699fd3db2bab444be494483dd4cbe69ffd78de8a123b",
     "30152c21ca08a40c850923f5f2dd9653654dd6688b4b3181a9c5c7ca71235043"),
    ("root-62", "kon-root-62", KON_PATH, 44, 0x2A, 22050, 0, 83520, 83520, 70420, 15151,
     "980044fdd50cdb7f8d5a82c29cd4efe237ae67f23cd14145aab6916ace08ee59",
     "7d0e052c61acd34d58c0dfbea300416895e2a12d41f4ba7adedec14bb14d5c1e"),
    ("portal", "kon-portal", EFFECT_PATH, 20, 0x2A, 22050, 1671, 17952, 20736, None, 3744,
     "a20f24a9a2dfbc27184453c6a7541608018bd074512dccd794581fe5054e2cb9",
     "c00cb54166c9e36bb4b91946c43868f4f6f27cdeac6c133cc44e275b2499e527"),
    ("bisha", "kon-bisha", EFFECT_PATH, 8, 0x26, 11025, 0, 13248, 13248, None, 2399,
     "e2ccaad9346647210e78085f75becafb114e4271e8d16fc3a4cc92fef6cc963d",
     "3fd08b8a398f8410854e3c17ed530a8afda10b30e484e2ad4e5eaeb18e502740"),
)
TRIGGERS = {
    "root-37": [{"event": "root-start-sound", "rootFrame": 37, "tag": "130000"}],
    "root-62": [{"event": "root-start-sound", "rootFrame": 62, "tag": "2c000214130100"}],
    "portal": [{"event": "portal-enter", "rootFrame": 2, "beforeRootPlayback": True, "effectSymbol": 336},
               {"event": "portal-finish", "rootFrame": 101, "beforeRemoval": True, "effectSymbol": 336}],
    "bisha": [{"event": "bisha-start", "rootFrame": 15, "super": False, "effectSymbol": 842}],
}


def exact_archive(path):
    data = path.read_bytes()
    if SWF["sha"](data) != SOURCE["MAIN"]:
        raise ValueError("original main movie differs")
    start, size = SOURCE["ZIP_OFFSET"], SOURCE["ZIP_BYTES"]
    archive = data[start:start + size]
    if len(archive) != size or SWF["sha"](archive) != SOURCE["ZIP_SHA"]:
        raise ValueError("original embedded archive differs")
    result = {}
    with zipfile.ZipFile(io.BytesIO(archive)) as src:
        for name, (length, digest) in ROWS.items():
            if src.namelist().count(name) != 1 or src.getinfo(name).file_size != length:
                raise ValueError("original source asset registration differs")
            result[name] = src.read(name)
            if SWF["sha"](result[name]) != digest:
                raise ValueError("original source asset differs")
    kon = [entry for entry in ET.fromstring(result[ASSIST_PATH]).iter("fighter") if entry.get("id") == "kon"]
    if len(kon) != 1 or kon[0].get("comic_type") != "0" or kon[0].find("file").get("url") != KON_PATH:
        raise ValueError("Kon effect family mapping differs")
    return result


def root_starts(items):
    frame, result = 1, []
    for kind, payload in items:
        if kind == 1:
            frame += 1
        elif kind in (15, 89):
            result.append((frame, kind, payload))
    return frame - 1, tuple(result)


def verify_sources(raw):
    kon, effect = (SWF["load_timeline"](raw[key]) for key in (KON_PATH, EFFECT_PATH))
    if root_starts(kon) != (102, EXPECTED_STARTS):
        raise ValueError("Kon root StartSound authoring differs")
    expected = {8:"snd_bs", 18:"snd_dash_air", 20:"snd_dash", 336:"XG_fz_bleach_mc", 386:"XG_rush", 842:"XG_bs"}
    SOURCE["AUDIO"]["verify_classes"](effect, expected)
    for ident in (336, 842):
        if root_starts(SWF["tags"](SWF["definition"](effect, 39, ident), 4))[1]:
            raise ValueError("effect root must not contain authored StartSound cues")
    return {KON_PATH:kon,EFFECT_PATH:effect}


def write_track(target, spec, tracks, ffmpeg):
    key, name, file, ident, flags, rate, seek, count, full, outpoint, size, raw_sha, wav_sha = spec
    tag = SWF["definition"](tracks[file], 14, ident)
    mp3 = tag[9:]
    if (tag[2] != flags or struct.unpack_from("<Ih", tag, 3) != (count, seek)
            or len(mp3) != size or SWF["sha"](mp3) != raw_sha):
        raise ValueError("original Kon DefineSound differs")
    decoder_input, padding = mp3, None
    if key == "bisha":
        # Native #8 has 23 complete MPEG2.5 frames followed by the exact
        # seven-byte suffix below; it does not supply any authored samples.
        padding = "ff03140000001e"
        decoder_input = mp3[:-7]
        if (mp3[-7:].hex() != padding or SWF["sha"](decoder_input) !=
                "9a7742879dba66f06cfb8eba33348cfcb2e662a9502bfbdee52586aca2e9f4d2"):
            raise ValueError("original #8 MPEG frame extent differs")
    pcm = subprocess.run([ffmpeg,"-v","error","-xerror","-f","mp3","-i","pipe:0","-map","0:a:0",
                          "-f","s16le","-c:a","pcm_s16le","pipe:1"], input=decoder_input,
                         capture_output=True,check=True,timeout=30).stdout
    playable = count if outpoint is None else (outpoint * rate + 44099) // 44100
    if len(pcm) != full * 2 or not 0 <= seek < seek + playable <= full or not 0 < playable <= count:
        raise ValueError("native PCM window differs")
    wav_path = target / (name + ".wav")
    with wave.open(str(wav_path), "wb") as out:
        out.setparams((1,2,rate,0,"NONE","not compressed"))
        out.writeframes(pcm[seek * 2:(seek + playable) * 2])
    byte_length = wav_path.stat().st_size
    if SWF["sha"](wav_path.read_bytes()) != wav_sha:
        raise ValueError("native PCM Wave digest differs")
    return {"key":key,"file":wav_path.name,"definitionMovie":file,"soundId":ident,"rate":rate,
            "channels":1,"definitionSamples":count,"decodedSamples":full,"seekSamples":seek,
            "outPoint44100":outpoint,"pcmFrames":playable,"byteLength":byte_length,"mp3Sha256":raw_sha,
            "sha256":wav_sha,"padSuffixHex":padding,"triggers":TRIGGERS[key]}


def export(original, output, ffmpeg="ffmpeg"):
    output = PRIVATE_OUTPUT(output)
    tracks = verify_sources(exact_archive(original))
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".kon-audio-",dir=output.parent) as name:
        path = Path(name) / "pack"
        path.mkdir(mode=0o700)
        manifest = {"schema":"bvn33-kon-audio/v1","sourceMainSha256":SOURCE["MAIN"],
                    "sourceKonSha256":ROWS[KON_PATH][1],"effectSha256":ROWS[EFFECT_PATH][1],
                    "settings":{"defaultVolume":0.7},
                    "excludedGroundRushSoundId":18,"sourceSilentRootFrames":[30,67,69],
                    "cues":[write_track(path,spec,tracks,ffmpeg) for spec in CUES]}
        (path / "manifest.json").write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf8")
        if output.exists() or output.is_symlink():
            raise ValueError("destination appeared during export")
        path.rename(output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("canonical_main",type=Path)
    parser.add_argument("--output",required=True,type=Path)
    parser.add_argument("--ffmpeg",default="ffmpeg")
    args = parser.parse_args()
    try:
        export(args.canonical_main,args.output,args.ffmpeg)
    except (OSError,ValueError,zipfile.BadZipFile,struct.error,subprocess.SubprocessError) as exc:
        parser.exit(1,f"Kon audio export refused: {exc}\n")
    print("Exported four exact canonical Kon cues to a private directory.")
