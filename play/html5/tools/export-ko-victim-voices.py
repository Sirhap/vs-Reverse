#!/usr/bin/env python3
"""Privately export the actual first-form grounded KO death-voice selections."""
import argparse
import json
from pathlib import Path
import re
import runpy
import struct
import subprocess
import tempfile
import zlib

TOOLS = Path(__file__).parent
FIGHTER = runpy.run_path(str(TOOLS / "export-fighter-idle.py"))
AUDIO = runpy.run_path(str(TOOLS / "export-normal-ko-audio.py"))
MANIFEST = "ko-victim-voices.json"
FFDEC_SHA = "3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3"
SPECS = {
    "ichigo": (4, 1633, ("ichigo-death", "snd_die", 70905, 13312, 73728,
                        "a76aed56af113dc1fea5267ca05b3f434aa731a0504ea407f23ece102c59440a",
                        "b87f982eff652514e779542b46992ca2d0007a14e26e965a5fd3ed1838ba3557")),
    "naruto": (1, 0, ("naruto-death", "snd_hurt1", 10944, 1985, 10944,
                     "4238dc9588cfa0af6d757066dab90602146533cfb8fbd8c021f9be0328e8032d",
                     "672a664bbc2f5aee68f125f5ba14b686a6fa0114c4f0baf820934a3cef00ea72")),
}


def verify_registration(script, voice_class):
    # Only the role's initial untransformed outer root F2 may set this voice.
    # Its successor F3/F4 is deliberately not used to infer F2.
    frame_map = re.findall(r"addFrameScript\(([^)]*)\);", script)
    if len(frame_map) != 1 or not re.search(r"(?:^|,)\s*1\s*,\s*this\.frame2(?:\s*,|\s*$)", frame_map[0]):
        raise ValueError("missing stock outer F2 initialization callback")
    second = re.findall(r"internal function frame2\(\)\s*:\s*\*\s*\{(.*?)(?=\n\s*internal function frame3\()",
                        script, flags=re.S)
    if len(second) != 1 or re.findall(r"this\.\$fighter_ctrler\.defineDieSound\(([^)]*)\);", second[0]) != [voice_class]:
        raise ValueError("stock outer F2 death-voice registration differs")


def verify_source(path, key):
    digest, actor, *_ = FIGHTER["SOURCE"][key]
    raw = path.read_bytes()
    if FIGHTER["sha"](raw) != digest:
        raise ValueError("unrecognized canonical first-form fighter")
    items = FIGHTER["load_timeline"](raw)
    ident, seek, row = SPECS[key]
    slots = FIGHTER["frame_states"](items, 2)[1][1]
    if set(slots) != {1} or slots[1][0] != actor or slots[1][2] != "mc":
        raise ValueError("canonical victim outer F2 actor differs")
    AUDIO["verify_classes"](items, {0: key + "_fla.MainTimeline", ident: row[1]})
    return digest, actor, AUDIO["read_sound"](items, ident, row, seek=seek)


def export(originals, ffdec, out, java="java", ffmpeg="ffmpeg"):
    out = AUDIO["private_output"](out)
    if FIGHTER["sha"](ffdec.read_bytes()) != FFDEC_SHA:
        raise ValueError("expected the verified FFDec 26.6.0 JAR")
    checked = {key: verify_source(originals / (key + ".swf"), key) for key in SPECS}
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".ko-victim-voices-", dir=out.parent) as name:
        temp = Path(name)
        pack = temp / "pack"
        pack.mkdir(mode=0o700)
        cues = []
        for key, (digest, actor, raw) in checked.items():
            ident, seek, row = SPECS[key]
            root_class = key + "_fla"
            subprocess.run(
                [java, "-Djava.awt.headless=true", "-Xmx560m", "-jar", str(ffdec),
                 "-selectclass", root_class + ".MainTimeline", "-format", "script:as",
                 "-export", "script", str(temp / key), str(originals / (key + ".swf"))],
                capture_output=True, check=True, timeout=120,
            )
            script = (temp / key / "scripts" / root_class / "MainTimeline.as").read_text(encoding="utf-8")
            verify_registration(script, row[1])
            cues.append(AUDIO["write_cue"](pack, ident, row, raw, {
                "track": "fighter-voice-controller", "event": "death-voice", "voiceType": 2,
                "sourceProbability": 1, "blockedWhileOwnVoicePlaying": True,
                "actorSymbol": actor, "sourceSha256": digest, "outerFrame": 2,
            }, ffmpeg, seek=seek))
        manifest = {"schema": "bvn33-ko-victim-voices/v1", "defaultSoundGain": 0.7, "cues": cues}
        (pack / MANIFEST).write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        if out.exists() or out.is_symlink():
            raise ValueError("destination appeared during export; refusing to overwrite")
        pack.rename(out)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("originals", type=Path)
    parser.add_argument("--ffdec", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--java", default="java")
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    try:
        export(args.originals.resolve(), args.ffdec.resolve(), args.output, args.java, args.ffmpeg)
    except (OSError, ValueError, struct.error, zlib.error, subprocess.SubprocessError) as exc:
        parser.exit(1, f"First-form KO victim voice export refused: {exc}\n")
    print("Exported the exact first-form Ichigo and Naruto grounded KO victim voices.")


if __name__ == "__main__":
    main()
