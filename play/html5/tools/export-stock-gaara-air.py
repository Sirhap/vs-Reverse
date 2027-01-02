#!/usr/bin/env python3
"""Registered user-original ordinary #500 air J/U media; export does not assert reachability."""
import argparse
import json
import math
from pathlib import Path
import runpy
import struct
import subprocess
from tempfile import TemporaryDirectory
import wave
from xml.etree import ElementTree as ET
from PIL import Image

D = runpy.run_path(str(Path(__file__).with_name("export-stock-gaara.py")))
W, T, J = (D[k] for k in ("W", "T", "J"))
SHA, OUTER, BODY = (D[k] for k in ("SHA", "OUTER", "BODY"))
FRAMES = set(range(80, 92)) | set(range(96, 114))
CUES = {82: "3a0002a6140000", 98: "4d0000", 99: "5000080100000000914fb950"}
HITS = {84: "tk", 85: "tk", 100: "tz", 101: "tz", 102: "tz"}
HIT_MATRIX = {"tk": (69228, 0, 0, 91344, 255, -625), "tz": (76980, 0, 0, 277156, 59, -835)}
AUDIO = {
    58: (44100, 8064, 0, D["AUDIO_PINS"][58]),
    77: (22050, 5292, 1633, "5dc2b588702fc47c78a93d1dbab1e7dcc35c0ce59e4fe65d6681af8cb6d379aa"),
    80: (22050, 8261, 1633, "0bffe0e20e2d9b789cfe6ebccd79d307f5369b3a277c8c4f5e2a90afe15d8b5d"),
}
SAND_J = ((256, 256, 256, 256), (-50, -50, -40, 0))
SAND_U = ((0, 0, 0, 256), (165, 148, 132, 0))
ACTOR_POSE = {
    "tk": (58982, 0, 0, 58982, -774, -840),
    "tz": (58982, 0, 0, 58982, -1305, -1452),
}
SAND_POSE = {
    "tk": (55168, 20608, -20608, 55168, 444, -853),
    "tz": (41707, 41707, -41707, 41707, 147, -1964),
}


