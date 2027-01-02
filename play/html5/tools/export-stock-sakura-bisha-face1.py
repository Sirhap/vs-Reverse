#!/usr/bin/env python3
"""Extract bsface1 (#2) from the user-authorized stock Sakura SWF, never from a web source."""
import argparse
import hashlib
import struct
import subprocess
import tempfile
import zipfile
import zlib
from pathlib import Path
from PIL import Image

ARCHIVE = 'ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14'
SOURCE = '8e8c07a5ac4a2fb9ba2f516e792d4993456cd0f66cb52361498da8c8c8a22099'
FFDEC = '3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3'
BITMAP = 'cfbd0758984ae3e78d14064a6be5e98f814be8c12e63db4461da3fce37d3ee69'
PNG = '4e6bdba1a4fc60192aabf7fc14ab2a05e760fb3a0e9f4bb634e709f24deabee1'
RGBA = '3eabdf51b91d78f9701169225d694193dbef1aff205df8a54c3ab6d8d7b095c9'

def sha(data):
    return hashlib.sha256(data).hexdigest()

def verify_symbol(raw):
    assert raw[:3] in (b'CWS', b'FWS')
    data = raw[:8] + zlib.decompress(raw[8:]) if raw[:3] == b'CWS' else raw
    n = data[8] >> 3
    pos = 8 + (5 + 4*n + 7)//8 + 4
    symbols, bitmap = {}, None
    while pos < len(data):
        tag = struct.unpack_from('<H', data, pos)[0]; pos += 2
        kind, size = tag >> 6, tag & 63
        if size == 63:
            size = struct.unpack_from('<I', data, pos)[0]; pos += 4
        payload = data[pos:pos+size]; pos += size
        if kind == 76:
            count = struct.unpack_from('<H', payload)[0]; j = 2
            for _ in range(count):
                sid = struct.unpack_from('<H', payload, j)[0]; j += 2
                end = payload.index(0, j); symbols[sid] = payload[j:end].decode(); j = end+1
        if kind == 36 and struct.unpack_from('<H', payload)[0] == 2:
            bitmap = payload
    assert symbols[2] == 'bsface1' and bitmap is not None and sha(bitmap) == BITMAP
    assert struct.unpack_from('<BHH', bitmap, 2) == (5, 169, 120)

def export(archive, jar, out):
    assert sha(archive.read_bytes()) == ARCHIVE and sha(jar.read_bytes()) == FFDEC
    with zipfile.ZipFile(archive) as z:
        raw = z.read('assets/fighter/sakura.swf')
    assert sha(raw) == SOURCE
    verify_symbol(raw)
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d); swf = tmp/'source.swf'; swf.write_bytes(raw)
        folder = tmp/'images'; folder.mkdir()
        subprocess.run(['java','-Djava.awt.headless=true','-Xmx520m','-jar',str(jar),'-selectid','2','-format','image:png','-export','image',str(folder),str(swf)],capture_output=True,check=True,timeout=90)
        face = folder/'2_bsface1.png'
        data = face.read_bytes(); assert sha(data) == PNG and len(data) == 7690
        with Image.open(face) as image:
            assert image.size == (169,120) and sha(image.convert('RGBA').tobytes()) == RGBA
        out.mkdir(parents=True,exist_ok=True); (out/'face.png').write_bytes(data)
    print(PNG)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive',type=Path); parser.add_argument('ffdec_jar',type=Path); parser.add_argument('out',type=Path)
    args = parser.parse_args(); export(args.archive.resolve(),args.ffdec_jar.resolve(),args.out.resolve())
