#!/usr/bin/env python3
"""Extract original title cels and menu audio privately from canonical BVN 3.3.

FFDec is an offline renderer only. The packaged runtime receives RGBA cels,
source geometry, and sound buffers. No SWF is a browser dependency.
"""
import argparse
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import re
import runpy
import struct
import subprocess
import tempfile
import xml.etree.ElementTree as ET
import wave
import zipfile
import zlib

from PIL import Image

_ROOT = runpy.run_path(str(Path(__file__).with_name("export-round-opening-audio.py")))
_SPRITES = runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
MAIN_SHA = _ROOT["MAIN_SHA"]
TITLE_SHA = "e445ab1bade01415c52395aafae13d10cb14b987d5ab036b0a63570ce3fa4a8f"
UI_SHA = "c1f865c30b219b4b9687df32e7933fd1facf0bb8f6565101ba1ee550c260faf7"
OP_SHA = "67837549905e76d26ec3084e4f906b8cb2d23fc464dc6d9d0b1b5c51b7520929"
MENU_MP3 = "5d5fbbd3e6a5ae61b7f940e2f3d14cb02c19894c09e3d7c176a8ef021691049f"
MENU_PCM = "6fa124f4e5a142db49160beabe8672c9879e1658b4cb1f32f06213cb646b690e"
FFDEC_SHA = "3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3"
PERIOD = 120


def sha(data):
    return sha256(data).hexdigest()


def check(condition, reason):
    if not condition:
        raise ValueError(reason)


def tag(code, data=b""):
    n = len(data)
    return (struct.pack("<H", code << 6 | n) if n < 63
            else struct.pack("<HI", code << 6 | 63, n)) + data


def project_title(raw, last, hold):
    body = zlib.decompress(raw[8:])
    _, start = _SPRITES["rect"](body)
    start += 4
    rows, count = [], 0
    for code, payload in _SPRITES["tags"](body, start):
        if code == 39:
            symbol = _SPRITES["u16"](payload)
            if symbol == 19:
                # logo_mc's original frame1 sets visible=false. Offline
                # rendering ignores this script; keep an empty sprite instead.
                payload = struct.pack("<HH", 19, 1) + tag(1) + tag(0)
            if symbol == 64:
                frames = []
                for code2, payload2 in _SPRITES["tags"](payload, 4):
                    frames.append(tag(code2, payload2))
                    count += int(code2 == 1)
                    if count == last:
                        break
                check(count == last, "missing authored title root frame")
                payload = (struct.pack("<HH", 64, last + hold) + b"".join(frames)
                           + tag(1) * hold + tag(0))
        rows.append(tag(code, payload))
    check(count == last, "missing authored title sprite")
    data = body[:start] + b"".join(rows)
    return raw[:4] + struct.pack("<I", len(data) + 8) + zlib.compress(data)


def ffdec(jar, swf, out, selector, ids, asset, fmt):
    result = subprocess.run(["java", "-jar", str(jar), "-selectid", ids,
                             *([] if not selector else ["-select", selector]),
                             "-zoom", "1", "-format", asset + ":" + fmt,
                             "-export", asset, str(out), str(swf)], capture_output=True)
    check(result.returncode == 0, result.stderr.decode(errors="replace"))


def translated_origin(path):
    g = next(iter(ET.parse(path).getroot()))
    values = [float(v) for v in re.findall(r"-?\d+(?:\.\d+)?", g.get("transform", ""))]
    check(len(values) == 6 and values[:4] == [1, 0, 0, 1], "unrecognized FFDec crop origin")
    return tuple(values[4:])


def extract_title_frames(jar, raw, output):
    result = {}
    for name, end, hold, first, count in (
        ("enter", 75, 0, 2, 49), ("opener", 75, 0, 65, 11),
        ("title-hold", 50, PERIOD, 50, PERIOD), ("menu-hold", 75, PERIOD, 75, PERIOD),
    ):
        with tempfile.TemporaryDirectory() as temp:
            td = Path(temp)
            swf = td / (name + ".swf")
            swf.write_bytes(project_title(raw, end, hold))
            ffdec(jar, swf, td / "ref", "64:" + str(first), "64", "sprite", "svg")
            origin = translated_origin(next((td / "ref").rglob("*.svg")))
            check(all(v.is_integer() for v in origin), "title uses an unexpected fractional stage origin")
            x, y = map(int, origin)
            ffdec(jar, swf, td / "raw", f"64:{first}-{first+count-1}", "64", "sprite", "png")
            frame_dir = next((td / "raw").iterdir())
            sequence = []
            for f in range(first, first + count):
                with Image.open(frame_dir / f"{f}.png") as src:
                    check(src.width >= x + 800 and src.height >= y + 600, "original crop misses the stage")
                    dest = output / f"{name}-{f-first}.png"
                    stage = src.convert("RGBA").crop((x, y, x + 800, y + 600))
                    stage.save(dest, optimize=True)
                sequence.append({"name": dest.name, "sha256": sha(dest.read_bytes())})
            if hold:
                check(len({e["sha256"] for e in sequence}) > 30, "nested title cycles did not advance")
            result[name] = sequence
    return result


