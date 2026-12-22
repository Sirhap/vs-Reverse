#!/usr/bin/env python3
"""Rebuild the four existing stock grounded-jump files from a verified BVN 3.3 archive."""
import argparse
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import wave

from PIL import Image

GROUND = runpy.run_path(str(Path(__file__).with_name("export-stock-ground-dash-fx.py")))
SWF, check, sha = GROUND["SWF"], GROUND["check"], GROUND["SHA"]
ROWS = (
    ("jump", 181, 38, 22, 8, 7, 11025, 8064, 0,
     "55a1a086b0289c2dae66749411e14c1e44fe39d1ac577bbf963aa9660db5e00d",
     "c1e692d973f8be4393c4328be6129447738ed340b2351c091c119e4448e28bc7",
     "36db89cab9d455e292554f98715a92dded8579203a3c32117d75cca606ebb7e3"),
    ("land", 196, 37, 17, 7, 17, 22050, 3990, 1671,
     "a133c05c9d6176b9f8c26dfa3e767da142c09c9f86a6c5d49149480d5a2a788b",
     "2745e8f4266994cbbb71aa9f8f6d0b48121ca6eb50ccb2b38fdefb5e12b423e5",
     "c8d6d02fddc9b3f85890b6edc0b645f3f47af690da840f4e7f9a3c24fbda38bd"),
)


def export(main, jar, out, ffmpeg="ffmpeg"):
    out = GROUND["KO"]["private_output"](out)
    check(sha(jar.read_bytes()) == GROUND["TITLE"]["FFDEC_SHA"], "unexpected FFDec jar")
    raw, _, items = GROUND["source"](main)
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as name:
        tmp = Path(name)
        effect = tmp / "effect.swf"
        effect.write_bytes(raw)
        pack = tmp / "pack"
        pack.mkdir()
        for key, sprite, width, height, visible, sound, rate, samples, seek, mp3_pin, png_pin, wav_pin in ROWS:
            dst = tmp / key
            GROUND["TITLE"]["ffdec"](jar, effect, dst, f"{sprite}:1-9", str(sprite), "sprite", "png")
            frames = sorted(dst.rglob("*.png"), key=lambda p: int(p.stem))
            check([p.stem for p in frames] == list(map(str, range(1, 10))), "incomplete effect frames")
            atlas = Image.new("RGBA", (width * len(frames), height))
            for index, path in enumerate(frames):
                with Image.open(path) as image:
                    check(image.mode == "RGBA" and image.size == (width, height) and
                          bool(image.getbbox()) == (index < visible), "incorrect jump frame")
                    atlas.paste(image, (index * width, 0))
            png = pack / f"{key}.png"
            atlas.save(png, compress_level=6)
            check(sha(png.read_bytes()) == png_pin, "original jump atlas mismatch")

            tag, *_ = SWF.definition(items, 14, sound)
            mp3 = tag[9:]
            check(struct.unpack_from("<Ih", tag, 3) == (samples, seek) and sha(mp3) == mp3_pin,
                  "incorrect jump DefineSound")
            if sound == 7:
                # The authored payload ends in 7 bytes after the last complete MP3 frame.
                check(mp3[1456:] == bytes.fromhex("ff030c00000026"), "unexpected sound #7 tail")
                mp3 = mp3[:1456]
            pcm = subprocess.run([ffmpeg, "-v", "error", "-xerror", "-f", "mp3", "-i", "pipe:0",
                                  "-map", "0:a:0", "-f", "s16le", "-c:a", "pcm_s16le", "pipe:1"],
                                 input=mp3, capture_output=True, timeout=30, check=True).stdout
            check(len(pcm) >= (seek + samples) * 2, "truncated source PCM")
            wav = pack / f"{key}.wav"
            with wave.open(str(wav), "wb") as stream:
                stream.setparams((1, 2, rate, 0, "NONE", "not compressed"))
                stream.writeframes(pcm[2 * seek:2 * (seek + samples)])
            check(sha(wav.read_bytes()) == wav_pin, "original jump PCM mismatch")
        pack.rename(out)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for arg in ("main", "jar", "out"):
        parser.add_argument(arg, type=Path)
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    export(args.main, args.jar, args.out, args.ffmpeg)
