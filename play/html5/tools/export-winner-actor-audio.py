#!/usr/bin/env python3
"""Export original BVN 3.3 first-form fighter victory voices, not UI audio."""
import argparse
import json
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import wave
import zlib

SOURCE = runpy.run_path(str(Path(__file__).with_name("export-fighter-idle.py")))
SCHEMA = "bvn33-winner-actor-audio/v1"
MANIFEST = "winner-actor-audio.json"
RATE = 22050
PROFILES = {
    "ichigo": {
        "entry": 941, "hold": 963, "frame_count": 1173, "sound": 535,
        "tag_hex": "170200", "flags": 0x2a, "count": 58204, "seek": 1633,
        "channels": 1, "decoded_count": 61056,
        "mp3_sha": "8ee0c0ea26204751e7313ba4ab42aa7431ebd240806eb3e09add58ff82cbf8f5",
        "wav_sha": "a7bd41c860d557f68c2edefcf04976d9f488156ca83f5fef1481281db7cf8dba",
    },
    "naruto": {
        "entry": 1198, "hold": 1220, "frame_count": 1455, "sound": 679,
        "tag_hex": "a70202d7b10100", "flags": 0x2b, "count": 55872, "seek": 0,
        "channels": 2, "decoded_count": 55872,
        "mp3_sha": "19638d0a4011db85ba273c9e30b590f5b88b7b0ec09980da284d2ab30bcc9573",
        "wav_sha": "7d6859fee3061e7cd1ec89db7b72337a54b0fb390b7b141ddc4dc7e9173f2019",
    },
}


def clip_points(info):
    # SWF SOUNDINFO positions use a fixed 44.1 kHz grid independent of the
    # sound's native rate. Exact authored modes only: default or OutPoint.
    if info == bytes(1):
        return 0, None
    if len(info) == 5 and info[0] == 2:
        return 2, struct.unpack_from("<I", info, 1)[0]
    raise ValueError("unsupported victory StartSound flags or length")


def native_count(count, outpoint):
    if outpoint is None:
        return count
    # The sample at native n belongs to the half-open clip iff
    # n * 44100 / RATE < outpoint; rounding down would omit a valid sample.
    stop = (outpoint * RATE + 44099) // 44100
    if not 0 < stop <= count:
        raise ValueError("victory OutPoint outside source sample window")
    return stop


def verify_track(actor, spec):
    frame = 1
    labels, sounds = [], []
    start, end = spec["entry"], spec["hold"]
    for kind, data in SOURCE["tags"](actor, 4):
        if kind == 1:
            frame += 1
        elif start <= frame <= end:
            if kind == 43:
                labels.append((frame, data.split(bytes(1), 1)[0].decode("utf-8")))
            elif kind in (15, 89):
                sounds.append((frame, kind, data))
    expected = (start + 5, 15, bytes.fromhex(spec["tag_hex"]))
    if (frame != spec["frame_count"] + 1 or SOURCE["u16"](actor, 2) != spec["frame_count"]
            or labels != [(start, "胜利")] or sounds != [expected]):
        raise ValueError("original victory label or exact StartSound differs")
    return clip_points(expected[2][2:])


def verify_source(fighter, raw):
    digest, actor_id, *_ = SOURCE["SOURCE"][fighter]
    if SOURCE["sha"](raw) != digest:
        raise ValueError(f"unrecognized canonical {fighter} source hash")
    items = SOURCE["load_timeline"](raw)
    slots = SOURCE["frame_states"](items, 2)[1][1]
    if set(slots) != {1} or slots[1][0] != actor_id or slots[1][2] != "mc":
        raise ValueError("original first-form actor F2 placement differs")
    spec = PROFILES[fighter]
    flags, outpoint = verify_track(SOURCE["definition"](items, 39, actor_id), spec)
    tag = SOURCE["definition"](items, 14, spec["sound"])
    mp3 = tag[9:]
    if (len(tag) < 10 or tag[2] != spec["flags"] or
            struct.unpack_from("<Ih", tag, 3) != (spec["count"], spec["seek"]) or
            SOURCE["sha"](mp3) != spec["mp3_sha"]):
        raise ValueError("original victory DefineSound metadata or bytes differ")
    return digest, actor_id, flags, outpoint, mp3


def write_cue(directory, fighter, facts, ffmpeg):
    digest, actor_id, flags, outpoint, mp3 = facts
    spec = PROFILES[fighter]
    width = 2 * spec["channels"]
    n = native_count(spec["count"], outpoint)
    begin = spec["seek"]
    pcm = subprocess.run(
        [ffmpeg, "-v", "error", "-xerror", "-f", "mp3", "-i", "pipe:0", "-map", "0:a:0",
         "-f", "s16le", "-c:a", "pcm_s16le", "pipe:1"],
        input=mp3, capture_output=True, check=True, timeout=30,
    ).stdout
    if len(pcm) != spec["decoded_count"] * width or not 0 <= begin <= begin + n <= spec["decoded_count"]:
        raise ValueError("unexpected victory decoder native frame count")
    file = directory / f"{fighter}-winner.wav"
    with wave.open(str(file), "wb") as wav:
        wav.setparams((spec["channels"], 2, RATE, 0, "NONE", "not compressed"))
        wav.writeframes(pcm[begin * width:(begin + n) * width])
    data = file.read_bytes()
    sha = SOURCE["sha"](data)
    if sha != spec["wav_sha"]:
        raise ValueError("victory PCM pin differs")
    return {
        "key": fighter, "file": file.name, "soundId": spec["sound"], "mimeType": "audio/wav",
        "rate": RATE, "channels": spec["channels"], "pcmFrames": n, "swfSeekSamples": begin,
        "sourcePcmFrames": spec["count"], "sourceMp3Sha256": spec["mp3_sha"],
        "byteLength": len(data), "sha256": sha,
        "trigger": {"track": "actor", "actorSymbol": actor_id, "sourceSha256": digest,
                    "outerFrame": 2, "entryFrame": spec["entry"], "sourceFrame": spec["entry"] + 5,
                    "actorAdvancesFromLabel": 5, "startSoundFlags": flags, "outPoint44100": outpoint},
    }


def export(originals, out, ffmpeg="ffmpeg"):
    repo = Path(__file__).resolve().parents[3]
    if out.is_symlink():
        raise ValueError("output must be new and private, outside the checkout")
    out = out.resolve()
    if out == repo or out.is_relative_to(repo) or out.exists():
        raise ValueError("output must be new and private, outside the checkout")
    verified = {key: verify_source(key, (originals / f"{key}.swf").read_bytes()) for key in PROFILES}
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".winner-actor-audio-", dir=out.parent) as name:
        destination = Path(name) / "pack"
        destination.mkdir(mode=0o700)
        manifest = {
            "schema": SCHEMA,
            "timing": {"actorFpsDefault": 30, "defaultSoundGain": 0.7},
            "cues": [write_cue(destination, key, facts, ffmpeg) for key, facts in verified.items()],
        }
        (destination / MANIFEST).write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        if out.exists() or out.is_symlink():
            raise ValueError("destination appeared during export; refusing to overwrite")
        destination.rename(out)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("originals", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    try:
        export(args.originals, args.output, args.ffmpeg)
    except (OSError, ValueError, struct.error, zlib.error, subprocess.SubprocessError) as exc:
        parser.exit(1, f"Victory actor audio export refused: {exc}\n")
    print("Exported original first-form Ichigo and Naruto victory voices.")


if __name__ == "__main__":
    main()
