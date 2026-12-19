#!/usr/bin/env python3
"""Export the seven authenticated original BVN 3.3 ROUND/FIGHT opening cues.

Accept the canonical main SWF or its exact #226 fight UI member. Requires
FFmpeg. Writes deterministic mono, native-rate WAV files and cue timing in
a private new directory outside the checkout. No SWF execution or upload.
"""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import struct
import subprocess
import tempfile
import wave
import zlib

MAIN_SHA = "5ddf9410af93872c2b988af81e2580d466cc0f87d5e885198687f129cc00ba3e"
FIGHT_UI_SHA = "5f0f85cb7ef3b7b03864c316e4522a42e14164457e07785ed671c4777239e010"
BINARY_ID, ROOT_ID, NUMBER_ID = 226, 194, 162
RATE, CHANNELS, SEEK = 11025, 1, 1661
SCHEMA = "bvn33-round-opening-audio/v1"
MANIFEST = "round-opening-audio.json"
# name, playable native samples, MPEG-2.5 frame count, raw MP3 SHA-256
CUES = {
    143: ("round", 6656, 16, "4c2b46df9619fe655806e4b317d7a691925311f299f177d9246bd82029a69d27"),
    150: ("round-1", 5984, 15, "04cb9520bc879e22dcf4d6d7d7d448ab751813046db8ea44699746f261dc68db"),
    153: ("round-2", 6320, 16, "48a10230b2e9d383938db64040c113aded7f69839aaa4f70d7cfba4433f03dda"),
    156: ("round-3", 7312, 17, "d4f93166619d9103ff252e1f3f6fdb87a60a25dcc7746a26613560fbd8956351"),
    159: ("round-4", 5328, 14, "990ee495cd432f4ec4e9a17d042529e04c19244eae06fb96f09d00b2ff01f903"),
    165: ("fight", 7984, 17, "15e3fbde15c74f9d5f5f5e6e48b9e0bb08953b237a753cccbdc71488e36568c5"),
    172: ("final-round", 13296, 28, "380fe3420ffbe1c417813cf034beb8ccc0737d26b68f3d3d3367ac81f425d8e4"),
}
ROOT_LABELS = {1: "stop", 10: "start", 55: "fight", 88: "stop",
               95: "start_final", 140: "go:fight"}
NUMBER_LABELS = {10: "r1", 27: "r2", 44: "r3", 61: "r4", 77: "r5"}
ROOT_SOUNDS = {12: 143, 58: 165, 97: 172}
NUMBER_SOUNDS = {16: 150, 33: 153, 50: 156, 66: 159}


def sha(data):
    return sha256(data).hexdigest()


def u16(data, at=0):
    return struct.unpack_from("<H", data, at)[0]


def tags(data, pos):
    while pos + 2 <= len(data):
        header = u16(data, pos)
        kind, size = header >> 6, header & 63
        pos += 2
        if size == 63:
            size = struct.unpack_from("<I", data, pos)[0]
            pos += 4
        if pos + size > len(data):
            raise ValueError("SWF tag exceeds authenticated file")
        yield kind, data[pos:pos + size]
        pos += size
        if kind == 0:
            return
    raise ValueError("missing SWF End")


def root_tag_start(body):
    return (5 + 4 * (body[0] >> 3) + 7) // 8 + 4


def read_hud(path):
    data = path.read_bytes()
    digest = sha(data)
    if digest == MAIN_SHA and data[:3] == b"FWS":
        body = data[8:]
        matches = [p[6:] for k, p in tags(body, root_tag_start(body))
                   if k == 87 and len(p) > 6 and u16(p) == BINARY_ID]
        if len(matches) != 1:
            raise ValueError("expected exactly one fight UI DefineBinaryData #226")
        data = matches[0]
        digest = sha(data)
    if digest != FIGHT_UI_SHA or data[:3] != b"CWS":
        raise ValueError("expected original authenticated fight UI SWF #226")
    body = zlib.decompress(data[8:])
    if len(body) + 8 != struct.unpack_from("<I", data, 4)[0]:
        raise ValueError("invalid fight UI SWF decompressed length")
    start = root_tag_start(body)
    if u16(body, start - 4) != 30 * 256:
        raise ValueError("canonical embedded fight UI file rate differs")
    return list(tags(body, start))


