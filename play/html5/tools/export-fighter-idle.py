#!/usr/bin/env python3
"""Export only the hash-pinned stock BVN 3.3 standing cels, outside the repository."""
import argparse
import hashlib
import json
from math import ceil
from pathlib import Path
import struct
import zlib


SOURCE = {
    "ichigo": ("8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2", 642, 26, 19, 18),
    "naruto": ("73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad", 737, 19, 12, 11),
}
IDENTITY = (65536, 0, 0, 65536, 0, 0)


def require(ok, message):
    if not ok:
        raise ValueError(message)


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


class Bits:
    def __init__(self, data, offset=0):
        self.data = data
        self.bit = offset * 8

    def take(self, size, signed=False):
        require(size >= 0 and self.bit + size <= len(self.data) * 8, "truncated bitfield")
        value = 0
        for _ in range(size):
            value = value * 2 + ((self.data[self.bit // 8] >> (7 - self.bit % 8)) & 1)
            self.bit += 1
        return value - (1 << size) if signed and size and value >> (size - 1) else value

    def offset(self):
        return ceil(self.bit / 8)


def u16(data, offset=0):
    return struct.unpack_from("<H", data, offset)[0]


def rect(data, offset=0):
    b = Bits(data, offset)
    n = b.take(5)
    values = tuple(b.take(n, signed=True) for _ in range(4))
    return values, b.offset()


def matrix(data, offset=0):
    b = Bits(data, offset)
    a = d = 65536
    wobble_y = wobble_x = 0
    if b.take(1):
        n = b.take(5)
        a, d = (b.take(n, signed=True) for _ in range(2))
    if b.take(1):
        n = b.take(5)
        wobble_y, wobble_x = (b.take(n, signed=True) for _ in range(2))
    n = b.take(5)
    x, y = (b.take(n, signed=True) for _ in range(2))
    return (a, wobble_y, wobble_x, d, x, y), b.offset()


def inflate(raw, length):
    require(0 <= length <= 64 * 1024 * 1024, "invalid inflated length")
    decoder = zlib.decompressobj()
    data = decoder.decompress(raw, length + 1)
    require(
        len(data) == length and decoder.eof and not decoder.unused_data and not decoder.unconsumed_tail,
        "invalid compressed payload length",
    )
    return data


def tags(data, start):
    while start < len(data):
        header = u16(data, start)
        start += 2
        kind, length = header >> 6, header & 63
        if length == 63:
            length = struct.unpack_from("<I", data, start)[0]
            start += 4
        require(start + length <= len(data), "tag exceeds SWF bounds")
        end = start + length
        yield kind, data[start:end]
        start = end
        if kind == 0:
            require(length == 0 and start == len(data), "unexpected data after End tag")
            return
    raise ValueError("missing SWF End tag")


def load_timeline(raw):
    require(len(raw) > 8 and raw[:3] == b"CWS" and raw[3] == 15, "expected canonical CWS15 input")
    data = inflate(raw[8:], struct.unpack_from("<I", raw, 4)[0] - 8)
    _, offset = rect(data)
    return tuple(tags(data, offset + 4))


def placed(tag, previous):
    flags, depth = tag[0], u16(tag, 1)
    old = previous.get(depth, (None, IDENTITY, None))
    require(not flags & 0x01 or depth in previous, "movable placement has no prior depth")
    at = 3
    char_id, transform, name = old if flags & 0x01 else (None, IDENTITY, None)
    if flags & 0x02:
        char_id, at = u16(tag, at), at + 2
    if flags & 0x04:
        transform, at = matrix(tag, at)
    require(not flags & 0x08, "unexpected placement color transform")
    if flags & 0x10:
        at += 2
    if flags & 0x20:
        end = tag.index(0, at)
        name, at = tag[at:end].decode(), end + 1
    require(char_id is not None and at == len(tag) and not flags & 0xc0, "unsupported placement")
    return depth, (char_id, transform, name)


def frame_states(records, count):
    display = {}
    label = None
    result = []
    for kind, tag in records:
        if kind == 26:
            depth, slot = placed(tag, display)
            display[depth] = slot
        elif kind == 28:
            del display[u16(tag)]
        elif kind == 43:
            label = tag.rstrip(b"\0").decode()
        elif kind in (4, 5, 70, 94):
            raise ValueError("unsupported display placement")
        elif kind == 1:
            result.append((label, dict(display)))
            label = None
            if len(result) == count:
                return result
    raise ValueError("not enough SWF frames")


def definition(records, kind, char_id):
    matches = [tag for code, tag in records if code == kind and u16(tag) == char_id]
    require(len(matches) == 1, f"expected one definition for #{char_id}")
    return matches[0]


def decode_bitmap(tag):
    require(tag[2] == 3, "expected indexed RGBA lossless bitmap")
    width, height = struct.unpack_from("<HH", tag, 3)
    require(0 < width <= 512 and 0 < height <= 512, "unexpected fighter bitmap dimensions")
    colors = tag[7] + 1
    stride = (width + 3) & ~3
    table_len = colors * 4
    data = inflate(tag[8:], table_len + stride * height)
    palette = tuple(data[i:i + 4] for i in range(0, table_len, 4))
    require(all(p[3] == 255 or p == b"\0" * 4 for p in palette), "unexpected premultiplied color")
    rows = [data[table_len + row * stride:table_len + row * stride + width] for row in range(height)]
    require(all(index < colors for row in rows for index in row), "palette index out of bounds")
    return width, height, b"".join(palette[index] for row in rows for index in row)


def as_png(width, height, rgba):
    def chunk(name, data):
        return struct.pack(">I", len(data)) + name + data + struct.pack(">I", zlib.crc32(name + data))
    pixels = b"".join(b"\0" + rgba[i:i + width * 4] for i in range(0, len(rgba), width * 4))
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(pixels, 9)) + chunk(b"IEND", b""))


def extract(fighter, raw):
    source_sha, actor_id, visual_id, shape_id, bitmap_id = SOURCE[fighter]
    require(sha(raw) == source_sha, f"{fighter}: unrecognized source hash")
    root = load_timeline(raw)
    parent = frame_states(root, 2)[1][1]
    require(set(parent) == {1}, "unexpected stock root F2 display list")
    actor_slot = parent[1]
    require(actor_slot[0] == actor_id and actor_slot[2] == "mc", "stock actor not found at outer F2")
    actor = definition(root, 39, actor_id)
    standing_label, slots = frame_states(tags(actor, 4), 1)[0]
    require(standing_label == "站立", "expected standing label at actor F1")
    visible = [slot for slot in slots.values() if slot[2] not in {"AImain", "bdmn"}]
    require(len(visible) == 1 and visible[0][0] == visual_id, "standing visual placement not unique")
    visual = definition(root, 39, visual_id)
    require(u16(visual, 2) == 12, "unexpected standing child timeline length")
    idle_frames = frame_states(tags(visual, 4), 3)
    require(all(slots == {1: (shape_id, IDENTITY, None)} for _, slots in idle_frames), "first cel changes within F1–F3")
    shape = definition(root, 2, shape_id)
    bounds, offset = rect(shape, 2)
    require(shape[offset:offset + 2] == b"\x01\x41" and u16(shape, offset + 2) == bitmap_id, "unexpected shape fill")
    fill, offset = matrix(shape, offset + 4)
    require(fill == (65536 * 20, 0, 0, 65536 * 20, 0, 0) and shape[offset] == 0, "unexpected bitmap fill transform")
    width, height, rgba = decode_bitmap(definition(root, 36, bitmap_id))
    require(bounds == (0, width * 20, 0, height * 20), "expected full untrimmed bitmap fill")
    outer = actor_slot[1]
    inner = visible[0][1]
    require(outer[1] == outer[2] == 0 and inner[:4] == IDENTITY[:4], "unexpected affine transform")
    sx, sy = outer[0] / 65536, outer[3] / 65536
    png = as_png(width, height, rgba)
    return png, {
        "layout": {
            "assetId": fighter, "x": (outer[4] + inner[4] * sx) / 20,
            "y": (outer[5] + inner[5] * sy) / 20, "width": width * sx, "height": height * sy,
        },
        "pixels": {"width": width, "height": height, "sha256": sha(rgba), "pngSha256": sha(png)},
        "source": {
            "sha256": source_sha, "actorId": actor_id, "outerFrame": 2, "actorFrame": 1,
            "visualId": visual_id, "visualFrame": 2, "sameCelFrames": [1, 2, 3],
            "shapeId": shape_id, "bitmapId": bitmap_id, "outerMatrix": outer, "innerMatrix": inner,
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("originals", type=Path, help="same-version verified fighter SWFs")
    parser.add_argument("output", type=Path, help="new private directory outside the source checkout")
    args = parser.parse_args()
    output = args.output.resolve()
    require(not output.is_relative_to(Path(__file__).resolve().parents[3]), "refusing to put original assets in the repository")
    bundles = {name: extract(name, (args.originals / f"{name}.swf").read_bytes()) for name in SOURCE}
    output.mkdir(mode=0o700, parents=True)
    images = output / "fighters"
    images.mkdir()
    descriptor = {}
    for fighter, (png, info) in bundles.items():
        (images / f"{fighter}.png").write_bytes(png)
        descriptor[fighter] = info
    (output / "fighter-idle.json").write_text(json.dumps(descriptor, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
