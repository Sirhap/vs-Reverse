#!/usr/bin/env python3
"""Copy the user-uploaded original Madara boss BGM byte-for-byte, never synthesize."""
import argparse,hashlib,json,subprocess,zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
sha=lambda b:hashlib.sha256(b).hexdigest()
SOURCE='assets/bgm/narutoboss.mp3'
PIN='4b23ac284bb7c6987156c5ba5f56a2472baf1e35cfde567291af206a277717bc'
PCM='1e62dc558d8b0dd81bf0145ef0c193df7406322d7f91e171ad8955285875be94'
def export(upload,dest):
    with zipfile.ZipFile(upload) as z:
        assert z.namelist().count(SOURCE)==1 and z.namelist().count('assets/config/fighter.xml')==1
        cfg=z.read('assets/config/fighter.xml')
        assert sha(cfg)=='b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624'
        rows=ET.fromstring(cfg).findall("./fighter[@id='madara']/bgm")
        assert len(rows)==1 and rows[0].attrib==dict(url=SOURCE,rate='100')
        raw=z.read(SOURCE)
    assert len(raw)==306828 and sha(raw)==PIN
    streams=json.loads(subprocess.run(['ffprobe','-v','error','-f','mp3','-i','pipe:0','-select_streams','a','-show_entries','stream=sample_rate,channels','-of','json'],input=raw,capture_output=True,check=True).stdout)['streams']
    assert streams==[dict(sample_rate='16000',channels=2)]
    pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-map','0:a:0','-f','s16le','-c:a','pcm_s16le','pipe:1'],input=raw,capture_output=True,check=True).stdout
    assert len(pcm)==1113408*4 and sha(pcm)==PCM
    dest.mkdir(parents=True,exist_ok=True);(dest/'narutoboss.mp3').write_bytes(raw)
    print(PIN,PCM,len(raw),len(pcm)//4)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('upload',type=Path);p.add_argument('dest',type=Path)
    a=p.parse_args();export(a.upload,a.dest)