def definition(items, kind, ident):
    match = [data for k, data in items if k == kind and u16(data) == ident]
    if len(match) != 1:
        raise ValueError(f"missing or duplicate SWF tag {kind} #{ident}")
    return match[0]


def inspect_clip(sprite):
    frame, labels, sounds, placed_number = 1, {}, {}, []
    for kind, data in tags(sprite, 4):
        if kind == 1:
            frame += 1
        elif kind == 43:
            labels[frame] = data.split(b"\0", 1)[0].decode("utf-8")
        elif kind in (15, 89):
            if kind != 15 or frame in sounds or len(data) != 3 or data[2] != 0:
                raise ValueError(f"unexpected start-sound mode at F{frame}")
            sounds[frame] = u16(data)
        elif kind == 26 and data[0] & 2 and u16(data, 3) == NUMBER_ID:
            if not data[0] & 0x20 or not data.endswith(b"nummc\0"):
                raise ValueError("number sprite must be the actual authored nummc instance")
            placed_number.append(frame)
    return labels, sounds, placed_number


def check_tracks(items):
    root = definition(items, 39, ROOT_ID)
    number = definition(items, 39, NUMBER_ID)
    if u16(root, 2) != 317 or u16(number, 2) != 82:
        raise ValueError("opening root/number lengths differ")
    rl, rs, rp = inspect_clip(root)
    nl, ns, np = inspect_clip(number)
    if ({f: rl.get(f) for f in ROOT_LABELS} != ROOT_LABELS or nl != NUMBER_LABELS or
            {f: n for f, n in rs.items() if 10 <= f <= 140} != ROOT_SOUNDS or ns != NUMBER_SOUNDS or
            rp != [27] or np):
        raise ValueError("canonical ROUND/FIGHT sound or child placement timeline differs")


def mp3_bytes(items, ident, *, cues=CUES):
    tag = definition(items, 14, ident)
    _key, n, mpeg_frames, expected_sha = cues[ident]
    data = tag[9:]
    if tag[2] != 0x26 or struct.unpack_from("<Ih", tag, 3) != (n, SEEK) or sha(data) != expected_sha:
        raise ValueError(f"original DeclareSound #{ident} flags, seek, count or bytes differ")
    # Each cue uses mono MPEG-2.5 L3, 16kbps and 11025Hz, 104 bytes per
    # authored frame, no trailer. 576 decoded PCM frames per MPEG frame.
    if len(data) != mpeg_frames * 104:
        raise ValueError(f"unexpected MPEG size for sound #{ident}")
    for p in range(0, len(data), 104):
        h = int.from_bytes(data[p:p + 4], "big")
        if (h >> 21 != 0x7ff or (h >> 19) & 3 or (h >> 17) & 3 != 1 or
                (h >> 12) & 15 != 2 or (h >> 10) & 3 or (h >> 9) & 1 or (h >> 6) & 3 != 3):
            raise ValueError(f"unexpected original MPEG frame header for sound #{ident}")
    return data


