#!/usr/bin/env python3
"""Export the four cached original enhanced-KO background frames from an authorized archive."""
import argparse
import hashlib
import json
import struct
import subprocess
import tempfile
import zipfile
import zlib
from pathlib import Path
from PIL import Image

ARCHIVE = 'ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14'
SOURCE = '4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc'
FFDEC = '3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3'
SPRITE = 'ddb28bbb50ffba1c0d037e11b572f49dc51cde654bd960773e97cb7229386b33'
SHAPES = ('59dc6029fb34fb9ba8793beef8b1828acd6a0ccbe8b2727ca7cb65b2b36f1d7f',
          '1adccf3802947fd3a328e36198491f70546e8bc279985b855a25e0993de89df7',
          '9b285c070e693a520e03df4ce7a2c3188c1ae849d0691095604f71bda6ad406a',
          'b44db49e9d2cc3fa1b63bdb495d214a5cf2b545f18e94cc780d756cb1bf3d943',
          'eca3f169b1fc941cde27121dcf93ce907e2d5652f1e481e713c01384d47a22f1')
FRAMES = ('1ad3647bbeedbf0e372fc47a22e20a34b96ffb786a1307e1cdc132856360ca79',
          '5a6d89a8ad960e79d44a36c5ce3674fc16ae3651c167e4eb05a9bd3b7f5f7868',
          '44c395a3917bb5b2a2f469b390451907eace7bc754a59c6468f9640349e71963',
          'e452179b6c44b3653a3c07ce4f127bc690aea15ebbc9814f34b3e5c562feb1db',
          '9c2d1e54d5a28cd5e2fed1c471e3a77b45beef3aa71cd90ebbc0ebfcad4ff3d9')

def sha(payload):
    return hashlib.sha256(payload).hexdigest()

def u16(data, offset=0):
    return struct.unpack_from('<H', data, offset)[0]

def tags(data, offset):
    while offset < len(data):
        tag = u16(data, offset)
        offset += 2
        kind, length = tag >> 6, tag & 63
        if length == 63:
            length = struct.unpack_from('<I', data, offset)[0]
            offset += 4
        payload = data[offset:offset+length]
        if len(payload) != length:
            raise ValueError('truncated original tag')
        offset += length
        yield kind, payload

def shape_rect(data):
    bits = ''.join(f'{x:08b}' for x in data[:16])
    width = int(bits[:5], 2)
    result = []
    for i in range(4):
        field = bits[5+i*width:5+(i+1)*width]
        value = int(field, 2)
        result.append((value-(1 << width) if field[0] == '1' else value)/20)
    return result

def verify(raw):
    if sha(raw) != SOURCE or raw[:3] not in (b'CWS', b'FWS'):
        raise ValueError('original effect identity')
    data = raw[:8]+zlib.decompress(raw[8:]) if raw[:3] == b'CWS' else raw
    pos = 8+(5+4*(data[8] >> 3)+7)//8+4
    shape_ids = tuple(range(703, 712, 2))
    definitions, names = {}, {}
    for kind, b in tags(data, pos):
        if kind in (2,39) and len(b) > 2 and u16(b) in (*shape_ids,712):
            definitions[u16(b)] = (kind,b)
        if kind == 76:
            cursor = 2
            for _ in range(u16(b)):
                ident = u16(b,cursor); cursor += 2
                end = b.index(0,cursor); names[ident] = b[cursor:end].decode(); cursor = end+1
    if names.get(712) != 'kobg_effect_mc' or sha(definitions[712][1]) != SPRITE or u16(definitions[712][1],2) != 5:
        raise ValueError('original KO background symbol')
    for ident, expected in zip(shape_ids, SHAPES, strict=True):
        kind, b = definitions[ident]
        if kind != 2 or sha(b) != expected or shape_rect(b[2:]) != [0,800,0,600]:
            raise ValueError('original KO background shape and bounds')
    # Identity placement of shape 703 followed by four same-depth source
    # shape replacements. EffectVO caches the first totalFrames-1 images.
    expected = [(45, bytes.fromhex('2a000000'))]
    for index, ident in enumerate(shape_ids):
        expected.extend([(26, bytes.fromhex('060100bf0200') if index == 0 else b'\x03\x01\x00'+struct.pack('<H',ident)),(1,b'')])
    expected.append((0,b''))
    if list(tags(definitions[712][1],4)) != expected:
        raise ValueError('original KO background timeline')

def export(archive, jar, out):
    if sha(archive.read_bytes()) != ARCHIVE or sha(jar.read_bytes()) != FFDEC:
        raise ValueError('original archive or renderer identity')
    with zipfile.ZipFile(archive) as z:
        raw = z.read('assets/effect.swf')
    verify(raw)
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        source = tmp/'effect.swf'; source.write_bytes(raw)
        raster = tmp/'raster'; raster.mkdir()
        run = subprocess.run(['java','-Djava.awt.headless=true','-Xmx640m','-jar',str(jar),'-selectid','712',
               '-select','712:1-5','-zoom','1','-format','sprite:png','-export','sprite',str(raster),str(source)],
               capture_output=True,text=True,check=True,timeout=120)
        if 'v.26.6.0' not in run.stdout or 'Export finished.' not in run.stdout:
            raise ValueError('original renderer incomplete')
        folder = raster/'DefineSprite_712_kobg_effect_mc'
        atlas = Image.new('RGBA',(1600,1200))
        cells = []
        for i, expected in enumerate(FRAMES):
            im = Image.open(folder/f'{i+1}.png').convert('RGBA')
            if im.size != (800,600) or sha(im.tobytes()) != expected:
                raise ValueError('original raster frame differs')
            if i == 4:
                continue  # authored fifth frame is expressly not cached
            x,y = i%2*800,i//2*600
            atlas.paste(im,(x,y))
            cells.append(dict(frame=i+1,shape=703+2*i,sx=x,sy=y,sw=800,sh=600,x=0,y=0,rgbaSha256=expected))
        out.mkdir(parents=True,exist_ok=True)
        path=out/'atlas.png'
        atlas.save(path,compress_level=9)
        b=path.read_bytes()
        manifest=dict(schema='bvn33-enhanced-ko-background/v1',sourceSha256=SOURCE,spriteSha256=SPRITE,
                      symbol=712,sourceFrames=5,cache=[1,2,3,4],hold=60,actualAnimationCallbacks=61,
                      width=1600,height=1200,file='atlas.png',byteLength=len(b),sha256=sha(b),cells=cells)
        (out/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
        print(sha(b),sha((out/'manifest.json').read_bytes()),len(b))

if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive',type=Path);parser.add_argument('ffdec_jar',type=Path);parser.add_argument('out',type=Path)
    args=parser.parse_args();export(args.archive.resolve(),args.ffdec_jar.resolve(),args.out.resolve())
