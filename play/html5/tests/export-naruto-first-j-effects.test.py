#!/usr/bin/env python3
"""Asset-free tests for source-limited Naruto first-J FX export."""
import importlib.util
from pathlib import Path
import struct
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
import wave

from PIL import Image

FILE = Path(__file__).resolve().parents[1] / "tools" / "export-naruto-first-j-effects.py"
SPEC = importlib.util.spec_from_file_location("naruto_first_j_fx", FILE)
FX = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(FX)


class TestNarutoFirstJEffectsExport(unittest.TestCase):
    def test_unverified_source_and_in_repo_output_fail_closed(self):
        with TemporaryDirectory() as name:
            root = Path(name)
            dummy = root / "bad.swf"
            dummy.write_bytes(b"CWS" + bytes(80))
            with self.assertRaisesRegex(ValueError, "canonical source"):
                FX.export(dummy, dummy, dummy, root / "effects")
            self.assertFalse((root / "effects").exists())
        with self.assertRaisesRegex(ValueError, "outside the checkout"):
            FX.export(FILE, FILE, FILE, FILE.parent / "assets-out")

    def test_swing_must_be_own_symbol_737_f132_snd_58(self):
        cls = struct.pack("<HH", 1, 737) + "naruto_fla.鸣人全动作_1".encode() + b"\0"
        t = FX.swf.raw_tag
        p = struct.pack("<HH", 737, 1455) + t(1) * 131 + t(15, b"\x3a\0\0") + t(1) * 9 + t(0)
        FX.confirm_swing([(76, cls, 0, 0), (39, p, 0, 0)])
        bad = p.replace(t(15, b"\x3a\0\0"), t(15, b"\x49\0\0"))
        with self.assertRaisesRegex(ValueError, "F132 StartSound #58"):
            FX.confirm_swing([(76, cls, 0, 0), (39, bad, 0, 0)])

    def test_slots_keep_original_affine_and_color_data_through_replacement(self):
        t = FX.swf.raw_tag
        source = struct.pack("<HH", 662, 12) + t(45, b"*\0\0\0")
        for j, shapes in enumerate(FX.SOURCE_SHAPES):
            for d, sym in enumerate(shapes, 1):
                if j == 0 or (j == 2 and d == 2):
                    source += t(26, FX.INITIAL_PLACEMENTS[d - 1])
                else:
                    source += t(26, struct.pack("<BHH", 3, d, sym))
            source += t(1) * 2
        source += t(28, b"\x01\0") + t(28, b"\x02\0") + t(1) * 2 + t(0)
        frames = FX.first_j_projections(source)
        self.assertEqual([len(frame) for frame in frames], [1, 1, 2, 2, 2])
        self.assertEqual(FX.CACHE, (0, 0, 1, 1, 2, 2, 3, 3, 4, 4, None))
        for records, shapes in zip(frames, FX.SOURCE_SHAPES, strict=True):
            for tag, sym, original in zip(records, shapes, FX.INITIAL_PLACEMENTS):
                self.assertEqual(FX.swf.u16(tag, 3), sym)
                self.assertEqual(tag[:3] + tag[5:], original[:3] + original[5:])
                self.assertNotEqual(FX.swf.matrix(tag)[0], 0)  # tiny skews must not be rounded away
        with self.assertRaisesRegex(ValueError, "F11/F12 blank"):
            FX.first_j_projections(source.replace(t(28, b"\x02\0"), b"", 1))

    def test_signed_seek_keeps_native_hit_window_and_swing_is_not_resampled(self):
        with TemporaryDirectory() as name:
            root = Path(name)
            for id_, raw_count, rate, kept, seek in [(58, 8064, 44100, 8064, 0), (3, 19008, 22050, 16128, 1671)]:
                body = b"".join(n.to_bytes(2, "little", signed=True) for n in range(raw_count))
                with patch.object(FX.subprocess, "run", return_value=type("FFmpeg", (), {"stdout": body})()):
                    meta = FX.write_wave(root, id_, b"mpeg", "ffmpeg")
                with wave.open(str(root / meta["file"]), "rb") as wav:
                    self.assertEqual((wav.getframerate(), wav.getnframes(), wav.getnchannels(), wav.getsampwidth()),
                                     (rate, kept, 1, 2))
                    self.assertEqual(wav.readframes(kept), body[seek * 2:(seek + kept) * 2])

    def test_frame_atlas_preserves_variable_pivots_and_clips_as_bitmapdata(self):
        pivots = [
            (-16.450538635253906, -12.860621643066406),
            (-26.057289123535156, -24.566004943847656),
            (-21.24878692626953, -15.413703918457031),
            (-20.798988342285156, -15.713417053222656),
            (-19.749305725097656, -16.162757873535156),
        ]
        with TemporaryDirectory() as name:
            root = Path(name)
            paths, bounds = [], []
            for i, ((w, h), pivot) in enumerate(zip(FX.CEL_DIMS, pivots, strict=True)):
                path = root / (str(i) + ".png")
                image = Image.new("RGBA", (w + 1, h + 1))
                image.putpixel((0, 0), (100, i, 37, 255))
                image.putpixel((w, h), (255, 0, 0, 255))
                image.save(path)
                paths.append(path)
                bounds.append((*pivot, w + .05, h + .05))
            result = FX.write_atlas(root, paths, bounds)
            self.assertEqual((result["width"], result["height"]), (59, 184))
            with Image.open(root / result["file"]) as atlas:
                for i, cel in enumerate(result["cells"]):
                    self.assertEqual((cel["x"], cel["y"]), pivots[i])
                    self.assertEqual(cel["sy"], [1, 33, 88, 120, 152][i])
                    self.assertEqual(atlas.getpixel((cel["sx"], cel["sy"])), (100, i, 37, 255))
                    self.assertEqual(atlas.getpixel((cel["sx"] + cel["width"], cel["sy"] + cel["height"])), (0, 0, 0, 0))


if __name__ == "__main__":
    unittest.main()
