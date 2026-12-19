#!/usr/bin/env python3
"""Export BVN 3.3 Xianshi layer PNGs and placements to a new private directory.

Usage:
    python3 play/html5/tools/export-xianshi.py /private/xianshi.swf \
        --ffdec /private/ffdec-26.6.0/ffdec.jar --output /private/pack/xianshi

The input may instead be the verified main archive. The output must be outside
this checkout. No assets are downloaded, no Flash runtime is launched and no
assets are committed. Official FFDec CLI switches:
https://github.com/jindrapetrik/jpexs-decompiler/wiki/Commandline-arguments
"""
import argparse
import hashlib
import io
import json
from pathlib import Path
import shutil
import struct
import subprocess
import tempfile
import zipfile

SOURCE = "720f18dce91cf6aa588ec058abe68ef54367d04c39c10a88fc7d872e20c32b34"
MAIN = "5ddf9410af93872c2b988af81e2580d466cc0f87d5e885198687f129cc00ba3e"
ZIP_OFFSET, ZIP_LENGTH = 526923, 65699574
EMBEDDED_ZIP = "ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14"
MEMBER = "assets/map/xianshi.swf"
FFDEC_VERSION = "26.6.0"
PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"
VIEW_WIDTH, VIEW_HEIGHT = 800, 600
Y_SHIFT = VIEW_HEIGHT - 7903 / 20
SCALE_X = 65539 / 65536

# ID: (asset identifier, filename, width, height, FFDec crop origin twips).
# DefineSprite_9 starts at (0, 1580) before the root placement and Y alignment.
ASSETS = {
    3: ("stage-bg", "bg.png", 800, 600, 0, 0),
    9: ("stage-map", "map.png", 1000, 397, 0, 1580),
    12: ("stage-front-post", "front-post.png", 30, 229, 0, 0),
    14: ("stage-front-panel", "front-panel.png", 79, 48, 0, 0),
}
# Exact depth, symbol ID, X and Y; coordinates expressed as original SWF twips. Each
# item is a MovieClip and therefore has its own alpha in MapMain.renderOptical.
FRONT_MOVIES = (
    (1, 12, -5419, 0), (3, 12, 4943, 0),
    (5, 14, -2779, 3632), (7, 14, -4030, 3632),
    (9, 14, -269, 3632), (11, 14, -1520, 3632),
    (13, 14, 9221, 3632), (15, 14, 7970, 3632),
    (17, 14, 11731, 3632), (19, 14, 10480, 3632),
    (21, 14, -9469, 3632), (23, 14, -10720, 3632),
)
FRONT_BOUNDS_TWIPS = {12: (590, 4579), 14: (1561, 947)}


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def read_verified_source(path: Path) -> bytes:
    size = path.stat().st_size
    if size == 118148:
        data = path.read_bytes()
    elif size == 69431196:
        main = path.read_bytes()
        if sha(main) != MAIN:
            raise ValueError("main SWF SHA-256 does not match the verified BVN 3.3 input")
        archive = main[ZIP_OFFSET:ZIP_OFFSET + ZIP_LENGTH]
        if sha(archive) != EMBEDDED_ZIP:
            raise ValueError("embedded ZIP SHA-256 does not match")
        with zipfile.ZipFile(io.BytesIO(archive)) as zipped:
            matching = [member for member in zipped.infolist() if member.filename == MEMBER]
            if len(matching) != 1 or matching[0].file_size != 118148:
                raise ValueError("expected exactly one bounded Xianshi member")
            data = zipped.read(matching[0])
    else:
        raise ValueError("unexpected input length; require the verified BVN 3.3 SWF")
    if sha(data) != SOURCE:
        raise ValueError("Xianshi source SHA-256 does not match")
    return data


def validate_png(path: Path, dims: tuple[int, int]) -> bytes:
    data = path.read_bytes()
    if (len(data) < 45 or data[:8] != PNG_SIGNATURE or data[8:16] != b"\0\0\0\rIHDR"
            or struct.unpack_from(">II", data, 16) != dims or data[24:29] != b"\x08\x06\0\0\0"):
        raise ValueError(f"unexpected FFDec RGBA raster at {path.name}; expected {dims[0]}x{dims[1]}")
    return data


