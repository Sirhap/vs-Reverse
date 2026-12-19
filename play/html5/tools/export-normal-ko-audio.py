#!/usr/bin/env python3
"""Export the original ordinary BVN 3.3 KO impact and announcer privately."""
import argparse
import json
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import wave
import zlib

SOURCE = runpy.run_path(str(Path(__file__).with_name("export-round-opening-audio.py")))
SCHEMA = "bvn33-normal-ko-audio/v1"
MANIFEST = "normal-ko-audio.json"
RATE, SEEK, CHANNELS = 22050, 1671, 1
# key, linked class, native playable samples, raw payload bytes, decoded
# native PCM count before seek, original MP3 SHA-256, exported WAV SHA-256.
SPECS = {
    2218: ("ko-impact", "snd_over_hit", 57152, 10816, 59904,
           "de799dc75cda95e5fde8d762ed2b5a6cf8cf09ce32be8dc74d19e261aadbf4d9",
           "9a36b9bcf74a0f846706d009ca6b2881c553e16bb2c1eabc4a3332ca60aa3b02"),
    2216: ("ko", "snd_ko", 19264, 3952, 21888,
           "c126d0a796f155e765b58acfa249262db72966df2c3a8e456e75d08a198b9bd9",
           "91c57b7961a3bec2ba9e77033b410d1621ee425933cfd2751bf9bca9af2a5405"),
}


def verify_classes(items, expected):
    names = {}
    for code, payload in items:
        if code != 76:
            continue
        offset = 2
        for _ in range(SOURCE["u16"](payload)):
            ident = SOURCE["u16"](payload, offset)
            end = payload.index(0, offset + 2)
            if ident in expected:
                if ident in names:
                    raise ValueError("duplicate original KO SymbolClass")
                names[ident] = payload[offset + 2:end].decode("utf-8")
            offset = end + 1
        if offset != len(payload):
            raise ValueError("unexpected SymbolClass trailing data")
    if names != expected:
        raise ValueError("original KO SymbolClass names differ")


def read_main(path):
    data = path.read_bytes()
    if SOURCE["sha"](data) != SOURCE["MAIN_SHA"] or data[:3] != b"FWS":
        raise ValueError("expected exact canonical BVN 3.3 main SWF")
    body = data[8:]
    items = list(SOURCE["tags"](body, SOURCE["root_tag_start"](body)))
    # Confirm the exclusion gate is not a guessed numeric alias. The
    # enhanced cue is never decoded or emitted by this ordinary KO exporter.
    verify_classes(items, {**{ident: row[1] for ident, row in SPECS.items()}, 2217: "snd_ko_bs"})
    return items


def read_sound(items, ident, row, *, seek=SEEK):
    _, _, n, payload_bytes, _, mp3_sha, _ = row
    tag = SOURCE["definition"](items, 14, ident)
    raw = tag[9:]
    if (len(tag) < 10 or tag[2] != 0x2a or struct.unpack_from("<Ih", tag, 3) != (n, seek)
            or len(raw) != payload_bytes or SOURCE["sha"](raw) != mp3_sha):
        raise ValueError("original KO DefineSound rate, seek, count or bytes differ")
    return raw


def trigger_rows():
    # FightUI.playKO: standalone SoundCtrl calls, not sounds embedded in
    # #194's KO MovieClip. Timer uses real elapsed time, not UI frames.
    return {
        2218: {"track": "fight-ui-call", "event": "normal-ko-impact", "elapsedMs": 0},
        2216: {"track": "fight-ui-call", "event": "normal-ko-card", "elapsedMs": 500,
               "rootFrame": 145, "excludedActorActionStates": [12, 13]},
    }


def write_cue(directory, ident, row, raw, trigger, ffmpeg, *, seek=SEEK):
    key, sound_class, n, _, decoded_count, mp3_sha, wav_sha = row
    pcm = subprocess.run(
        [ffmpeg, "-v", "error", "-xerror", "-f", "mp3", "-i", "pipe:0", "-map", "0:a:0",
         "-f", "s16le", "-c:a", "pcm_s16le", "pipe:1"],
        input=raw, capture_output=True, check=True, timeout=30,
    ).stdout
    if len(pcm) != decoded_count * 2 or not 0 <= seek <= seek + n <= decoded_count:
        raise ValueError("unexpected native KO decoder frame count")
    file = directory / (key + ".wav")
    with wave.open(str(file), "wb") as wav:
        wav.setparams((CHANNELS, 2, RATE, 0, "NONE", "not compressed"))
        wav.writeframes(pcm[seek * 2:(seek + n) * 2])
    data = file.read_bytes()
    if SOURCE["sha"](data) != wav_sha:
        raise ValueError("native KO PCM pin differs")
    return {"key": key, "file": file.name, "soundId": ident, "soundClass": sound_class,
            "mimeType": "audio/wav", "rate": RATE, "channels": CHANNELS, "pcmFrames": n,
            "swfSeekSamples": seek, "sourceMp3Sha256": mp3_sha, "byteLength": len(data),
            "sha256": wav_sha, "trigger": trigger}


def private_output(out):
    repo = Path(__file__).resolve().parents[3]
    if out.is_symlink():
        raise ValueError("output must be new and private, outside the checkout")
    out = out.resolve()
    if out == repo or out.is_relative_to(repo) or out.exists():
        raise ValueError("output must be new and private, outside the checkout")
    return out


def export(main, out, ffmpeg="ffmpeg"):
    out = private_output(out)
    items = read_main(main)
    raw = {ident: read_sound(items, ident, row) for ident, row in SPECS.items()}
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".normal-ko-audio-", dir=out.parent) as name:
        target = Path(name) / "pack"
        target.mkdir(mode=0o700)
        manifest = {
            "schema": SCHEMA,
            "source": {"mainSha256": SOURCE["MAIN_SHA"], "fightUiBinarySymbol": 226, "fightUiRootSymbol": 194},
            "timing": {"normalKoDelayMs": 500, "koCardEntryFrame": 145, "koCardCompleteFrame": 190,
                       "defaultSoundGain": 0.7, "enhancedAnnouncerExcluded": 2217},
            "cues": [write_cue(target, ident, row, raw[ident], trigger_rows()[ident], ffmpeg)
                     for ident, row in SPECS.items()],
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
    except (OSError, ValueError, struct.error, zlib.error, subprocess.SubprocessError) as exc:
        parser.exit(1, f"Normal KO export refused: {exc}\n")
    print("Exported the original ordinary KO impact and delayed announcer WAVs.")


if __name__ == "__main__":
    main()