def extract_buttons(jar, raw, out):
    with tempfile.TemporaryDirectory() as temp:
        td = Path(temp)
        swf = td / "common.swf"
        swf.write_bytes(raw)
        result = {}
        for ident, name in ((10, "menu-glow"), (12, "submenu-glow")):
            ffdec(jar, swf, td / f"png-{ident}", None, str(ident), "shape", "png")
            ffdec(jar, swf, td / f"svg-{ident}", None, str(ident), "shape", "svg")
            src = next((td / f"png-{ident}").rglob("*.png"))
            dest = out / f"{name}.png"
            dest.write_bytes(src.read_bytes())
            bounds = translated_origin(next((td / f"svg-{ident}").rglob("*.svg")))
            with Image.open(dest) as im:
                result[name] = {"name": dest.name, "sha256": sha(dest.read_bytes()),
                                "width": im.width, "height": im.height, "x": -bounds[0], "y": -bounds[1] - 5}
        return result


def extract_audio(raw, data, out):
    with zipfile.ZipFile(BytesIO(raw[526923:526923 + 65699574])) as z:
        op = z.read("assets/bgm/op.mp3")
    check(sha(op) == OP_SHA, "unrecognized native title OP")
    cue = _ROOT["definition"](data, 14, 2214)
    check(struct.unpack_from("<Ih", cue, 3) == (37216, 1671), "unrecognized original menu5 envelope")
    check(sha(cue[9:]) == MENU_MP3, "unrecognized menu5 MP3")
    ffmpeg = subprocess.run(["ffmpeg", "-v", "error", "-f", "mp3", "-i", "pipe:0",
                             "-f", "s16le", "-acodec", "pcm_s16le", "pipe:1"],
                            input=cue[9:], capture_output=True, check=True)
    pcm = ffmpeg.stdout[1671 * 2:(1671 + 37216) * 2]
    check(sha(pcm) == MENU_PCM, "unrecognized decoded original menu cue")
    (out / "op.mp3").write_bytes(op)
    with wave.open(str(out / "opener.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(22050)
        w.writeframes(pcm)
    return {"music": {"name": "op.mp3", "sha256": OP_SHA},
            "opener": {"name": "opener.wav", "sha256": sha((out / "opener.wav").read_bytes())}}


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("main", type=Path)
    p.add_argument("ffdec", type=Path)
    p.add_argument("private_out", type=Path)
    opts = p.parse_args()
    raw = opts.main.read_bytes()
    check(sha(raw) == MAIN_SHA and sha(opts.ffdec.read_bytes()) == FFDEC_SHA, "source pin mismatch")
    body = raw[8:]
    data = list(_ROOT["tags"](body, _ROOT["root_tag_start"](body)))
    title = _ROOT["definition"](data, 87, 2215)[6:]
    ui = _ROOT["definition"](data, 87, 225)[6:]
    check(sha(title) == TITLE_SHA and sha(ui) == UI_SHA, "original embedded member pin mismatch")
    opts.private_out.mkdir(parents=True, exist_ok=True)
    audio = extract_audio(raw, data, opts.private_out)
    buttons = extract_buttons(opts.ffdec, ui, opts.private_out)
    frames = extract_title_frames(opts.ffdec, title, opts.private_out)
    manifest = {"schema": "bvn33-stock-title-menu/v1", "titleBinary": TITLE_SHA, "commonUIBinary": UI_SHA,
                "audio": audio, "buttons": buttons, "frames": frames}
    path = opts.private_out / "manifest.json"
    path.write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(sha(path.read_bytes()))


if __name__ == "__main__":
    main()
