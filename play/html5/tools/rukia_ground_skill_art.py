"""Shared offline rasterization for #499 ground skills with visible depths 23/24.
Move scripts own the signed source/form, their display markers, actions and cues.
This helper only registers the verified timelines and checks isolated source pixels.
"""
from pathlib import Path
import runpy
import struct
import tempfile
import zlib

from PIL import Image

AIR = runpy.run_path(str(Path(__file__).with_name("export-stock-rukia-air-j.py")))
TITLE, W = AIR["TITLE"], AIR["W"]
need, sha, tag = W["require"], W["sha"], TITLE["tag"]


def place(depth, symbol, matrix=b"\0"):
    return b"\x06" + struct.pack("<HH", depth, symbol) + matrix


def film(symbol, ids):
    frames = [(tag(28, struct.pack("<H", 1)) if i else b"") +
              tag(26, place(1, child)) + tag(1) for i, child in enumerate(ids)]
    return struct.pack("<HH", symbol, len(ids)) + b"".join(frames) + tag(0)


def original_frame(records, frame, first):
    """Isolate actual PlaceObject2 deltas, independent from resolved slot layouts."""
    n = 1
    active = {}
    for kind, data in records:
        if kind == 1:
            if n == frame:
                break
            n += 1
        elif n >= first and kind == 26 and W["u16"](data, 1) in (23, 24):
            depth, flags = W["u16"](data, 1), data[0]
            if flags == 0x36 and data[3:5] == struct.pack("<H", 5):
                active.pop(depth, None)  # named marker, not a visible layer
            elif flags in (6, 7):
                active[depth] = b"\x06" + data[1:]
            elif flags == 3 and depth in active:
                active[depth] = active[depth][:3] + data[3:5] + active[depth][5:]
            else:
                raise ValueError("Unsupported visible layer delta")
        elif n >= first and kind == 28 and W["u16"](data) in (23, 24):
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


def registered_atlas(raw, jar, records, layouts, matrix, controls):
    first = min(layouts)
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
        for f in controls:
            # The unsampled second control frame ensures both FFDec renderings
            # have identical bounds, hence identical subpixel raster phase.
            src = [(k, original_frame(records, f, first) if k == 39 and W["u16"](d) == 499 else d) for k, d in original]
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
    for frame in sorted(layouts):
        i = unique.index(layouts[frame])
        ox, oy = rows[i][0]
        sx, sy, sw, sh = rects[i]
        frames.append(dict(frame=frame, layers=layouts[frame], sx=sx, sy=sy, sw=sw, sh=sh,
                           x=round(-.55-ox, 8), y=round(-23.7-oy, 8), width=sw, height=sh))
    return png, width, height, frames, checks
