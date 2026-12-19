import importlib.util
import os
from pathlib import Path
import struct
import subprocess
import sys
import tempfile
import unittest
import zlib

sys.dont_write_bytecode = True
TOOL = Path(__file__).resolve().parents[1] / "tools" / "export-fighter-idle.py"
spec = importlib.util.spec_from_file_location("fighter_idle", TOOL)
idle = importlib.util.module_from_spec(spec)
spec.loader.exec_module(idle)


def png_rgba(raw):
    assert raw[:8] == b"\x89PNG\r\n\x1a\n"
    at = 8
    fragments = []
    while at < len(raw):
        n, label = struct.unpack_from(">I4s", raw, at)
        chunk, = struct.unpack_from(f">{n}s", raw, at + 8)
        assert zlib.crc32(label + chunk) == struct.unpack_from(">I", raw, at + 8 + n)[0]
        if label == b"IHDR":
            width, height, *fmt = struct.unpack(">IIBBBBB", chunk)
            assert fmt == [8, 6, 0, 0, 0]
        elif label == b"IDAT":
            fragments.append(chunk)
        elif label == b"IEND":
            break
        at += n + 12
    stride = 4 * width + 1
    inflated = zlib.decompress(b"".join(fragments))
    assert len(inflated) == height * stride
    assert inflated[::stride] == bytes(height)
    return width, height, b"".join(inflated[y * stride + 1:(y + 1) * stride] for y in range(height))


class FighterIdleExportTests(unittest.TestCase):
    def test_source_hash_rejects_unknown_input_before_parsing(self):
        with self.assertRaisesRegex(ValueError, "unrecognized source hash"):
            idle.extract("ichigo", b"CWS\x0f" + bytes(30))

    def test_read_pinned_placement_matrices_in_signed_twips(self):
        self.assertEqual(idle.matrix(bytes.fromhex("140a4420")), ((65536, 0, 0, 65536, 20, -479), 4))
        self.assertEqual(idle.matrix(bytes.fromhex("c90000400b8afce220")), ((65536, 0, 0, 65582, -13, -478), 9))
        self.assertEqual(idle.matrix(bytes.fromhex("176a3178")), ((65536, 0, 0, 65536, -600, -465), 4))
        self.assertEqual(idle.matrix(bytes.fromhex("17972e98")), ((65536, 0, 0, 65536, -420, -557), 4))

    def test_bitmap_stride_palette_and_png_round_trip(self):
        palette = b"\0" * 4 + bytes((30, 200, 80, 255))
        # Index padding is deliberately nonzero and must not become visible.
        indices = b"\x01\x00\x01\xff\x00\x01\x00\xfe"
        tag = struct.pack("<HBHHB", 5, 3, 3, 2, 1) + zlib.compress(palette + indices)
        width, height, pixels = idle.decode_bitmap(tag)
        color = bytes((30, 200, 80, 255))
        blank = bytes(4)
        self.assertEqual(pixels, color + blank + color + blank + color + blank)
        self.assertEqual(png_rgba(idle.as_png(width, height, pixels)), (3, 2, pixels))

    def test_decoder_bounds_and_corrupt_palette_are_rejected(self):
        for data in [zlib.compress(bytes(5)), zlib.compress(bytes(4)) + b"extra"]:
            with self.assertRaisesRegex(ValueError, "compressed payload length"):
                idle.inflate(data, 4)
        tag = struct.pack("<HBHHB", 5, 3, 1, 1, 0) + zlib.compress(bytes(4) + b"\x01\0\0\0")
        with self.assertRaisesRegex(ValueError, "palette index"):
            idle.decode_bitmap(tag)

    def test_cli_writes_no_partial_output_for_unverified_inputs(self):
        with tempfile.TemporaryDirectory() as folder:
            originals = Path(folder) / "originals"
            originals.mkdir()
            (originals / "ichigo.swf").write_bytes(b"bad")
            output = Path(folder) / "empty"
            run = subprocess.run([sys.executable, TOOL, originals, output], capture_output=True)
            self.assertNotEqual(run.returncode, 0)
            self.assertFalse(output.exists())

    @unittest.skipUnless(os.environ.get("BVN_CANONICAL_FIGHTERS_DIR"), "requires canonical offline SWFs, not distributed")
    def test_original_hash_pinned_exports_match_oracle_pixels_and_source_registration(self):
        root = Path(os.environ["BVN_CANONICAL_FIGHTERS_DIR"])
        cases = {
            "ichigo": ((71, 49), (-29, -47.2, 71, 49), (642, 26, 19, 18),
                       "5ab5864645e1977ad166789a0b0a10c3d46fa59e827666cfe70a2774d31dc9c1"),
            "naruto": ((39, 54), (-21.65, -51.76954803466797, 39, 54.03790283203125), (737, 19, 12, 11),
                       "18271152f451179d8cfc5409c22859b1c9fccaa382046750fed4f30cfcb342b6"),
        }
        for fighter, (size, registration, symbols, rgba_hash) in cases.items():
            with self.subTest(fighter=fighter):
                png, result = idle.extract(fighter, (root / f"{fighter}.swf").read_bytes())
                width, height, rgba = png_rgba(png)
                self.assertEqual((width, height), size)
                self.assertEqual(idle.sha(rgba), rgba_hash)
                self.assertEqual(idle.sha(png), result["pixels"]["pngSha256"])
                layout = result["layout"]
                self.assertEqual(tuple(layout[key] for key in ("x", "y", "width", "height")), registration)
                source = result["source"]
                self.assertEqual(tuple(source[key] for key in ("actorId", "visualId", "shapeId", "bitmapId")), symbols)
                self.assertEqual(tuple(source[key] for key in ("outerFrame", "actorFrame", "visualFrame")), (2, 1, 2))


if __name__ == "__main__":
    unittest.main(verbosity=2)
