#!/usr/bin/env python3
"""Render private BVN 3.3 win marks directly from the authored #123 images."""
import argparse
from hashlib import sha256
from pathlib import Path
import subprocess
import tempfile

from PIL import Image

SOURCE = "5f0f85cb7ef3b7b03864c316e4522a42e14164457e07785ed671c4777239e010"
FRAMES = (*range(10, 21), *range(30, 41))
RGBA = "cb1879fa3fbed9446fe9bd3a1989cd134c11176fecf8f0eb6c4501929dec9465"
ATLAS = "2451fdf084c6119a536539665baa0fa0cd01a54996c7a05777d81c3275d0ac84"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("fight_ui", type=Path)
    parser.add_argument("ffdec", type=Path)
    parser.add_argument("output", type=Path, help="private atlas PNG path")
    cfg = parser.parse_args()
    if sha256(cfg.fight_ui.read_bytes()).hexdigest() != SOURCE:
        raise SystemExit("Unrecognized source FightUI")
    with tempfile.TemporaryDirectory() as directory:
        subprocess.run(["java", "-jar", str(cfg.ffdec), "-selectid", "123", "-select",
                        "123:" + ",".join(map(str, FRAMES)), "-zoom", "1",
                        "-format", "sprite:png", "-export", "sprite", directory, str(cfg.fight_ui)],
                       check=True)
        clips = list(Path(directory).glob("DefineSprite_123_*"))
        if len(clips) != 1:
            raise SystemExit("Unexpected export layout")
        atlas, pixels = Image.new("RGBA", (341, 64)), sha256()
        for i, frame in enumerate(FRAMES):
            with Image.open(clips[0] / f"{frame}.png") as source:
                if source.mode != "RGBA" or source.size != (31, 32):
                    raise SystemExit("Unexpected source tile geometry")
                pixels.update(source.tobytes())
                atlas.paste(source, (31 * (i % 11), 32 * (i // 11)))
        if pixels.hexdigest() != RGBA:
            raise SystemExit("Unexpected raw source RGBA")
        candidate = Path(directory) / "atlas.png"
        atlas.save(candidate)
        encoded = candidate.read_bytes()
        if sha256(encoded).hexdigest() != ATLAS:
            raise SystemExit("Unexpected PNG encoding; use the pinned export environment")
        cfg.output.parent.mkdir(parents=True, exist_ok=True)
        cfg.output.write_bytes(encoded)


if __name__ == "__main__":
    main()
