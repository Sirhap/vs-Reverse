#!/usr/bin/env python3
"""Export BVN 3.3 common_ui logo_movie privately using offline FFDec."""
import argparse
import json
from pathlib import Path
import runpy
import tempfile
import xml.etree.ElementTree as ET

from PIL import Image

_TITLE = runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
sha, check, ffdec = (_TITLE[name] for name in ("sha", "check", "ffdec"))
translated_origin = _TITLE["translated_origin"]


def export(source, jar, out):
    check(sha(source.read_bytes()) == _TITLE["UI_SHA"], "unexpected original common_ui SWF")
    check(sha(jar.read_bytes()) == _TITLE["FFDEC_SHA"], "unexpected FFDec build")
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        scratch = Path(tmp)
        ffdec(jar, source, scratch / "ref", "26:2", "26", "sprite", "svg")
        ref = next((scratch / "ref").rglob("*.svg"))
        root = ET.parse(ref).getroot()
        check(translated_origin(ref) == (0, 0), "wrong stage origin")
        check((root.get("width"), root.get("height")) == ("800.0px", "599.95px"),
              "unexpected authored logo stage bounds")
        placements = [(el.get("{https://www.free-decompiler.com/flash}characterId"),
                       el.get("transform")) for el in next(iter(root))]
        check(placements == [("17", "matrix(4.4593, 0.0, 0.0, 5.9377, 33.45, 32.65)"),
                             ("19", "matrix(1.0, 0.0, 0.0, 1.0, 233.45, 182.4)")],
              "unexpected logo anchor")
        ffdec(jar, source, scratch / "png", "26:2-65", "26", "sprite", "png")
        inputs = {int(p.stem): p for p in (scratch / "png").rglob("*.png")}
        check(set(inputs) == set(range(2, 66)), "incomplete original frames")
        rows, pixels = [], {}
        for frame in range(2, 66):
            with Image.open(inputs[frame]) as im:
                check(im.size == (800, 600), "unexpected logo raster bounds")
                stage = im.convert("RGBA")
                pixels[frame] = sha(stage.tobytes())
                name = f"logo-{frame:02d}.png"
                stage.save(out / name, optimize=True)
                rows.append({"frame": frame, "name": name, "sha256": sha((out / name).read_bytes())})
        check(len({pixels[f] for f in range(20, 46)}) == 1, "original hold cels do not match")
        check(len({pixels[f] for f in range(2, 20)}) == 18 and
              len({pixels[f] for f in range(46, 66)}) == 20, "original fade cels are incomplete")
        with Image.open(out / "logo-65.png") as white:
            check(white.convert("RGBA").getextrema() == ((255, 255),) * 3 + ((254, 255),), "final cel is not white")
        manifest = {"version": 1, "symbol": 26, "width": 800, "height": 600, "fps": 30,
                    "firstFrame": 2, "completeFrame": 66, "frames": rows}
        target = out / "manifest.json"
        target.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        print(sha(target.read_bytes()))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Canonical, extracted common_ui SWF")
    parser.add_argument("ffdec", type=Path, help="FFDec 26.6.0 JAR")
    parser.add_argument("output", type=Path, help="Private stock-first-logo output directory")
    args = parser.parse_args()
    export(args.source, args.ffdec, args.output)
