#!/usr/bin/env python3
"""Create a cloud-private PNG atlas for the original FightUI opening and round numerals.

JPEXS 26.6.0 and Pillow are offline build dependencies only; the game does not read SWFs.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from decimal import Decimal
import json
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import xml.etree.ElementTree as ET
import zlib

from PIL import Image

_j = runpy.run_path(str(Path(__file__).with_name("export-stock-first-j.py")))
require, sha = _j["require"], _j["sha"]
UI_SHA = "5f0f85cb7ef3b7b03864c316e4522a42e14164457e07785ed671c4777239e010"
FFDEC_SHA = "3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3"
ROOT = 194
DIGITS = 162
ROUND_GLYPH = {1: 149, 2: 152, 3: 155, 4: 158, 5: 161}
NUMBER_FRAMES = tuple(range(27, 55))
COMMON_FRAMES = tuple(range(10, 27)) + tuple(range(55, 89)) + tuple(range(95, 141))
BLANK = {88, 140}
ROOT_LABELS = {10: "start", 55: "fight", 88: "stop", 95: "start_final", 140: "go:fight"}
VIEW = (662, 466)
FFDEC_TRANSLATE = (Decimal("3.0"), Decimal("100.9"))
HOST_Y = Decimal("-50")
NS = "{https://www.free-decompiler.com/flash}"


def verified(raw):
    require(sha(raw) == UI_SHA, "unrecognized canonical FightUI source hash")
    timeline = _j["load_timeline"](raw)
    clip = _j["definition"](timeline, 39, ROOT)
    states = _j["tracked_frames"](_j["tags"](clip, 4), set(COMMON_FRAMES + NUMBER_FRAMES))
    for frame, (label, display) in states.items():
        require(label == ROOT_LABELS.get(frame), "unexpected round opening start/fight/stop label")
        require(bool(display) == (frame not in BLANK), "unexpected intentional blank state")
        require(any(slot[0] == DIGITS and slot[2] == "nummc" for slot in display.values())
                == (frame in NUMBER_FRAMES), "unexpected number visibility")
    digits = _j["definition"](timeline, 39, DIGITS)
    for start, stop, number in [(10, 17, 1), (27, 34, 2), (44, 51, 3), (61, 67, 4), (77, 82, 5)]:
        digit_frames = _j["tracked_frames"](_j["tags"](digits, 4), set(range(start, stop + 1)))
        slot = (ROUND_GLYPH[number], (65536, 0, 0, 65536, 200, -170), None, _j["COLOR_IDENTITY"])
        for inner, (label, display) in digit_frames.items():
            require(label == (f"r{number}" if inner == start else None) and display == {1: slot},
                    "unexpected changing number glyph or placement")


def tag_ranges(data, at, end):
    while at < end:
        head = _j["u16"](data, at)
        at += 2
        size = head & 63
        if size == 63:
            size = struct.unpack_from("<I", data, at)[0]
            at += 4
        stop = at + size
        require(stop <= end, "truncated tag range")
        yield head >> 6, at, stop
        at = stop


def digit_variant(raw, number):
    """Force the offline renderer's nested-frame choice without changing any source glyph.

    Runtime Flash resets nummc to rN at F27 and F28. FFDec does not run these
    actions, so copy only the corresponding already-authored character reference
    into its five nested placements. No root transform, color, or shape is changed.
    """
    require(number in (1, 2, 3, 4), "not a numbered-round variant")
    data = bytearray(zlib.decompress(raw[8:]))
    _, header = _j["rect"](data)
    sprite = [(a, b) for tag, a, b in tag_ranges(data, header + 4, len(data))
              if tag == 39 and _j["u16"](data, a) == DIGITS]
    require(len(sprite) == 1, "wrong nested number sprite")
    start, end = sprite[0]
    replace = []
    for tag, a, b in tag_ranges(data, start + 4, end):
        if tag == 26 and data[a] & 2:
            require(b >= a + 5, "truncated number reference")
            replace.append((a + 3, _j["u16"](data, a + 3)))
    require([value for _, value in replace] == list(ROUND_GLYPH.values()), "unexpected numeral slot list")
    for address, _ in replace:
        struct.pack_into("<H", data, address, ROUND_GLYPH[number])
    return raw[:8] + zlib.compress(data, 9)


def verify_svg(svg, number=None):
    node = ET.parse(svg).getroot()
    require(node.get("width") == "661.85px" and node.get("height") == "465.3px", "unexpected root raster bounds")
    first = list(node)[0]
    require(first.get("transform") == "matrix(1.0, 0.0, 0.0, 1.0, 3.0, 100.9)",
            "unexpected root raster translation")
    if number is not None:
        ref = [entry for entry in node.iter() if entry.get("id") == "nummc"]
        require(len(ref) == 1 and ref[0].get(NS + "characterId") == str(DIGITS), "missing SVG numeral parent")
        link = ref[0].get("{http://www.w3.org/1999/xlink}href")
        digit = [entry for entry in node.iter() if "#" + (entry.get("id") or "") == link]
        require(len(digit) == 1 and any(n.get(NS + "characterId") == str(ROUND_GLYPH[number]) for n in digit[0].iter()),
                "FFDec rendered an unselected round digit")


def render_frames(ffdec, swf, selection, out, kind="png"):
    export = subprocess.run([
        "java", "-Djava.awt.headless=true", "-Xmx600m", "-jar", str(ffdec),
        "-selectid", str(ROOT), "-select", f"{ROOT}:{selection}", "-format", f"sprite:{kind}",
        "-export", "sprite", str(out), str(swf),
    ], timeout=120, check=True, capture_output=True)
    if b"Export finished." not in export.stdout:
        raise RuntimeError("offline reference renderer did not finish")
    return {int(path.stem): path for path in out.rglob(f"*.{kind}") if path.stem.isdecimal()}


def assemble(frames):
    """Pack visible alpha bounds; retain intentional blanks and world registration."""
    tiles = {}
    for pair, frame in frames.items():
        require(frame.size == VIEW, "reference raster has unexpected dimensions")
        image = frame.convert("RGBA")
        bounds = image.getchannel("A").getbbox()
        require(bool(bounds) == (pair[1] not in BLANK), "unexpected blank raster")
        if bounds:
            crop = image.crop(bounds)
            tiles[pair] = (bounds, crop, (crop.width, crop.height, crop.tobytes()))
        else:
            tiles[pair] = None
    coords = {}
    x = y = 1
    shelf = 0
    max_w = 2048
    for tile in tiles.values():
        if tile is None:
            continue
        _, crop, identity = tile
        if identity in coords:
            continue
        if x + crop.width >= max_w:
            x, y, shelf = 1, y + shelf + 1, 0
        coords[identity] = (x, y, crop.width, crop.height)
        x += crop.width + 1
        shelf = max(shelf, crop.height)
    width = max(x + w for x, _, w, _ in coords.values()) + 1
    height = y + shelf + 1
    require(height <= 4096, "atlas exceeds safe texture dimensions")
    atlas = Image.new("RGBA", (width, height))
    rows = []
    placed = set()
    for (round_number, frame), tile in tiles.items():
        if tile is None:
            rows.append({"round": round_number, "frame": frame, "blank": True})
            continue
        bounds, crop, identity = tile
        sx, sy, sw, sh = coords[identity]
        if identity not in placed:
            atlas.paste(crop, (sx, sy))
            placed.add(identity)
        rows.append({
            "round": round_number, "frame": frame, "sx": sx, "sy": sy, "sw": sw, "sh": sh,
            "x": float(Decimal(bounds[0]) - FFDEC_TRANSLATE[0]),
            "y": float(Decimal(bounds[1]) - FFDEC_TRANSLATE[1] + HOST_Y),
            "width": sw, "height": sh,
        })
    return atlas, rows, len(coords)


def export(raw, ffdec):
    verified(raw)
    require(sha(ffdec.read_bytes()) == FFDEC_SHA, "expected verified FFDec 26.6.0 jar")
    frames = {}
    with tempfile.TemporaryDirectory(prefix="bvn-opening-") as temp:
        folder = Path(temp)
        inputs = {}
        for round_number in (1, 2, 3, 4):
            swf = folder / f"round-{round_number}.swf"
            swf.write_bytes(digit_variant(raw, round_number))
            inputs[round_number] = swf

        def one_variant(round_number):
            swf = inputs[round_number]
            out = render_frames(ffdec, swf, "10-88,95-140" if round_number == 1 else "27-54",
                                folder / f"png-{round_number}")
            wanted = set(COMMON_FRAMES + NUMBER_FRAMES if round_number == 1 else NUMBER_FRAMES)
            require(set(out) == wanted, "unexpected offline-selected raster frames")
            svg = render_frames(ffdec, swf, "27,54", folder / f"svg-{round_number}", kind="svg")
            require(set(svg) == {27, 54}, "unexpected positioning verification frames")
            for f in sorted(svg):
                verify_svg(svg[f], round_number)
            result = {}
            for frame in sorted(out):
                with Image.open(out[frame]) as image:
                    result[(round_number if frame in NUMBER_FRAMES else 0, frame)] = image.copy()
            return result

        with ThreadPoolExecutor(max_workers=2) as pool:
            for result in pool.map(one_variant, (1, 2, 3, 4)):
                frames.update(result)
        return assemble(dict(sorted(frames.items())))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("fight_ui", type=Path, help="private, hash-verified fight-ui.swf from main binary #226")
    parser.add_argument("ffdec", type=Path, help="private FFDec v26.6.0 jar")
    parser.add_argument("output", type=Path, help="new private directory outside the source checkout")
    args = parser.parse_args()
    output = args.output.resolve()
    require(not output.is_relative_to(Path(__file__).resolve().parents[3]),
            "refusing to put original assets in the repository")
    atlas, rows, count = export(args.fight_ui.read_bytes(), args.ffdec.resolve())
    output.mkdir(mode=0o700, parents=True)
    (output / "round-opening").mkdir()
    asset = output / "round-opening" / "round-opening.png"
    atlas.save(asset, optimize=False, compress_level=9)
    descriptor = {
        "asset": {"path": "round-opening/round-opening.png", "sha256": sha(asset.read_bytes()),
                  "width": atlas.width, "height": atlas.height},
        "layout": {"frames": rows},
        "source": {
            "game": "BVN 3.3", "sha256": UI_SHA, "mainBinaryId": 226, "actorId": ROOT,
            "digitsId": DIGITS, "fps": 30, "numberFps": 60, "rootLabels": ROOT_LABELS,
            "rootY": int(HOST_Y), "uniqueVisibleCels": count, "ffdecJarSha256": FFDEC_SHA,
        },
    }
    (output / "stock-round-opening.json").write_text(json.dumps(descriptor, indent=2) + "\n")


if __name__ == "__main__":
    main()
