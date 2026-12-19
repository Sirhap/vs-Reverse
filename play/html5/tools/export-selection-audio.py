#!/usr/bin/env python3
"""Privately export original BVN 3.3 selection music and authored menu cues."""
import argparse
import io
import json
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import xml.etree.ElementTree as ET
import zipfile

AUDIO = runpy.run_path(str(Path(__file__).with_name("export-normal-ko-audio.py")))
SWF = AUDIO["SOURCE"]
SCHEMA = "bvn33-selection-audio/v1"
MANIFEST = "selection-audio.json"
ZIP_ID = 222
ZIP_SHA = "ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14"
PRELOAD_FILE = "assets/config/preload.xml"
PRELOAD_SHA = "ac0b7253b290e03e2e5be994522fe027f734cda641481547a878059300f918e9"
BGM_FILE = "assets/bgm/select.mp3"
BGM_SHA = "f499d2d504ed60a424d64f44d22dfc104469e8681305a511190f57a8c993e5f5"
BGM_BYTES, BGM_RATE, BGM_CHANNELS, BGM_DECODED_FRAMES = 238591, 16000, 2, 929088
# Source menu sound artifacts use same authenticated MPEG2-mono window
# representation as the main movie's normal KO calls, with different IDs.
CUES = {
    223: ("focus", "snd_menu1", 6341, 1664, 9216,
          "5886ff27bf7d1a36ba9dcabbf48c5fa9eb0d2fa903d39f343c22077236970b4d",
          "2fc458ed237b4945bdc05156028ee430865aad032b144937ed2f642ae4fc9eb0"),
    224: ("confirm", "snd_menu2", 13750, 3016, 16704,
          "198ba5abb4a05f25d94ffa2f6a6b020d4b0d18ebcd3063e8196c389591136808",
          "db4e207748972f0c171f00758ca2bafeebebf0cef9300fb2b2c8150055b91694"),
}


def check_preload(raw):
    root = ET.fromstring(raw)
    group = root.findall("bgm")
    if root.tag != "preload" or len(group) != 1 or group[0].get("path") != "assets/bgm":
        raise ValueError("original selection BGM preload group differs")
    if [item.text for item in group[0].findall("item")].count("select.mp3") != 1:
        raise ValueError("original selection BGM preload registration differs")


def embedded_bgm(items):
    record = SWF["definition"](items, 87, ZIP_ID)
    archive_bytes = record[6:]
    if len(archive_bytes) != 65699574 or record[2:6] != bytes(4) or SWF["sha"](archive_bytes) != ZIP_SHA:
        raise ValueError("canonical asset ZIP #222 differs")
    with zipfile.ZipFile(io.BytesIO(archive_bytes)) as archive:
        paths = archive.namelist()
        if paths.count(PRELOAD_FILE) != 1 or paths.count(BGM_FILE) != 1:
            raise ValueError("missing or duplicate original music sources")
        preload = archive.read(PRELOAD_FILE)
        if SWF["sha"](preload) != PRELOAD_SHA:
            raise ValueError("canonical preload.xml differs")
        check_preload(preload)
        data = archive.read(BGM_FILE)
    if len(data) != BGM_BYTES or SWF["sha"](data) != BGM_SHA:
        raise ValueError("canonical select.mp3 bytes differ")
    return data


def read_main(path):
    raw = path.read_bytes()
    if SWF["sha"](raw) != SWF["MAIN_SHA"] or raw[:3] != b"FWS":
        raise ValueError("expected exact canonical BVN 3.3 main SWF")
    body = raw[8:]
    items = list(SWF["tags"](body, SWF["root_tag_start"](body)))
    AUDIO["verify_classes"](items, {ident: row[1] for ident, row in CUES.items()})
    return embedded_bgm(items), {ident: AUDIO["read_sound"](items, ident, row) for ident, row in CUES.items()}


