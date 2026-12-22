#!/usr/bin/env python3
"""Export the exact BVN 3.3 Liuhunjie stage to a private directory.

The source root and floor placements were read from the pinned SWF's display
list with FFDec 26.6.0. Its front sprite contains a shape, not child MovieClips,
so MapMain.renderOptical does not apply its per-actor fade to this layer.
"""
import argparse
from io import BytesIO
import json
from pathlib import Path
import runpy
import shutil
import subprocess
import tempfile
import zipfile

REFERENCE = runpy.run_path(str(Path(__file__).with_name("export-xianshi.py")))
sha, validate_png = REFERENCE["sha"], REFERENCE["validate_png"]
MAP_MEMBER = "assets/map/liuhunjie.swf"
MAP_SHA = "3213dfea6c5356c3af10ccd916562f934e35bb629bc6854d345cd4dbc116b42b"
MUSIC_MEMBER = "assets/bgm/village.mp3"
MUSIC_SHA = "83fc6196a56a64a1e142eeb58dcae78c019e6dba4053ba4e3e14944de81b47ad"
# Rasters: (symbol, file, width, height, local crop origin in twips, expected digest).
ASSETS = (
    (3, "bg.png", 800, 600, 0, 0, "f9a037e7b0273b18ae1b5833a070f59d4c1d43214d9053b64d717e33515b667e"),
    (6, "map.png", 1000, 327, 0, 2979, "aff8ae7023318524ec7a32a818cd2a51338527c4dab26c84aa407b512d07beac"),
    (9, "front.png", 1653, 65, -14877, 3280, "4626a17390fd344aed1ecba48777227de58ed7cdba67725cbfcb5ca9500e2164"),
)
# Floor container #21 (5,5747); child #20 width 16500 twips; list order from depths.
FLOORS = ((182, -593, 18704), (7689, -903, 11415), (10743, -423, 18007),
          (11846, -1872, 10618), (16837, 43, 12530), (16987, -1389, 12132))
Y_SHIFT = 600 - 7903 / 20
SCALE_X = 65539 / 65536


def geometry():
    floors = []
    for x, y, scale in FLOORS:
        start = (5 + x) / 20
        floors.append(dict(xFrom=start, xTo=start + 16500 / 20 * scale / 65536,
                           y=(5747 + y) / 20 + Y_SHIFT))
    return dict(id="liuhunjie", left=0, right=1000, bottom=600,
                playerBottom=7303 / 20 + Y_SHIFT, stageWidth=19997 / 20,
                placedStageWidthEstimate=19997 / 20 * SCALE_X, stageHeight=600,
                p1pos=dict(x=7482 / 20, y=7300 / 20 + Y_SHIFT),
                p2pos=dict(x=12742 / 20, y=7300 / 20 + Y_SHIFT), floors=floors)


def read_source(main):
    raw = main.read_bytes()
    if sha(raw) != REFERENCE["MAIN"]:
        raise ValueError("original main SWF SHA-256 mismatch")
    start, length = REFERENCE["ZIP_OFFSET"], REFERENCE["ZIP_LENGTH"]
    zipped = raw[start:start + length]
    if sha(zipped) != REFERENCE["EMBEDDED_ZIP"]:
        raise ValueError("original embedded ZIP mismatch")
    with zipfile.ZipFile(BytesIO(zipped)) as archive:
        map_data, music = archive.read(MAP_MEMBER), archive.read(MUSIC_MEMBER)
    if sha(map_data) != MAP_SHA or sha(music) != MUSIC_SHA:
        raise ValueError("Liuhunjie map or music source mismatch")
    return map_data, music


def layout(asset_bytes, music):
    assets, layers = [], []
    for i, (symbol, filename, w, h, crop_x, crop_y, expected) in enumerate(ASSETS):
        name = filename.removesuffix(".png")
        raw = asset_bytes[symbol]
        if sha(raw) != expected:
            raise ValueError(f"original raster mismatch: {filename}")
        assets.append(dict(id=f"stage-{name}", url=filename, width=w, height=h,
                           sha256=expected, byteLength=len(raw), symbolId=symbol, frame=1,
                           cropOriginTwips=dict(x=crop_x, y=crop_y)))
        sx = 1 if i == 0 else SCALE_X
        x, y = ((0, 0), (0, -1604 / 20 + Y_SHIFT), (8610 / 20, 3330 / 20 + Y_SHIFT))[i]
        layers.append(dict(id=name, plane=name, space="screen" if i == 0 else "world",
                           assetId=f"stage-{name}", url=filename, x=x + crop_x / 20 * sx,
                           y=y + crop_y / 20, width=w * sx, height=h, depth=(1, 3, 5)[i]))
    return dict(version=1, stage="liuhunjie", sourceMember=MAP_MEMBER, sourceSha256=MAP_SHA,
                rasterizer="FFDec 26.6.0; sprite frames at zoom 1", view=dict(width=800, height=600),
                mapBottom=600, layerOrder=["bg", "map", "actors", "front_fix", "front"],
                absentPlanes=["front_fix"], frontParallax=0.1, assets=assets, layers=layers,
                geometry=geometry(), music=dict(url="village.mp3", sourceMember=MUSIC_MEMBER,
                                              sha256=MUSIC_SHA, byteLength=len(music)))


def export(main, ffdec, output):
    output = output.resolve()
    if output.is_relative_to(Path(__file__).resolve().parents[3]) or output.exists():
        raise ValueError("choose a new private output directory outside the repository")
    source, music = read_source(main)
    with tempfile.TemporaryDirectory(dir=output.parent) as temp:
        work = Path(temp)
        swf, raw, pack = work / "liuhunjie.swf", work / "raster", work / "pack"
        swf.write_bytes(source)
        pack.mkdir(mode=0o700)
        ids = [str(row[0]) for row in ASSETS]
        completed = subprocess.run(["java", "-Djava.awt.headless=true", "-Xmx600m", "-jar", str(ffdec),
            "-selectid", ",".join(ids), "-select", ",".join(f"{i}:1" for i in ids), "-zoom", "1",
            "-format", "sprite:png", "-export", "sprite", str(raw), str(swf)],
            text=True, capture_output=True, timeout=180, check=True)
        if "v.26.6.0\n" not in completed.stdout:
            raise ValueError("require FFDec 26.6.0")
        images = {}
        for symbol, filename, w, h, *_ in ASSETS:
            p = raw / f"DefineSprite_{symbol}" / "1.png"
            images[symbol] = validate_png(p, (w, h))
            shutil.copyfile(p, pack / filename)
        (pack / "village.mp3").write_bytes(music)
        manifest = (json.dumps(layout(images, music), indent=2) + "\n").encode()
        (pack / "stage.json").write_bytes(manifest)
        pack.rename(output)
    print(sha(manifest))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main", type=Path)
    parser.add_argument("ffdec", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    export(args.main, args.ffdec, args.output)
