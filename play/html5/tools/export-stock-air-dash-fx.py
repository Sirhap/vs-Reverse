#!/usr/bin/env python3
"""Bake only the original XG_rush_air (#365) frames visible in EffectView."""
import argparse
import json
from pathlib import Path
import runpy
import struct
import tempfile

GROUND = runpy.run_path(str(Path(__file__).with_name("export-stock-ground-dash-fx.py")))
SWF, check = GROUND["SWF"], GROUND["check"]
SYMBOL = 365
FIRST = bytes.fromhex("0e01005201c22039dfc8c1cbb1a0a400ff7f8000")
FRAMES = (1, 2, 3, 4, 5, 6, 7, 9, 11, 13, 15, 17, 19, 21)


def timeline(sprite):
    check(struct.unpack_from("<HH", sprite) == (SYMBOL, 22), "wrong air dash timeline")
    frame, rows = 1, []
    for tag, data, *_ in SWF.tags(sprite, 4):
        if tag == 1:
            frame += 1
        elif tag == 26:
            index = len(rows)
            shape = 338 + index * 2
            replacement = b"\x03\x01\x00" + struct.pack("<H", shape)
            check(index < len(FRAMES) and frame == FRAMES[index] and data == (replacement if index else FIRST),
                  "unexpected air dash placement")
            # Replacements inherit the original transform *and* color transform.
            rows.append((frame, shape, FIRST[:3] + struct.pack("<H", shape) + FIRST[5:]))
        else:
            check(tag in (0, 45), "unexpected air dash timeline event")
    check(frame == 23 and len(rows) == len(FRAMES), "incomplete air dash")
    return rows[:-1]  # The original view removes itself before F21 can draw.


def export(main, jar, out):
    out = GROUND["KO"]["private_output"](out)
    check(GROUND["SHA"](jar.read_bytes()) == GROUND["TITLE"]["FFDEC_SHA"], "wrong FFDec")
    raw, body, items = GROUND["source"](main)
    GROUND["KO"]["verify_classes"](tuple((k, d) for k,d,*_ in items), {365:"XG_rush_air",18:"snd_dash_air"})
    sprite, start, end = SWF.definition(items, 39, SYMBOL)
    rows = timeline(sprite)
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as temp:
        tmp = Path(temp)
        built = tmp / "pack"
        built.mkdir(mode=0o700)
        art = GROUND["art"](tmp, built, raw, body, items, jar, rows, start, end, symbol=SYMBOL, filename="air.png")
        manifest = {"schema":"bvn33-stock-air-dash-fx/v1","sourceSha256":GROUND["NARUTO"]["EFFECT_SHA"],
                    "symbol":SYMBOL,"sound":18,"sourceFrames":22,"removeBefore":21,"art":art}
        data = (json.dumps(manifest, indent=2) + "\n").encode()
        (built / "manifest.json").write_bytes(data)
        built.rename(out)
    return GROUND["SHA"](data)


if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    for argument in ("main","jar","out"):
        parser.add_argument(argument,type=Path)
    args=parser.parse_args()
    print(export(args.main,args.jar,args.out))
