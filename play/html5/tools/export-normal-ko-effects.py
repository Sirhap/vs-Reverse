#!/usr/bin/env python3
"""Export original BVN 3.3 normal KO impact/low floor visuals and floor sound."""
import argparse
import json
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import zlib

from PIL import Image

TOOLS = Path(__file__).parent
FX = runpy.run_path(str(TOOLS / "export-naruto-guard-effects.py"))
AUDIO = runpy.run_path(str(TOOLS / "export-normal-ko-audio.py"))
SCHEMA = "bvn33-normal-ko-effects/v1"
MANIFEST = "normal-ko-effects.json"
FFDEC_SHA = "3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3"
FLOOR_SOUND = ("ko-floor-low", "snd_hitfloor_low", 15296, 3224, 17856,
               "4d93bac8ec8f8ed5b693a28dc73e4494d35e37111ef7313440887a1394db9a2f",
               "671149596cb69a2124df622adad085a81fa92c3e6d00c4beef0f8eb1b5a0715a")
EFFECTS = {
    217: {
        "key": "ko-impact", "class": "xg_hitover", "total": 24, "atlas_cols": 5,
        "bounds": (-344.05, -349.45, 640, 720),
        "sprite_sha": "146ba60937e9e28bfadca820d3960bb9149fb63c96a53c6af4ab30111e0523f0",
        "changes": tuple(zip((1, 3, 5, 8, 11, 14, 16, 18, 20, 22), range(198, 218, 2), strict=True)),
    },
    261: {
        "key": "ko-floor-low", "class": "xg_hitfloor_low", "total": 14, "atlas_cols": 3,
        "bounds": (-95.0, -116.0, 192, 148),
        "sprite_sha": "c901a3e98bc3f8117d008c93a10620c9ba228e6e06c18e4c6b884ca38a606b57",
        "changes": tuple(zip((1, 3, 5, 7, 9, 11, 13), range(248, 262, 2), strict=True)),
    },
}


def verify_effect(items, sprite_id, spec):
    sprite, *_ = FX["definition"](items, 39, sprite_id)
    if FX["sha"](sprite) != spec["sprite_sha"] or FX["u16"](sprite, 2) != spec["total"]:
        raise ValueError("canonical KO effect sprite identity differs")
    frame, placement, changes, shapes = 1, None, [], []
    for kind, payload, *_ in FX["tags"](sprite, 4):
        if kind == 1:
            shape = FX["u16"](placement, 3) if placement else None
            shapes.append(shape)
            frame += 1
        elif kind == 26 and payload[:3] == bytes.fromhex("060100") and frame == 1:
            placement = payload
            changes.append((frame, FX["u16"](placement, 3)))
        elif kind == 26 and payload[:3] == bytes.fromhex("030100") and len(payload) == 5 and placement:
            placement = placement[:3] + payload[3:5] + placement[5:]
            changes.append((frame, FX["u16"](placement, 3)))
        elif kind == 28 and payload == bytes.fromhex("0100") and frame == 23 and sprite_id == 217:
            placement = None
        elif kind not in (0, 45):
            raise ValueError("unexpected KO timeline placement, label or audio")
        if kind == 26 and FX["affine_bounds"](items, [placement]) != spec["bounds"]:
            raise ValueError("canonical KO effect pivot or native dimensions differ")
    if tuple(changes) != spec["changes"] or len(shapes) != spec["total"]:
        raise ValueError("canonical KO effect frame schedule differs")
    if sprite_id == 217 and shapes[-2:] != [None, None]:
        raise ValueError("KO impact should end with two blank source frames")
    if sprite_id == 261 and shapes[-2:] != [260, 260]:
        raise ValueError("KO low floor should have one retained but never shown final cel")
    # EffectVO caches 1..total-1; EffectView removes before displaying its
    # final cached slot. The initial cache slot is drawn again at age 1.
    visible = shapes[:-2]
    if any(shape is None for shape in visible):
        raise ValueError("unexpected blank visible KO effect source frame")
    cells = list(dict.fromkeys(visible))
    return [cells.index(shape) for shape in visible], [visible.index(shape) + 1 for shape in cells]


def render_sprites(effect, ffdec, output, java):
    if FX["sha"](ffdec.read_bytes()) != FFDEC_SHA:
        raise ValueError("expected the verified FFDec 26.6.0 JAR")
    crop_range = ",".join(f"{ident}:1-{spec['total'] - 2}" for ident, spec in EFFECTS.items())
    proc = subprocess.run(
        [java, "-Djava.awt.headless=true", "-Xmx640m", "-jar", str(ffdec), "-selectid", "217,261",
         "-select", crop_range, "-zoom", "1", "-format", "sprite:png", "-export", "sprite",
         str(output), str(effect)], capture_output=True, text=True, check=True, timeout=120,
    )
    if "v.26.6.0\n" not in proc.stdout or "Export finished." not in proc.stdout:
        raise ValueError("original KO media renderer did not finish")


