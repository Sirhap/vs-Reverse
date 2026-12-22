#!/usr/bin/env python3
"""Export only first-form #499 grounded Up+U from pinned SWF and FFDec inputs."""
import argparse
import json
from pathlib import Path
import runpy
import struct
import tempfile
import zlib

from PIL import Image

AIR = runpy.run_path(str(Path(__file__).with_name("export-stock-rukia-air-j.py")))
BASE, TITLE, W, J = (AIR[k] for k in ("BASE", "TITLE", "W", "J"))
need, sha, tag = W["require"], W["sha"], TITLE["tag"]
MATRIX = (65536, 0, 0, 65536, -333, -1808)
MARKERS = {445: (43257, 0, 0, 77859, 458, -1349),
           446: (97372, 0, 0, 157028, 399, -2332),
           447: (122148, 0, 0, 198119, 389, -2842)}
CONTROLS = (440, 444, 445, 446, 447, 448, 453, 469)
PIN = "cd78d970ced84acdd37931e7eb04dc71420381ad6247ea7f0b64d2c759312892"


def place(depth, symbol, matrix=b"\0"):
    return b"\x06" + struct.pack("<HH", depth, symbol) + matrix


def film(symbol, ids):
    frames = [(tag(28, struct.pack("<H", 1)) if i else b"") +
              tag(26, place(1, child)) + tag(1) for i, child in enumerate(ids)]
    return struct.pack("<HH", symbol, len(ids)) + b"".join(frames) + tag(0)


def trace(root, records):
    need(W["frame_states"](root, 2)[1][1] == {1: (499, BASE["OUTER"], "mc")}, "wrong Rukia form")
    states = J["tracked_frames"](records, set(range(440, 470)))
    matrix = None
    up, neutral = [], []
    frame = 1
    for kind, data in records:
        if kind == 1:
            frame += 1
        elif kind in (15, 89):
            if 440 <= frame <= 469:
                up.append((frame, kind, data.hex()))
            elif 337 <= frame <= 367:
                neutral.append((frame, kind, data.hex()))
        elif frame == 440 and kind == 26 and W["u16"](data, 1) == 23:
            m, end = W["matrix"](data, 5)
            need(data[0] & 6 == 6 and m == MATRIX and end == len(data), "bad actor placement")
            matrix = data[5:end]
    need(matrix and up == [(443, 15, "4d0000"), (445, 15, "520001f00a0000")] and
         [(k, d) for _, k, d in up] == [(k, d) for _, k, d in neutral],
         "StartSound must exactly equal neutral U, including #82 InPoint")
    layouts = {}
    identity = J["COLOR_IDENTITY"]
    for frame, (label, slots) in states.items():
        visible = tuple((depth, slots[depth][0]) for depth in (23, 24) if depth in slots)
        need(visible and label == ("招3" if frame == 440 else None), "wrong label")
        need(set(slots) == {1, 28} | {d for d, _ in visible} | ({25} if frame in MARKERS else set()) and
             slots[28] == (5, BASE["BODY_MATRIX"], "bdmn", identity), "wrong display layers")
        for depth, symbol in visible:
            need(slots[depth] == (symbol, MATRIX, None, identity), "wrong visible placement")
        if frame in MARKERS:
            need(slots[25] == (5, MARKERS[frame], "zh3atm", identity), "wrong attack marker")
        layouts[frame] = visible
    return matrix, up, layouts


def original_frame(records, frame):
    """Isolate actual PlaceObject2 deltas, independent from resolved slot layouts."""
    n = 1
    active = {}
    for kind, data in records:
        if kind == 1:
            if n == frame:
                break
            n += 1
        elif n >= 440 and kind == 26 and W["u16"](data, 1) in (23, 24):
            depth, flags = W["u16"](data, 1), data[0]
            if flags in (6, 7):
                active[depth] = b"\x06" + data[1:]
            elif flags == 3 and depth in active:
                active[depth] = active[depth][:3] + data[3:5] + active[depth][5:]
            else:
                raise ValueError("Unsupported visible layer delta")
        elif n >= 440 and kind == 28 and W["u16"](data) in (23, 24):
            active.pop(W["u16"](data), None)
    return AIR["sprite"](499, [active[d] for d in sorted(active)])


