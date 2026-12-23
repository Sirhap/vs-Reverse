#!/usr/bin/env python3
"""Extract asset SoundCtrl step1, step2, step3 without reencoding; verify ffmpeg PCM independently."""
import argparse,io,json,runpy,subprocess,xml.etree.ElementTree as ET,zipfile
from pathlib import Path
W=runpy.run_path(str(Path(__file__).with_name("export-loading-audio.py")))
src=[(6167,16128,"7b5abb446ebd3f6b70f3165fb39509bf270f6f0aa5b721893524bddc1c4757da","3ee9d79204af0879c1326f207298927e20e815b09d5b5156097766aed3c4c145"),
     (5332,13824,"23ac0d55182c48c1d18dad7ef815111500f7802af5d877e1c54220eea89a31e2","973e600c42c7c8a64a067158dcce3a9689d693fc37d256f6de64e28370f6d44b"),
     (5332,13824,"d1191cc03302d5cd0f82b82821e6dabb44228e2f555899663694cfab546060b8","4e688cbb1b88aa64a07636397c25de9b171397f1486e4c21d4e638ed7290f18f")]
def export(main,out):
    data=main.read_bytes();sha=W["SHA"];assert sha(data)==W["MAIN"]
    zipdata=data[W["ZIP_OFFSET"]:W["ZIP_OFFSET"]+W["ZIP_BYTES"]];assert sha(zipdata)==W["ZIP_SHA"]
    with zipfile.ZipFile(io.BytesIO(zipdata)) as z:
        xml=z.read("assets/sounds/sound.xml");assert sha(xml)=="96799bf175fd8e7764742d61e88a8cc67f4e8bf79db7bd221e5c6453b7887944"
        files=[r.text for r in ET.fromstring(xml).findall("sound")];assert files==["step1.mp3","step2.mp3","step3.mp3"]
        media={}
        for file,(length,frames,pin,pcm) in zip(files,src):
            name="assets/sounds/"+file;assert z.namelist().count(name)==1
            raw=z.read(name);assert len(raw)==length and sha(raw)==pin
            channels=json.loads(subprocess.run(["ffprobe","-v","error","-f","mp3","-select_streams","a","-show_entries","stream=sample_rate,channels","-of","json","pipe:0"],
                input=raw,check=True,capture_output=True).stdout)["streams"];assert channels==[{"sample_rate":"44100","channels":2}]
            decoded=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-map","0:a:0","-f","s16le","pipe:1"],input=raw,check=True,capture_output=True).stdout
            assert len(decoded)==4*frames and sha(decoded)==pcm
            media[file]=raw
    out.mkdir(parents=True,exist_ok=True)
    for name,raw in media.items():(out/name).write_bytes(raw)
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("main",type=Path);p.add_argument("dest",type=Path)
    a=p.parse_args();export(a.main,a.dest)
