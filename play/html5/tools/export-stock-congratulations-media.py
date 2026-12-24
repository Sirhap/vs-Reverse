#!/usr/bin/env python3
"""Export only the user-provided original ZIP resources for the final screen.
The embedded common_ui SWF (#225) is a separate original input; no substitute
for its congratulations strip, long image, or embedded frame cue is emitted.
"""
import argparse,hashlib,json,zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

def sha(b):return hashlib.sha256(b).hexdigest()
def export(zip_path,out):
    raw=zip_path.read_bytes()
    assert sha(raw)=='ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14'
    with zipfile.ZipFile(zip_path) as z:
        font=z.read('assets/font/font1.png');xml=z.read('assets/font/font1.xml');music=z.read('assets/bgm/congratulation.mp3')
    assert sha(font)=='3f08a98fa30fd9edd4d9840fb479c73f65f5edb8dff0059e4e4e4182ba950668'
    assert sha(xml)=='a2ad49c46fcc1537d0da41d1b7c436edf7c567d2196f18e5f4df15d3f9d3e3be'
    assert sha(music)=='c04dc3ffc125e5eb47d404851243e1cefbc44a414662d69c4456f158638867db'
    r=ET.fromstring(xml);g={int(e.get('id')):{k:int(v) for k,v in e.attrib.items()} for e in r.findall('chars/char')}
    assert len(g)==85==len(r.findall('chars/char')) and int(r.find('info').get('size'))==35
    assert max(v['height'] for v in g.values())==44 and min(v['yoffset'] for v in g.values())==10
    assert 32 not in g
    cells={c:[g[ord(c)][k] for k in ('x','y','width','height','yoffset')] for c in sorted(set('FINAL SCORE BACK0123456789')-{' '})}
    manifest=dict(schema='congratulations-zip-media/v1',sourceZip=sha(raw),font=dict(file='font.png',sha256=sha(font),width=316,height=316,
      sourceXML=sha(xml),charGap=-8,spaceGap=10,offsetY=-5,baselineMin=10,bitmapHeight=44,cells=cells),
      music=dict(file='congratulation.mp3',sha256=sha(music),bytes=len(music),sampleRate=16000,channels=2,frames=751680))
    out.mkdir(parents=True,exist_ok=True);(out/'font.png').write_bytes(font);(out/'congratulation.mp3').write_bytes(music)
    (out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('archive',type=Path);p.add_argument('output',type=Path);a=p.parse_args();export(a.archive,a.output)
