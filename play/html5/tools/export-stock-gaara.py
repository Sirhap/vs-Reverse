#!/usr/bin/env python3
"""Original Gaara (fighter.xml startFrame=1, outer F2/#500), including layered sand."""
import argparse
import io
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

TOOLS = Path(__file__).parent
W = runpy.run_path(str(TOOLS / "export-stock-walk.py"))
T = runpy.run_path(str(TOOLS / "export-stock-title-menu.py"))
J = T["_SPRITES"]
SHA = "135efe01dae37992def9ced356a3c5154cfeb7c01d638e13a0adffd0e20133c1"
OUTER = (65536, 0, 0, 65582, -10, -455)
BODY = (20561, 0, 0, 90287, -225, -638)
HIT = (66712, 0, 0, 74692, 254, -512)
SAND = (-50, -50, -41, 0)
GROUPS = {
    "motion": {1, *range(10, 23), *range(45, 70), *range(1084, 1173)},
    "j1": set(range(126, 141)),
    "reactions": { *range(981, 992), *range(1005, 1013), 1018, *range(1025, 1034),
                  1034, 1041, *range(1049, 1055), *range(1064, 1075), *range(1192, 1215), *range(1222, 1243)},
}
CUES = {"motion": {1088: [496]}, "j1": {128: [58]}, "reactions": {1065: [486], 1074: [490], 1195: [497]}}
TRAILER = {486: bytes.fromhex("ff030c00000026"), 490: bytes.fromhex("3f0e0e00000001")}
AUDIO_PINS = {
    1: "05f18e9332465c9e6c5be736cd303b0e4ceb4ed8bd48a676ee34ba553442791a",
    58: "369de2228ca3bf2d5f1da9b046b106a1f4e994dd9a0e7f69eb4846995b720826",
    486: "55a1a086b0289c2dae66749411e14c1e44fe39d1ac577bbf963aa9660db5e00d",
    490: "d585e51aa1f54eea0a0f57414835697e29fc83d5a3c3bb2d15f404cf03f0a4fb",
    496: "df1fd3aef3a1e0ebca2122c9659c84761d2d0cbf117348683b6d150d9e40ceb0",
    497: "35ef4df5ee03a0dca21a68013f326df6ed8ac49888359705d5673db84934623e",
}