def raster(jar, swf, out, symbol, count):
    for fmt in ("svg", "png"):
        TITLE["ffdec"](jar, swf, out / fmt, f"{symbol}:1-{count}", str(symbol), "sprite", fmt)
    result = []
    for frame in range(1, count + 1):
        origin = TITLE["translated_origin"](next((out / "svg").rglob(f"{frame}.svg")))
        with Image.open(next((out / "png").rglob(f"{frame}.png"))) as input_image:
            image = input_image.convert("RGBA")
        need(image.getbbox(), "empty pose")
        result.append((origin, image))
    return result


def export(main, jar, dest):
    dest = dest.resolve()
    need(not dest.exists() and not dest.is_relative_to(Path(__file__).resolve().parents[3]), "new private output required")
    raw = BASE["get_source"](main)
    need(sha(raw) == BASE["SOURCE_SHA"] and sha(jar.read_bytes()) == TITLE["FFDEC_SHA"], "wrong source or FFDec")
    root = W["load_timeline"](raw)
    records = list(W["tags"](W["definition"](root, 39, 499), 4))
    matrix, cues, layouts = trace(root, records)
    unique = list(dict.fromkeys(layouts.values()))
    body = zlib.decompress(raw[8:])
    start = W["rect"](body)[1] + 4
    original = [(k, v) for k, v in W["tags"](body, start) if k]
    bank = [(39, AIR["sprite"](64001+i, [place(d, v, matrix) for d, v in layers])) for i, layers in enumerate(unique)]
    bank.append((39, film(65200, [64001+i for i in range(len(unique))])))

    def write_swf(path, tags):
        data = body[:start] + b"".join(tag(k, b) for k, b in tags) + tag(0)
        path.write_bytes(raw[:4] + struct.pack("<I", len(data)+8) + zlib.compress(data))

    with tempfile.TemporaryDirectory() as tmp:
        scratch = Path(tmp)
        swf = scratch / "bank.swf"
        write_swf(swf, original + bank)
        rows = raster(jar, swf, scratch / "bank", 65200, len(unique))
        checks = []
        for f in CONTROLS:
            # The unsampled second control frame ensures both FFDec renderings
            # have identical bounds, hence identical subpixel raster phase.
            src = [(k, original_frame(records, f) if k == 39 and W["u16"](d) == 499 else d) for k, d in original]
            control = scratch / f"c{f}.swf"
            write_swf(control, src + bank + [(39, film(65201, [499, 65200]))])
            ((so, single),) = raster(jar, control, scratch / str(f), 65201, 1)
            o, image = rows[unique.index(layouts[f])]
            box, sb = image.getbbox(), single.getbbox()
            a, b = image.crop(box), single.crop(sb)
            need(a.size == b.size and a.tobytes() == b.tobytes() and
                 all(abs(box[i]-o[i]-(sb[i]-so[i])) < 1e-5 for i in (0, 1)), f"F{f} differs")
            checks.append(dict(frame=f, matchedWorldPixels=True, rgbaSha256=sha(a.tobytes())))
    png, width, height, rects = W["build_atlas"]({i: (im.width, im.height, im.tobytes(), None, (0, 0))
                                                 for i, (_, im) in enumerate(rows)})
    frames = []
    for frame in range(440, 470):
        i = unique.index(layouts[frame])
        ox, oy = rows[i][0]
        sx, sy, sw, sh = rects[i]
        frames.append(dict(frame=frame, layers=layouts[frame], sx=sx, sy=sy, sw=sw, sh=sh,
                           x=round(-.55-ox, 8), y=round(-23.7-oy, 8), width=sw, height=sh))
    meta = dict(schema="bvn33-stock-rukia-up-u/v1", source=dict(sha256=sha(raw), actor=499, outerFrame=2,
                label="招3", sourceFrames=[440, 469], idle=470, visibleMatrix=MATRIX, markers=MARKERS, cues=cues,
                controls=checks, raster="FFDec 26.6.0 (not Adobe BitmapData parity)"),
                art=dict(file="rukia.png", width=width, height=height, sha256=sha(png)), frames=frames)
    encoded = (json.dumps(meta, ensure_ascii=False, indent=2) + "\n").encode()
    need(sha(encoded) == PIN, "noncanonical Up+U resource")
    art = dest / "stock-rukia-up-u"
    art.mkdir(mode=0o700, parents=True)
    (art / "rukia.png").write_bytes(png)
    (art / "manifest.json").write_bytes(encoded)
    print(f"stock-rukia-up-u: {PIN} ({len(checks)} independently registered frames)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ("main", "ffdec", "out"):
        parser.add_argument(key, type=Path)
    args = parser.parse_args()
    export(args.main, args.ffdec, args.out)
