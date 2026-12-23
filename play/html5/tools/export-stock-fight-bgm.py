#!/usr/bin/env python3
"""Privately prepare exact stock Ichigo/Naruto/Xianshi fight music sources."""
import argparse
import io
import json
from pathlib import Path
import runpy
import subprocess
import tempfile
import xml.etree.ElementTree as ET
import zipfile

SOURCE=runpy.run_path(str(Path(__file__).with_name("export-loading-audio.py")))
SHA=SOURCE["SHA"]
XMLS={
    "assets/config/fighter.xml":"b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624",
    "assets/config/map.xml":"50d035869529ebfb1701ef4b2b3999aade13972ca7e9de9772691aee34e9a475",
}
# LoadingState adds these fighters in seat order and the Xianshi track only
# after a successful map load. The MP3s themselves preserve original bytes.
TRACKS=(
    ("ichigo","ichigo.mp3",177087,691200,"82dcb3e4e9daee4ca4ceaeba5aa6460af4ca2665686bda5d2c40da5eca48db36",
        "12db26f3584d83c9972fb095ef4f276a5cc47eee0f1ede8cd716191d99307862"),
    ("naruto","minren.mp3",196985,770688,"e6a96cf53c1a936f7697ef9f2a27581ac5e072f80d65df2590a02e5b7fcdfb34",
        "23c0b8885ad198d93706b2ffda352bb29530257cbf34a9609b7991a839e48dbe"),
    ("map","city.mp3",126247,479808,"18c8cfa46e6fc4501e3121beadeb0304989ce84e43572723fa086c02b31566f4",
        "01e446a3841fa024eaf45975c2fe11bd364e207597c676a238275317541bc737"),
)


ARCADE_CANDIDATES=(
    ("sakura","naruto.mp3",199758,732096,"6ae6358f662ab8c12b88ffa9887a01584a6e8296eba0190d68a6afd482641f22",
        "d96afeca9f5661032978eb677132e762966e95377c06b3fc6f7465ef7c30cbed"),
    ("sasuke","sasuke.mp3",191335,740160,"3edd302c787427dcb5a48221e45cfc3a06c4c6e688a68e78713cc2c020746866",
        "4a7c18ee49de92be1337dccfa8f9b59f0d7af2bb62c3d005583a49509097c58f"),
)

def original_members(original,tracks=TRACKS):
    main=original.read_bytes()
    if SHA(main)!=SOURCE["MAIN"]:
        raise ValueError("expected canonical original main movie")
    start,size=SOURCE["ZIP_OFFSET"],SOURCE["ZIP_BYTES"]
    embedded=main[start:start+size]
    if len(embedded)!=size or SHA(embedded)!=SOURCE["ZIP_SHA"]:
        raise ValueError("expected canonical embedded asset ZIP")
    with zipfile.ZipFile(io.BytesIO(embedded)) as archive:
        names=archive.namelist()
        xmls={}
        for path,digest in XMLS.items():
            if names.count(path)!=1:
                raise ValueError("ambiguous BGM model registration")
            raw=archive.read(path)
            if SHA(raw)!=digest:
                raise ValueError("BGM model digest differs")
            xmls[path]=ET.fromstring(raw)
        registered={}
        for id_,file,size,_,digest,_ in tracks:
            path="assets/bgm/"+file
            is_map=id_=="map"
            model=xmls["assets/config/map.xml" if is_map else "assets/config/fighter.xml"]
            tag="map" if is_map else "fighter"
            matching=[row for row in model.iter(tag) if row.get("id")==("xianshi" if is_map else id_)]
            if len(matching)!=1 or len(matching[0].findall("bgm"))!=1:
                raise ValueError("original stock BGM model row differs")
            bgm=matching[0].find("bgm")
            if bgm.get("url")!=path or bgm.get("rate")!=(None if is_map else "70" if id_=="sakura" else "100"):
                raise ValueError("original stock BGM URL or chance differs")
            if names.count(path)!=1 or archive.getinfo(path).file_size!=size:
                raise ValueError("original stock BGM registration or length differs")
            raw=archive.read(path)
            if SHA(raw)!=digest:
                raise ValueError("original stock BGM digest differs")
            registered[id_]=raw
    return registered


def validate_native(raw,frames,digest,ffmpeg,ffprobe):
    streams=json.loads(subprocess.run([ffprobe,"-v","error","-f","mp3","-i","pipe:0","-select_streams","a","-show_entries",
                "stream=sample_rate,channels","-of","json"],input=raw,capture_output=True,check=True,timeout=30).stdout)["streams"]
    if streams!=[{"sample_rate":"16000","channels":2}]:
        raise ValueError("stock BGM native sample rate/channels differ")
    pcm=subprocess.run([ffmpeg,"-v","error","-xerror","-f","mp3","-i","pipe:0","-map","0:a:0","-f","s16le",
                        "-c:a","pcm_s16le","pipe:1"],input=raw,capture_output=True,check=True,timeout=30).stdout
    if len(pcm)!=frames*4 or SHA(pcm)!=digest:
        raise ValueError("stock BGM native PCM extent or digest differs")


def export(original, output, ffmpeg="ffmpeg",ffprobe="ffprobe",arcade_candidates=False):
    output=SOURCE["AUDIO"]["private_output"](output)
    catalog=ARCADE_CANDIDATES if arcade_candidates else TRACKS
    members=original_members(original,catalog)
    output.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".stock-fight-bgm-",dir=output.parent) as name:
        d=Path(name)/"pack"
        d.mkdir(mode=0o700)
        tracks=[]
        for id_,file,size,frames,sha,pcm in catalog:
            data=members[id_]
            validate_native(data,frames,pcm,ffmpeg,ffprobe)
            (d/file).write_bytes(data)
            tracks.append({"id":id_,"url":"assets/bgm/"+file,"file":file,"rate":.7 if id_=="sakura" else 1,"sampleRate":16000,
                           "channels":2,"pcmFrames":frames,"sha256":sha,"nativePcmSha256":pcm,"byteLength":size})
        manifest={"schema":"bvn33-stock-fight-bgm/v1","sourceSha256":SOURCE["MAIN"],"mode":21,
                  "fighters":["ichigo","naruto"],"map":"xianshi","actualFirstFightMusic":"naruto",
                  "defaultVolume":0.7,"loop":"full-file","tracks":tracks}
        if arcade_candidates:
            manifest={"schema":"bvn33-first-stage-candidate-bgm/v1","sourceSha256":SOURCE["MAIN"],"tracks":tracks}
        (d/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf8")
        if output.exists() or output.is_symlink():
            raise ValueError("destination appeared during export")
        d.rename(output)


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("canonical_main",type=Path)
    parser.add_argument("--output",required=True,type=Path)
    parser.add_argument("--arcade-candidates",action="store_true")
    parser.add_argument("--ffmpeg",default="ffmpeg")
    parser.add_argument("--ffprobe",default="ffprobe")
    arg=parser.parse_args()
    try:
        export(arg.canonical_main,arg.output,arg.ffmpeg,arg.ffprobe,arg.arcade_candidates)
    except (OSError,ValueError,zipfile.BadZipFile,subprocess.SubprocessError) as exc:
        parser.exit(1,f"Stock fight BGM export refused: {exc}\n")
    print("Exported original BVN 3.3 fight tracks privately.")
