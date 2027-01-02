#!/usr/bin/env python3
"""Extract Sakura #629 招2 from the user-supplied BVN 3.3 archive."""
import argparse
import io
import json
import runpy
import struct
import subprocess
import wave
import zipfile
from pathlib import Path

HERE = Path(__file__).parent
S = runpy.run_path(str(HERE / 'export-stock-sakura-base.py'))
W = S['W']
A = runpy.run_path(str(HERE / 'export-sakura-arcade-actor.py'))
sha, require = W['sha'], W['require']


def shape(root, sid):
    data = W['definition'](root, 2, sid)
    box, pos = W['rect'](data, 2)
    count = data[pos]
    require(count in (1, 2), 'unexpected fills')
    pos += 1
    for i in range(count):
        require(data[pos] == 0x41, 'unexpected fill type')
        bid = W['u16'](data, pos + 1)
        matrix, pos = W['matrix'](data, pos + 3)
        require((i == count - 1) == (bid != 65535), 'unexpected fill order')
    w, h, rgba = W['decode_bitmap'](W['definition'](root, 36, bid))
    a, b, c, d, x, y = matrix
    require(b == c == 0 and x == box[0] and y == box[2] and
            abs(w*a/65536 - (box[1]-x)) <= 1 and abs(h*d/65536 - (box[3]-y)) <= 1, 'cropped shape')
    return (w, h, rgba, bid, (x, y)), box


def sound(root):
    sid, rate, channels, frames = 270, 44100, 2, 38016
    tag = W['definition'](root, 14, sid)
    require(tag[2] == 0x2f and struct.unpack_from('<Ih', tag, 3) == (frames, 0), 'sound header')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-f', 'mp3', '-i', 'pipe:0',
                          '-f', 's16le', '-c:a', 'pcm_s16le', 'pipe:1'],
                         input=tag[9:], capture_output=True, check=True).stdout
    require(len(raw) == frames * channels * 2, 'unexpected PCM')
    buf = io.BytesIO()
    with wave.open(buf, 'wb') as target:
        target.setparams((channels, 2, rate, 0, 'NONE', 'not compressed'))
        target.writeframes(raw)
    return buf.getvalue()


def export(source, out):
    require(sha(source.read_bytes()) == 'ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14', 'ZIP')
    with zipfile.ZipFile(source) as z:
        raw = z.read('assets/fighter/sakura.swf')
    require(sha(raw) == S['SOURCE'], 'Sakura source')
    root = W['load_timeline'](raw)
    require(W['frame_states'](root, 2)[1][1] == {1: (629, S['STAGE'], 'mc')}, 'stage')
    sprite = lambda sid: list(W['tags'](W['definition'](root, 39, sid), 4))
    tags = sprite(629)
    data = A['source_frames'](tags, set(range(411, 437)))
    require(data[411][0] == '招2' and W['frame_states'](sprite(312), 1)[0][1] == {1: (3, W['IDENTITY'], None)}
            and W['rect'](W['definition'](root, 32, 3), 2)[0] == (0, 1319, 0, 810), 'marker')
    child = W['frame_states'](sprite(305), 15)
    clips, cells, cues = {}, [], {}
    frame = 1
    for kind, payload in tags:
        if kind == 1:
            frame += 1
        elif 411 <= frame < 436 and kind in (15, 89):
            cues[frame] = payload.hex()
    require(cues == {416: '0e0100', 421: '8900080100000000914fb950', 423: '480009301100000100000000453e6c3f'}, 'sound events')
    for frame in range(411, 436):
        layers = data[frame][1]
        require(layers[33][:3] == (14, S['MARKER'], 'bdmn'), 'body')
        require((27 in layers) == (frame in (425, 426)), 'window')
        if 27 in layers:
            require(layers[27][:3] == (312, (472188, 0, 0, 17745, -4407, 321), 'zh2atm'), 'placement')
        row = []
        for depth in sorted(layers.keys() - {1, 27, 33}):
            sid, placement, name, (mul, add) = layers[depth]
            require(not name and mul[:3] == (256, 256, 256) and not any(add), 'color')
            if sid == 305:
                sid, matrix, _ = child[frame-423][1][1]
                require(matrix == W['IDENTITY'], 'child')
            clips[sid], (l, r, t, b) = shape(root, sid)
            dest = S['stage_rect'](S['bounds'](placement, l, t, (r-l)/20, (b-t)/20))
            row.append([sid, dest, mul[3]/256])
        cells.append(row)
    image, width, height, crops = W['build_atlas'](clips)
    # Reuse the identical already signed source PCM for #72 and #137.
    for sid, pin in [(72, '4a552c907c80aa453f5a1ceee3e446eed0d1bb6708fbe96fa1a7de649a368478'),
                     (137, 'aa640383ff8f8cbe1cf42541a72e6825ffbd731531d7a307f536c7807b7a3302')]:
        require(sha(W['definition'](root, 14, sid)[9:]) == pin, 'shared sound')
    files = {'actor.png': image, 'sound-270.wav': sound(root)}
    manifest = dict(schema='sakura-zhao2/v1', source=S['SOURCE'], actor=629, width=width,
                    height=height, body=S["stage_rect"](S["bounds"](S["MARKER"], 0, 0, 1319/20, 810/20)), cells=cells, crops=crops, cues=cues,
                    files={k: [len(v), sha(v)] for k, v in files.items()})
    files['manifest.json'] = (json.dumps(manifest, separators=(',', ':'))+'\n').encode()
    out.mkdir(parents=True, exist_ok=True)
    for name, raw in files.items():
        print(name, len(raw), sha(raw))
        (out / name).write_bytes(raw)


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('source', type=Path)
    p.add_argument('output', type=Path)
    args = p.parse_args()
    export(args.source, args.output)