def export(assets, jar, out, j1):
    source = assets / "fighter/gaara.swf"
    raw = source.read_bytes()
    assert W["sha"](raw) == SHA and W["sha"](jar.read_bytes()) == T["FFDEC_SHA"]
    cfg = (assets / "config/fighter.xml").read_bytes()
    assert W["sha"](cfg) == "b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624"
    fighter = ET.fromstring(cfg).find("./fighter[@id='gaara']")
    assert fighter.find("file").attrib == dict(url="assets/fighter/gaara.swf", startFrame="1")
    root = W["load_timeline"](raw)
    get = lambda k, i: W["definition"](root, k, i)
    assert W["frame_states"](root, 2)[1][1] == {1: (500, OUTER, "mc")}
    assert W["frame_states"](W["tags"](get(39, 5), 4), 1)[0][1] == {1: (4, W["IDENTITY"], None)}
    assert W["rect"](get(32, 4), 2)[0] == (0, 1319, 0, 810)
    actor = get(39, 500)
    assert W["u16"](actor, 2) == 1251
    tags = list(W["tags"](actor, 4))
    f, labels, cues = 1, {}, {}
    for k, tag in tags:
        if k == 43 and f in FRAMES:
            labels[f] = tag.rstrip(b"\0").decode()
        if f in FRAMES:
            assert k not in (70, 89)
            if k == 26:
                assert not tag[0] & 64  # no clip-depth masks
            if k == 15:
                assert f not in cues
                cues[f] = tag.hex()
        if k == 1:
            f += 1
    assert labels == {80: "跳砍", 96: "跳招"} and cues == CUES
    rows, variants, attack_ids = {}, {}, {}
    for f, (_, slots) in J["tracked_frames"](tags, FRAMES).items():
        action = "tk" if f < 96 else "tz"
        assert set(slots) <= {1, 23, 24, 25, 28}
        assert slots[1] == (6, (65536, 0, 0, 65536, 10, 9), "AImain", J["COLOR_IDENTITY"])
        assert slots[28] == (5, BODY, "bdmn", J["COLOR_IDENTITY"])
        layers = []
        for depth in (23, 24):
            if depth not in slots:
                continue
            sym, mat, name, color = slots[depth]
            assert name is None
            expected = (ACTOR_POSE[action], J["COLOR_IDENTITY"]) if depth == 23 else (SAND_POSE[action], SAND_J if action == "tk" else SAND_U)
            assert (mat, color) == expected
            get(2, sym)  # every visible leaf is a genuine DefineShape
            key = str(sym) if depth == 23 else f"{sym}-sand-{action}"
            assert variants.setdefault(key, (sym, color)) == (sym, color)
            layers.append(dict(depth=depth, symbol=sym, matrix=mat, color=color, cells=[[key, W["IDENTITY"]]]))
        attack = None
        if 25 in slots:
            sym, attack, name, color = slots[25]
            assert sym == 5 and name == action + "atm" and attack == HIT_MATRIX[action] and color == J["COLOR_IDENTITY"]
            attack_ids[f] = action
        rows[f] = dict(layers=layers, body=BODY, attack=attack)
    assert rows.keys() == FRAMES and attack_ids == HITS
    assert {f for f, row in rows.items() if len(row["layers"]) == 2} == {*range(82, 91), *range(98, 107)}
    out.mkdir(parents=True, exist_ok=False)
    clips = {}
    with TemporaryDirectory() as temporary:
        temp = Path(temporary)
        ids = sorted({sym for sym, _ in variants.values()})
        for fmt in ("png", "svg"):
            proc = subprocess.run(["java", "-Djava.awt.headless=true", "-Xmx520m", "-jar", str(jar),
                     "-selectid", ",".join(map(str, ids)), "-zoom", "1", "-format", "shape:" + fmt,
                     "-export", "shape", str(temp / fmt), str(source)], capture_output=True, check=True, timeout=180)
            assert b"Export finished." in proc.stdout
        for key, (sym, color) in sorted(variants.items()):
            (left, right, top, bottom), _ = W["rect"](get(2, sym), 2)
            assert T["translated_origin"](next((temp/"svg").rglob(f"{sym}.svg"))) == (-left/20, -top/20)
            im = Image.open(next((temp/"png").rglob(f"{sym}.png"))).convert("RGBA")
            assert im.size == (math.ceil((right-left)/20), math.ceil((bottom-top)/20))
            rgba = bytearray(im.tobytes())
            if color != J["COLOR_IDENTITY"]:
                mul, add = color
                assert mul[3] == 256 and add[3] == 0
                for i in range(0, len(rgba), 4):
                    if rgba[i+3]:
                        for c in range(3):
                            rgba[i+c] = max(0, min(255, (rgba[i+c]*mul[c])//256+add[c]))
            clips[key] = (*im.size, bytes(rgba), None, (left, top))
        audio = {}
        for sid, (hz, count, seek, source_sha) in AUDIO.items():
            sound = get(14, sid)
            assert sound[2] >> 4 == 2 and sound[2]&1 == 0 and W["sha"](sound[9:]) == source_sha
            assert [5512,11025,22050,44100][(sound[2]>>2)&3] == hz
            assert struct.unpack_from("<Ih", sound, 3) == (count, seek)
            pcm = subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],
                                input=sound[9:],capture_output=True,check=True,timeout=30).stdout
            assert (count+seek)*2 <= len(pcm)
            path = temp / f"sound-{sid}.wav" if sid == 58 else out / f"sound-{sid}.wav"
            with wave.open(str(path), "wb") as wav:
                wav.setparams((1,2,hz,0,"NONE","not compressed"))
                wav.writeframes(pcm[seek*2:(seek+count)*2])
            sha = W["sha"](path.read_bytes())
            if sid == 58:
                # Reuse the already signed full #58 ground J1 asset, but
                # playback F82 must obey its distinct source outPoint.
                assert sha == W["sha"](j1.read_bytes())
                rel = "../stock-gaara-j1/sound-58.wav"
            else:
                rel = path.name
            audio[sid] = dict(id=sid,path=rel,hz=hz,count=count,seek=seek,source=source_sha,sha256=sha)
    png, width, height, rects = W["build_atlas"](clips)
    (out/"actor.png").write_bytes(png)
    cells = {key:[*rects[key], xy[0]/20,xy[1]/20,W["sha"](rgba[3::4]),W["sha"](rgba)] for key,(_,_,rgba,_,xy) in clips.items()}
    q, r, t = (bytes.fromhex(cues[f]) for f in (82, 98, 99))
    assert q[2]==2 and r[2]==0 and t[2:4]==b"\x08\x01"
    start_sounds = {
        82: dict(id=W["u16"](q), outPoint44=struct.unpack_from("<I",q,3)[0], tag=cues[82]),
        98: dict(id=W["u16"](r), tag=cues[98]),
        99: dict(id=W["u16"](t), level=list(struct.unpack_from("<HH",t,8)), envelopePos44=struct.unpack_from("<I",t,4)[0], tag=cues[99]),
    }
    manifest = dict(schema="gaara-air/v1",actor=500,source=SHA,outer=OUTER,labels=labels,
                    rows=rows,cells=cells,faces={},audio=audio,cues={f:[v["id"]] for f,v in start_sounds.items()},
                    startSounds=start_sounds,attackIds=attack_ids,atlas=dict(path="actor.png",width=width,height=height,sha256=W["sha"](png)))
    data=(json.dumps(manifest,separators=(",",":"),ensure_ascii=False)+"\n").encode()
    (out/"manifest.json").write_bytes(data)
    print(W["sha"](data),width,height,len(rows),len(cells),audio)

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for key in ("assets","ffdec","out","existing-j1"):
        p.add_argument("--"+key,type=Path,required=True)
    args=p.parse_args()
    export(args.assets,args.ffdec,args.out,args.existing_j1)