def export(assets, jar, out):
    source = assets / "fighter/gaara.swf"
    raw = source.read_bytes()
    assert W["sha"](raw) == SHA and W["sha"](jar.read_bytes()) == T["FFDEC_SHA"]
    config = (assets / "config/fighter.xml").read_bytes()
    assert W["sha"](config) == "b8efb5cc17d84f3215988b9a0cc689b0cd7401fdeafb0430463633bbe25c2624"
    fighter = ET.fromstring(config).find("./fighter[@id='gaara']")
    assert fighter.find("file").attrib == dict(url="assets/fighter/gaara.swf", startFrame="1")
    assert fighter.find("bgm").attrib == dict(url="assets/bgm/naruto.mp3", rate="70")
    root = W["load_timeline"](raw)
    get = lambda k, i: W["definition"](root, k, i)
    assert W["frame_states"](root, 2)[1][1] == {1: (500, OUTER, "mc")}
    actor = get(39, 500)
    assert W["u16"](actor, 2) == 1251
    assert W["frame_states"](W["tags"](get(39, 5), 4), 1)[0][1] == {1: (4, W["IDENTITY"], None)}
    assert W["rect"](get(32, 4), 2)[0] == (0, 1319, 0, 810)
    assert any(k == 76 and b"\x01\x00snd_hurt1\x00" in d for k, d in root)
    tags = list(W["tags"](actor, 4))
    wanted = set.union(*GROUPS.values())
    states = J["tracked_frames"](tags, wanted)
    labels, cues, envelopes, f = {}, {}, {}, 1
    for k, d in tags:
        if k == 43:
            labels[f] = d.rstrip(b"\0").decode()
        if f in wanted and k in (15, 89):
            assert k == 15
            info = d[2:]
            if info != b"\x00":
                assert (f, info.hex()) in [(1065, "080100000000e433bd32"), (1074, "0ab8240000010000000007535555")]
                end = struct.unpack_from("<I", info, 1)[0] if info[0] & 2 else None
                off = 5 if end is not None else 1
                assert info[off] == 1 and struct.unpack_from("<I", info, off+1)[0] == 0
                envelopes[f] = dict(level=struct.unpack_from("<HH", info, off+5), outPoint44=end, source=info.hex())
            cues.setdefault(f, []).append(W["u16"](d))
        if k == 1:
            f += 1
    assert cues == {f: ids for v in CUES.values() for f, ids in v.items()}
    assert {f: labels[f] for f in (1, 10, 45, 50, 55, 60, 65, 126, 144, 981, 988, 1005, 1018, 1084, 1192, 1222)} == {
        1:"站立",10:"走",45:"起跳",50:"跳",55:"跳中",60:"落",65:"落地",126:"砍1",144:"砍2",
        981:"防御",988:"防御恢复",1005:"被打",1018:"击飞",1084:"开场",1192:"胜利",1222:"失败"}
    sprite_counts = {19:18, 42:4, 47:4, 495:6}
    child = {}
    for i, count in sprite_counts.items():
        clip = get(39, i)
        assert W["u16"](clip, 2) == count
        leaves = J["tracked_frames"](W["tags"](clip, 4), set(range(1, count+1)))
        child[i] = []
        for label, slots in leaves.values():
            assert label is None and set(slots) == {1}
            leaf, mat, name, color = slots[1]
            assert name is None and color == J["COLOR_IDENTITY"] and mat[:4] == W["IDENTITY"][:4]
            child[i].append((leaf, mat))
    # Every visual instance (depth, root transform, original ColorTransform, independently ticking child).
    rows, variants = {}, {}
    for f, (_, slots) in states.items():
        layers = []
        markers = {n: v[1] for v in slots.values() if (n := v[2]) in ("bdmn", "k1atm")}
        assert all(v[2] in (None, "AImain", "bdmn", "k1atm") for v in slots.values())
        for d, (sym, mat, name, color) in sorted(slots.items()):
            if name is not None:
                if name in ("bdmn", "k1atm"):
                    assert sym == 5 and color == J["COLOR_IDENTITY"] and mat[1:3] == (0, 0)
                continue
            assert (mat[1:3] == (0, 0) or f == 1018 and sym == 478 and mat == (33868, -48286, 48286, 33868, -1032, 86)) and color[0] == J["COLOR_IDENTITY"][0]
            tint = color[1]
            assert tint == (0, 0, 0, 0) or f in GROUPS["j1"] and d in (25, 27) and tint == SAND
            cels = []
            for leaf, trans in child.get(sym, [(sym, W["IDENTITY"])]):
                key = str(leaf) + ("-sand" if tint == SAND else "")
                variants[key] = (leaf, tint)
                cels.append([key, trans])
            layers.append(dict(depth=d, symbol=sym, matrix=mat, color=tint, cells=cels))
        assert layers
        rows[f] = dict(layers=layers, body=markers.get("bdmn"), attack=markers.get("k1atm"))
        if f in GROUPS["j1"]:
            assert layers[0]["symbol"] == 19 and layers[0]["depth"] == 23 and len(layers[0]["cells"]) == 18
            assert markers.get("bdmn") == BODY
            assert markers.get("k1atm") == (HIT if f in (128, 129) else None)
    assert [l["symbol"] for l in rows[128]["layers"]] == [19, 64]
    assert [l["depth"] for l in rows[128]["layers"]] == [23, 27]
    # FFDec exports only genuine visual shape leaves (never the AI, body, or hit marks).
    leaves = {}
    with TemporaryDirectory() as temp:
        path = Path(temp)
        ids = sorted({leaf for leaf, _ in variants.values()})
        for fmt in ("png", "svg"):
            proc = subprocess.run(["java","-Djava.awt.headless=true","-Xmx520m","-jar",str(jar),"-selectid",",".join(map(str, ids)),
                 "-zoom","1","-format","shape:"+fmt,"-export","shape",str(path/fmt),str(source)],
                 capture_output=True,check=True,timeout=180)
            assert b"Export finished." in proc.stdout
        for i in ids:
            (l, r, top, b), _ = W["rect"](get(2, i), 2)
            assert T["translated_origin"](next((path/"svg").rglob(f"{i}.svg"))) == (-l/20, -top/20)
            im = Image.open(next((path/"png").rglob(f"{i}.png"))).convert("RGBA")
            assert im.size == (math.ceil((r-l)/20), math.ceil((b-top)/20))
            leaves[i] = (*im.size, im.tobytes(), (l, top))
    # Apply the source PlaceObject2 additive channels to *each leaf*, before alpha compositing.
    def clipped(key):
        leaf, tint=variants[key]
        w, h, raw, xy=leaves[leaf]
        data=bytearray(raw)
        if tint == SAND:
            for i in range(0, len(data), 4):
                if data[i+3]:
                    for c in range(3):
                        data[i+c] = max(0, min(255, data[i+c]+tint[c]))
        return w, h, bytes(data), None, xy
    out.mkdir(parents=True, exist_ok=True)
    for group, frames in GROUPS.items():
        dest=out/("stock-gaara-"+group)
        dest.mkdir(exist_ok=False)
        used={key for f in frames for layer in rows[f]["layers"] for key,_ in layer["cells"]}
        clips={key:clipped(key) for key in sorted(used)}
        png,w,h,rects=W["build_atlas"](clips)
        (dest/"actor.png").write_bytes(png)
        cells={key:[*rects[key],xy[0]/20,xy[1]/20,W["sha"](px[3::4]),W["sha"](px)] for key,(_,_,px,_,xy) in clips.items()}
        faces={}
        if group=="motion":
            for role,field in (("small","url"),("big","big_url"),("bar","bar_url"),("win","win_url")):
                name=fighter.find("face").get(field)
                buf=(assets.parent/name).read_bytes();im=Image.open(io.BytesIO(buf)).convert("RGBA")
                release=Path(name).name.replace("_","-")
                (dest/release).write_bytes(buf)
                faces[role]=dict(path=release,source=name,width=im.width,height=im.height,sha256=W["sha"](buf),alpha=W["sha"](im.tobytes()[3::4]))
        voices={role:[1] for role in ("hurt","hurtFly","die")} if group=="reactions" else {}
        audio={}
        for i in sorted({i for ids in [*CUES[group].values(),*voices.values()] for i in ids}):
            d=get(14,i);assert d[2]>>4==2 and not d[2]&1 and W["sha"](d[9:])==AUDIO_PINS[i]
            hz=[5512,11025,22050,44100][(d[2]>>2)&3];count,seek=struct.unpack_from("<Ih",d,3)
            data=d[9:];tail=TRAILER.get(i)
            if tail:
                assert data.endswith(tail);data=data[:-len(tail)]
            pcm=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],
                               input=data,capture_output=True,check=True).stdout
            assert seek>=0 and (count+seek)*2<=len(pcm)
            path=dest/f"sound-{i}.wav"
            with wave.open(str(path),"wb") as stream:
                stream.setparams((1,2,hz,0,"NONE","not compressed"));stream.writeframes(pcm[seek*2:(seek+count)*2])
            audio[i]=dict(id=i,path=path.name,hz=hz,count=count,seek=seek,source=AUDIO_PINS[i],sha256=W["sha"](path.read_bytes()))
        manifest=dict(schema="gaara-"+group+"/v1",actor=500,source=SHA,outer=OUTER,rows={f:rows[f] for f in sorted(frames)},
                      labels={f:labels[f] for f in sorted(frames) if f in labels},cells=cells,faces=faces,audio=audio,cues=CUES[group],
                      **({"voices":voices,"envelopes":envelopes} if group=="reactions" else {}),
                      atlas=dict(path="actor.png",width=w,height=h,sha256=W["sha"](png)))
        data=(json.dumps(manifest,separators=(",",":"),ensure_ascii=False)+"\n").encode()
        (dest/"manifest.json").write_bytes(data)
        print(group,W["sha"](data),w,h,len(rows),len(cells),audio)

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for name in ("assets","jar","out"):
        p.add_argument(name,type=Path)
    a=p.parse_args();export(a.assets,a.jar,a.out)
