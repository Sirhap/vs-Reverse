#!/usr/bin/env python3
"""Extract only missing original first-form Ichigo hurt voice #3; #2 already exists."""
import argparse,hashlib,runpy,struct,subprocess,wave
from pathlib import Path
W=runpy.run_path(str(Path(__file__).with_name('export-stock-walk.py')))
def sh(b):return hashlib.sha256(b).hexdigest()
def export(source,out):
 raw=source.read_bytes();assert sh(raw)=='8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2'
 tags=list(W['load_timeline'](raw));d=W['definition'](tags,14,3)
 assert struct.unpack('<HBIh',d[:9])==(3,42,15868,1633) and sh(d[9:])=='e18db7f254b3e40b71085a38a7310864f133206a7c8703b75e3a2ff020696793'
 pcm=subprocess.run(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','pipe:1'],input=d[9:],capture_output=True,check=True).stdout
 assert len(pcm)>=2*(15868+1633)
 out.parent.mkdir(parents=True,exist_ok=True)
 with wave.open(str(out),'wb') as w:w.setparams((1,2,22050,0,'NONE','not compressed'));w.writeframes(pcm[2*1633:2*(1633+15868)])
 print(sh(out.read_bytes()))
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('source',type=Path);p.add_argument('out',type=Path);a=p.parse_args();export(a.source,a.out)