def bgm_channels_rate(data):
    if len(data) < 14 or data[:6] != b"ID3\x03\0\0":
        raise ValueError("unexpected original select.mp3 ID3v2 header")
    extent = 0
    for b in data[6:10]:
        if b & 0x80:
            raise ValueError("invalid original select.mp3 ID3v2 extent")
        extent = (extent << 7) | b
    end = 10 + extent
    if end + 4 > len(data):
        raise ValueError("truncated original select.mp3 MPEG header")
    frame = int.from_bytes(data[end:end + 4], "big")
    if frame >> 21 != 0x7ff or (frame >> 19) & 3 != 2 or (frame >> 17) & 3 != 1:
        raise ValueError("unexpected original select.mp3 MPEG version or layer")
    rate_index = (frame >> 10) & 3
    if rate_index == 3:
        raise ValueError("invalid original select.mp3 MPEG sample rate")
    return (1 if (frame >> 6) & 3 == 3 else 2), (22050, 24000, 16000)[rate_index]


def music_desc():
    # KyoBGSounder.playsnd calls Sound.play(0, int.MAX_VALUE, transform).
    # The source keeps one running Sound through all selection substates.
    return {
        "key": "select", "file": "select.mp3", "mimeType": "audio/mpeg", "archivePath": BGM_FILE,
        "rate": BGM_RATE, "channels": BGM_CHANNELS, "decodedPcmFrames": BGM_DECODED_FRAMES,
        "byteLength": BGM_BYTES, "sha256": BGM_SHA,
        "trigger": {"start": "selection-build", "stop": "selection-destroy", "loop": "full-file",
                    "repeatCount": 2147483647, "persistBetweenSelectionSteps": True, "restartSameSound": False},
    }


def verify_mp3_decode(data, ffmpeg):
    if bgm_channels_rate(data) != (BGM_CHANNELS, BGM_RATE):
        raise ValueError("original selection BGM channels or sample rate differ")
    pcm = subprocess.run(
        [ffmpeg, "-v", "error", "-xerror", "-f", "mp3", "-i", "pipe:0", "-map", "0:a:0",
         "-f", "s16le", "-c:a", "pcm_s16le", "pipe:1"],
        input=data, capture_output=True, check=True, timeout=30,
    ).stdout
    if len(pcm) != BGM_DECODED_FRAMES * BGM_CHANNELS * 2:
        raise ValueError("unexpected original select.mp3 decoded frame count")


def export(main, out, ffmpeg="ffmpeg"):
    out = AUDIO["private_output"](out)
    track, raw = read_main(main)
    verify_mp3_decode(track, ffmpeg)
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".selection-audio-", dir=out.parent) as name:
        target = Path(name) / "pack"
        target.mkdir(mode=0o700)
        (target / "select.mp3").write_bytes(track)
        manifest = {
            "schema": SCHEMA,
            "source": {"mainSha256": SWF["MAIN_SHA"], "assetZipSymbol": ZIP_ID,
                       "assetZipSha256": ZIP_SHA, "preloadSha256": PRELOAD_SHA},
            "settings": {"defaultSoundGain": 0.7, "defaultBgmGain": 0.7},
            "bgm": music_desc(),
            "cues": [AUDIO["write_cue"](target, ident, row, raw[ident],
                                       {"track": "selection-call", "event": "selection-" + row[0],
                                        "oneShot": True}, ffmpeg)
                     for ident, row in CUES.items()],
        }
        (target / MANIFEST).write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        if out.exists() or out.is_symlink():
            raise ValueError("destination appeared during export; refusing to overwrite")
        target.rename(out)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("canonical_main", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    try:
        export(args.canonical_main, args.output, args.ffmpeg)
    except (OSError, ValueError, struct.error, subprocess.SubprocessError, zipfile.BadZipFile, ET.ParseError) as exc:
        parser.exit(1, f"Selection audio export refused: {exc}\n")
    print("Exported original character-selection BGM, focus and confirm cues.")


if __name__ == "__main__":
    main()