def build_layout(asset_bytes: dict[int, bytes]) -> dict:
    by_symbol = {}
    for symbol, (asset_id, filename, width, height, origin_x, origin_y) in ASSETS.items():
        data = asset_bytes[symbol]
        by_symbol[symbol] = {
            "id": asset_id, "url": filename, "width": width, "height": height,
            "sha256": sha(data), "byteLength": len(data), "symbolId": symbol,
            "frame": 1, "cropOriginTwips": {"x": origin_x, "y": origin_y},
        }

    def layer(layer_id, symbol, plane, x, y, root_scale=1, depth=None, optical=None):
        asset = by_symbol[symbol]
        result = {
            "id": layer_id, "plane": plane, "space": "screen" if plane == "bg" else "world",
            "assetId": asset["id"], "url": asset["url"],
            "x": x + asset["cropOriginTwips"]["x"] / 20 * root_scale,
            "y": y + asset["cropOriginTwips"]["y"] / 20,
            "width": asset["width"] * root_scale, "height": asset["height"],
        }
        if depth is not None:
            result["depth"] = depth
        if optical is not None:
            result["opticalBounds"] = optical
        return result

    layers = [
        # GameState adds bg directly to the screen before adding the camera root.
        layer("bg", 3, "bg", 0, 0, depth=1),
        # Root depth 3, Y -1604 twips + global shift, with native #9 logo.
        layer("map", 9, "map", 0, -1604 / 20 + Y_SHIFT, SCALE_X, depth=3),
    ]
    front_x, front_y = 8610 / 20, 3330 / 20 + Y_SHIFT
    for depth, symbol, x_twips, y_twips in FRONT_MOVIES:
        width, height = FRONT_BOUNDS_TWIPS[symbol]
        # Flash getBounds(front) is parent-local; AS3 adds front.x/y only.
        optical = {
            "x": front_x + x_twips / 20, "y": front_y + y_twips / 20,
            "width": width / 20, "height": height / 20,
        }
        layers.append(layer(
            f"front-{depth:02d}", symbol, "front",
            front_x + x_twips / 20 * SCALE_X, front_y + y_twips / 20,
            SCALE_X, depth, optical,
        ))
    return {
        "version": 1, "stage": "xianshi", "sourceMember": MEMBER, "sourceSha256": SOURCE,
        "rasterizer": f"FFDec {FFDEC_VERSION}; sprite frames at zoom 1",
        "view": {"width": VIEW_WIDTH, "height": VIEW_HEIGHT},
        "mapBottom": VIEW_HEIGHT, "layerOrder": ["bg", "map", "actors", "front_fix", "front"],
        "absentPlanes": ["front_fix"], "frontParallax": 0.1,
        "assets": list(by_symbol.values()), "layers": layers,
    }


def export_stage(source_path: Path, ffdec_path: Path, output: Path, java: str = "java") -> None:
    repo = Path(__file__).resolve().parents[3]
    if output == repo or output.is_relative_to(repo):
        raise ValueError("generated original assets must stay outside the repository")
    if output.exists() or output.is_symlink():
        raise ValueError("output already exists; choose a new private directory")
    source = read_verified_source(source_path)
    if not ffdec_path.is_file():
        raise ValueError("missing FFDec JAR; provide the FFDec 26.6.0 distribution")
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".xianshi-export-", dir=output.parent) as temp:
        tmp = Path(temp)
        local_swf = tmp / "xianshi.swf"
        local_swf.write_bytes(source)
        raw_export = tmp / "raw"
        destination = tmp / "pack"
        destination.mkdir(mode=0o700)
        result = subprocess.run([
            java, "-Djava.awt.headless=true", "-Xmx600m", "-jar", str(ffdec_path),
            "-selectid", ",".join(map(str, ASSETS)), "-select", ",".join(f"{symbol}:1" for symbol in ASSETS), "-zoom", "1",
            "-format", "sprite:png", "-export", "sprite", str(raw_export), str(local_swf),
        ], text=True, capture_output=True, timeout=180, check=False)
        if result.returncode != 0 or f"v.{FFDEC_VERSION}\n" not in result.stdout:
            raise ValueError(f"FFDec {FFDEC_VERSION} export failed (status {result.returncode})")
        asset_bytes = {}
        for symbol, (_id, filename, width, height, *_origin) in ASSETS.items():
            png = raw_export / f"DefineSprite_{symbol}" / "1.png"
            asset_bytes[symbol] = validate_png(png, (width, height))
            shutil.copyfile(png, destination / filename)
        manifest = build_layout(asset_bytes)
        (destination / "stage.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        if output.exists() or output.is_symlink():
            raise ValueError("output appeared during export; refusing to overwrite")
        destination.rename(output)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--ffdec", type=Path, required=True, metavar="JAR")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--java", default="java")
    args = parser.parse_args()
    try:
        export_stage(args.source.resolve(), args.ffdec.resolve(), args.output.resolve(), args.java)
    except (OSError, ValueError, zipfile.BadZipFile, subprocess.TimeoutExpired) as exc:
        parser.exit(1, f"Xianshi export refused: {exc}\n")
    print("Exported 4 private PNGs and Xianshi stage.json (14 ordered layers).")


if __name__ == "__main__":
    main()