def timing():
    # Root advances counted after entering its label (F10 or F95). Numeric
    # times are native child advances from the second gotoAndPlay, not root
    # callbacks. Same-wall native callback order belongs to the caller.
    return {
        143: {"track": "root", "sourceFrame": 12, "path": "normal", "uiAdvancesFromLabel": 2},
        150: {"track": "number", "sourceFrame": 16, "round": 1, "childStart": 10, "nativeAdvancesFromReset": 6},
        153: {"track": "number", "sourceFrame": 33, "round": 2, "childStart": 27, "nativeAdvancesFromReset": 6},
        156: {"track": "number", "sourceFrame": 50, "round": 3, "childStart": 44, "nativeAdvancesFromReset": 6},
        159: {"track": "number", "sourceFrame": 66, "round": 4, "childStart": 61, "nativeAdvancesFromReset": 5},
        165: {"track": "root", "sourceFrame": 58, "path": "both", "normalUiAdvancesFromLabel": 48,
              "finalUiAdvancesFromLabel": 49},
        172: {"track": "root", "sourceFrame": 97, "path": "final", "uiAdvancesFromLabel": 2},
    }


def write_cue(directory, ident, source, ffmpeg, *, cues=CUES, triggers=None):
    key, n, mpeg_frames, mp3_sha = cues[ident]
    pcm = subprocess.run(
        [ffmpeg, "-v", "error", "-xerror", "-f", "mp3", "-i", "pipe:0", "-map", "0:a:0",
         "-f", "s16le", "-c:a", "pcm_s16le", "pipe:1"],
        input=source, capture_output=True, check=True, timeout=30,
    ).stdout
    if len(pcm) != mpeg_frames * 576 * 2 or len(pcm) < (SEEK + n) * 2:
        raise ValueError(f"unexpected native decoder frame count for sound #{ident}")
    file = directory / (key + ".wav")
    with wave.open(str(file), "wb") as wav:
        wav.setparams((CHANNELS, 2, RATE, 0, "NONE", "not compressed"))
        wav.writeframes(pcm[SEEK * 2:(SEEK + n) * 2])
    data = file.read_bytes()
    return {"key": key, "file": file.name, "soundId": ident, "mimeType": "audio/wav",
            "rate": RATE, "channels": CHANNELS, "pcmFrames": n, "swfSeekSamples": SEEK,
            "sourceMp3Sha256": mp3_sha, "byteLength": len(data), "sha256": sha(data),
            "trigger": (timing() if triggers is None else triggers)[ident]}


def export(source, out, ffmpeg="ffmpeg"):
    repo = Path(__file__).resolve().parents[3]
    if out == repo or out.is_relative_to(repo) or out.exists() or out.is_symlink():
        raise ValueError("output must be new and private, outside the checkout")
    items = read_hud(source)
    check_tracks(items)
    sounds = {ident: mp3_bytes(items, ident) for ident in CUES}
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".round-opening-audio-", dir=out.parent) as name:
        destination = Path(name) / "pack"
        destination.mkdir(mode=0o700)
        manifest = {
            "schema": SCHEMA,
            "source": {"mainSha256": MAIN_SHA, "fightUiSha256": FIGHT_UI_SHA,
                       "binarySymbol": BINARY_ID, "rootSymbol": ROOT_ID, "numberSymbol": NUMBER_ID},
            "timing": {"nativeStageFpsDefault": 60, "rootUiFpsDefault": 30,
                       "normalEntry": 10, "finalEntry": 95, "numberPlayAtRoot": 27,
                       "numberResetAtRoot": 28, "finalGotoAtRoot": 140, "finalGotoTarget": 55,
                       "fightSignalAtRoot": 58, "completeAtRoot": 88, "defaultSoundGain": 0.7},
            "cues": [write_cue(destination, ident, source, ffmpeg) for ident, source in sounds.items()],
        }
        (destination / MANIFEST).write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        if out.exists() or out.is_symlink():
            raise ValueError("destination appeared during export; refusing to overwrite")
        destination.rename(out)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    try:
        export(args.source.resolve(), args.output.resolve(), args.ffmpeg)
    except (OSError, ValueError, struct.error, zlib.error, subprocess.SubprocessError) as exc:
        parser.exit(1, f"Round opening audio export refused: {exc}\n")
    print("Exported 7 authenticated source-rate ROUND/FIGHT audio cues.")


if __name__ == "__main__":
    main()
