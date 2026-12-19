#!/usr/bin/env python3
"""Produce original BVN 3.3 main OPTION art and music for a private web runtime."""
import argparse
from io import BytesIO
import json
from pathlib import Path
import runpy
import subprocess
import tempfile
import zipfile
import zlib

from PIL import Image

_TITLE = runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
_ROOT = runpy.run_path(str(Path(__file__).with_name("export-round-opening-audio.py")))
sha, check, ffdec, origin = (_TITLE[k] for k in ("sha", "check", "ffdec", "translated_origin"))
SETTING_SHA = "408ab3e08dba0137ae2dd710486a44508d5e93bb528a898414be227df5916f35"
BACK_SHA = "c1fc7b0e50d0f43f531ae84f2695437df76a03a8aefcd43cbd4921bf75a84d7b"


def render(jar, source, out, scratch, symbol, name):
    ffdec(jar, source, scratch / f"svg-{symbol}", f"{symbol}:1", str(symbol), "sprite", "svg")
    ffdec(jar, source, scratch / f"png-{symbol}", f"{symbol}:1", str(symbol), "sprite", "png")
    x, y = origin(next((scratch / f"svg-{symbol}").rglob("*.svg")))
    with Image.open(next((scratch / f"png-{symbol}").rglob("*.png"))) as image:
        if symbol == 9:
            check((x, y) == (0, 0) and image.size == (1504, 620),
                  f"original settings background anchor or bounds differ: {(x, y)}, {image.size}")
        raster = image.convert("RGBA")
        if symbol == 9:
            raster = raster.crop((0, 0, 800, 600))
        raster.save(out / name, optimize=True)
        return {"name": name, "sha256": sha((out / name).read_bytes()), "symbol": symbol,
                "frame": 1, "width": raster.width, "height": raster.height, "x": -x or 0, "y": -y or 0}


def export(main, jar, out):
    raw = main.read_bytes()
    check(sha(raw) == _TITLE["MAIN_SHA"], "unexpected original BVN main SWF")
    check(sha(jar.read_bytes()) == _TITLE["FFDEC_SHA"], "unexpected FFDec build")
    body = raw[8:]
    embedded = _ROOT["definition"](_ROOT["tags"](body, _ROOT["root_tag_start"](body)), 87, 2211)[6:]
    check(sha(embedded) == SETTING_SHA, "unexpected settings SWF #2211")
    settings = zlib.decompress(embedded[8:])
    start = _ROOT["root_tag_start"](settings)
    check(_ROOT["u16"](settings, start - 4) == 30 * 256, "unexpected settings SWF frame rate")
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as temp:
        scratch = Path(temp)
        source = scratch / "settings.swf"
        source.write_bytes(embedded)
        background = render(jar, source, out, scratch, 9, "background.png")
        arrow = render(jar, source, out, scratch, 3, "arrow.png")
    with zipfile.ZipFile(BytesIO(raw[526923:526923 + 65699574])) as archive:
        back = archive.read("assets/bgm/back.mp3")
    check(sha(back) == BACK_SHA and len(back) == 319427, "unexpected original settings music")
    dst = out / "back.mp3"
    dst.write_bytes(back)
    probe = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a:0",
                            "-show_entries", "stream=codec_name,sample_rate,channels,duration",
                            "-of", "json", str(dst)], capture_output=True, check=True)
    stream, = json.loads(probe.stdout)["streams"]
    check(stream["codec_name"] == "mp3", "unexpected settings music codec")
    music = {"name": dst.name, "sha256": BACK_SHA, "bytes": len(back),
             "sampleRate": int(stream["sample_rate"]), "channels": stream["channels"],
             "durationSeconds": float(stream["duration"])}
    manifest = {"version": 1, "sourceSha256": SETTING_SHA, "fps": 30,
                "background": background, "arrow": arrow, "music": music}
    target = out / "manifest.json"
    target.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(sha(target.read_bytes()))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main", type=Path, help="Canonical original BVN 3.3 main SWF")
    parser.add_argument("ffdec", type=Path, help="FFDec 26.6.0 JAR")
    parser.add_argument("output", type=Path, help="Private stock-settings output directory")
    args = parser.parse_args()
    export(args.main, args.ffdec, args.output)
