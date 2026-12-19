#!/usr/bin/env python3
"""Export the canonical UPDATE selector arrow, using FFDec offline only."""
import argparse
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import runpy
import tempfile

from PIL import Image

HELPERS = runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))


def export(swf, jar, output):
    pins = {"sourceSha256": HELPERS["UI_SHA"], "ffdecSha256": HELPERS["FFDEC_SHA"]}
    for path, key in ((swf, "sourceSha256"), (jar, "ffdecSha256")):
        if sha256(path.read_bytes()).hexdigest() != pins[key]:
            raise ValueError(f"unexpected {key}")
    with tempfile.TemporaryDirectory() as scratch:
        base = Path(scratch)
        for fmt in ("png", "svg"):
            HELPERS["ffdec"](jar, swf, base / fmt, "1-14", "8", "sprite", fmt)
        rows, images = [], []
        for frame in range(1, 15):
            leaf = Path("DefineSprite_8_select_arrow_mc")
            name = f"f{frame:02d}.png"
            x, y = HELPERS["translated_origin"](base / "svg" / leaf / f"{frame}.svg")
            data = (base / "png" / leaf / f"{frame}.png").read_bytes()
            with Image.open(BytesIO(data)) as image:
                if image.size != (34, 37) or (x, y) != (29, 17.5):
                    raise ValueError(f"unexpected F{frame} registration")
            rows.append({"frame": frame, "name": name, "x": -x, "y": -y,
                         "width": 34, "height": 37, "sha256": sha256(data).hexdigest()})
            images.append((name, data))
        output.mkdir(parents=True, exist_ok=True)
        for name, data in images:
            (output / name).write_bytes(data)
        manifest = {"schema": 1, "source": pins, "symbol": 8, "fps": 30,
                    "group": {"arrowX": -10, "arrowY": 15, "width": 99,
                              "x": 380.5, "y": 320, "touchScale": 1.1, "touchX": 375.55},
                    "frames": rows}
        (output / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n",
                                              encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for arg in ("swf", "ffdec", "output"):
        parser.add_argument(arg, type=Path)
    args = parser.parse_args()
    export(args.swf, args.ffdec, args.output)