def write_atlas(target, raster, ident, spec, frame_cells, cels):
    x, y, w, h = spec["bounds"]
    columns = spec["atlas_cols"]
    width = (w + 2) * columns
    height = (h + 2) * ((len(cels) + columns - 1) // columns)
    atlas = Image.new("RGBA", (width, height))
    folder = raster / f"DefineSprite_{ident}_{spec['class']}"
    if {p.name for p in folder.glob("*.png")} != {f"{f}.png" for f in range(1, len(frame_cells) + 1)}:
        raise ValueError("KO media raster did not contain the complete selected source range")
    descriptors, rgba_hashes = [], []
    for f, cell in enumerate(frame_cells, 1):
        with Image.open(folder / f"{f}.png") as png:
            if png.mode != "RGBA" or png.size != (w, h) or not png.getbbox():
                raise ValueError("unexpected original KO exact-size RGBA raster")
            rgba = png.tobytes()
            if cels[cell] == f:
                sx, sy = 1 + (cell % columns) * (w + 2), 1 + (cell // columns) * (h + 2)
                atlas.paste(png, (sx, sy))
                descriptors.append({"sourceFrame": f, "sx": sx, "sy": sy, "width": w, "height": h,
                                    "x": x, "y": y})
                rgba_hashes.append(FX["sha"](rgba))
            elif FX["sha"](rgba) != rgba_hashes[cell]:
                raise ValueError("repeated KO source cel does not match")
    name = spec["key"] + ".png"
    file = target / name
    atlas.save(file, format="PNG", optimize=False, compress_level=9)
    data = file.read_bytes()
    return {"file": name, "mimeType": "image/png", "width": width, "height": height,
            "byteLength": len(data), "sha256": FX["sha"](data), "cells": descriptors}


def export(effect, ffdec, out, java="java", ffmpeg="ffmpeg"):
    out = AUDIO["private_output"](out)
    _, _, items = FX["unpack_source"](effect)
    plain = [(kind, data) for kind, data, *_ in items]
    AUDIO["verify_classes"](plain, {217: "xg_hitover", 261: "xg_hitfloor_low", 22: "snd_hitfloor_low"})
    topology = {ident: verify_effect(items, ident, spec) for ident, spec in EFFECTS.items()}
    raw = AUDIO["read_sound"](plain, 22, FLOOR_SOUND)
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".normal-ko-effects-", dir=out.parent) as name:
        temp = Path(name)
        target, raster = temp / "pack", temp / "raster"
        target.mkdir(mode=0o700)
        render_sprites(effect, ffdec, raster, java)
        output = {}
        for ident, spec in EFFECTS.items():
            frame_cells, cels = topology[ident]
            impact = ident == 217
            output[spec["key"]] = {
                "symbolId": ident, "className": spec["class"], "sourceFrameCount": spec["total"],
                "frameCells": frame_cells, "firstVisibleSourceFrame": 1, "lastVisibleSourceFrame": len(frame_cells),
                "removeBeforeSourceFrame": spec["total"] - 1, "firstAnimateRepeatsFirstVisible": True,
                "blendMode": "normal", "direction": 1, "playerLayer": True, "anchor": "loser-x-y",
                "trigger": "normal-ko-impact" if impact else "floor-impact",
                "art": write_atlas(target, raster, ident, spec, frame_cells, cels),
                "sound": None if impact else AUDIO["write_cue"](
                    target, 22, FLOOR_SOUND, raw, {"track": "effect-start", "event": "floor-impact",
                                                  "effectSymbol": 261}, ffmpeg),
            }
        manifest = {"schema": SCHEMA, "source": {"effectSha256": FX["EFFECT_SHA"], "ffdecJarSha256": FFDEC_SHA},
                    "effectFpsDefault": 30, "effects": output}
        (target / MANIFEST).write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        if out.exists() or out.is_symlink():
            raise ValueError("destination appeared during export; refusing to overwrite")
        target.rename(out)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("effect", type=Path)
    parser.add_argument("--ffdec", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--java", default="java")
    parser.add_argument("--ffmpeg", default="ffmpeg")
    args = parser.parse_args()
    try:
        export(args.effect.resolve(), args.ffdec.resolve(), args.output, args.java, args.ffmpeg)
    except (OSError, ValueError, struct.error, zlib.error, subprocess.SubprocessError) as exc:
        parser.exit(1, f"Normal KO effects export refused: {exc}\n")
    print("Exported the exact original KO impact and low floor-effect cels and floor cue.")


if __name__ == "__main__":
    main()
