#!/usr/bin/env python3
"""Asset-free fail-closed and packing tests for the offline first-J exporter."""
import importlib.util
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
import wave

from PIL import Image

FILE = Path(__file__).resolve().parents[1] / "tools" / "export-ichigo-first-j-effects.py"
SPEC = importlib.util.spec_from_file_location("first_j_fx_export", FILE)
FX = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(FX)


class TestFirstJEffectExport(unittest.TestCase):
    def test_wrong_swfs_do_not_create_pack(self):
        with TemporaryDirectory() as temp:
            parent = Path(temp)
            a = parent / "wrong.swf"
            a.write_bytes(b"CWS" + bytes(12))
            out = parent / "result"
            with self.assertRaisesRegex(ValueError, "source hash or format"):
                FX.export(a, a, a, out, "java", "ffmpeg")
            self.assertFalse(out.exists())

    def test_does_not_write_asset_pack_into_repo(self):
        target = FILE.parents[3] / "fake-effect-output"
        with self.assertRaisesRegex(ValueError, "new private output"):
            FX.export(target, target, target, target, "java", "ffmpeg")
        self.assertFalse(target.exists())

    def test_packing_copies_each_source_cel_and_records_native_offset(self):
        with TemporaryDirectory() as temp:
            parent = Path(temp)
            for frame, cell in enumerate(FX.CACHE, 1):
                i = Image.new("RGBA", (115, 120))
                i.putpixel((0, 0), (5 * cell, 10, 233, 255))
                i.save(parent / f"{frame}.png")
            atlas_meta = FX.create_atlas(parent, parent)
            self.assertEqual((atlas_meta["width"], atlas_meta["height"]), (116, 605))
            self.assertEqual([c["sourceFrame"] for c in atlas_meta["cells"]], [1, 2, 4, 6, 8])
            with Image.open(parent / atlas_meta["file"]) as atlas:
                for addr, cel in enumerate(atlas_meta["cells"]):
                    self.assertEqual((cel["x"], cel["y"]), (-57.7, -53.65))
                    self.assertEqual(atlas.getpixel((cel["sx"], cel["sy"])), (5 * addr, 10, 233, 255))
                    self.assertEqual(atlas.getpixel((cel["sx"] - 1, cel["sy"])), (0, 0, 0, 0))
            i = Image.new("RGBA", (115, 120))
            i.putpixel((114, 119), (255, 0, 0, 255))
            i.save(parent / "4.png")
            with self.assertRaisesRegex(ValueError, "transparency"):
                FX.create_atlas(parent, parent)

    def test_source_sample_windows_use_positive_swf_seek_and_no_rate_conversion(self):
        with TemporaryDirectory() as temp:
            root = Path(temp)
            # Simulate an external decoder emitting a counted PCM buffer only.
            # No original assets are needed for the seek-window unit test.
            from unittest.mock import patch
            for sound_id, raw_frames, rate in [(73, 8064, 44100), (27, 10368, 22050)]:
                raw = (b"".join(i.to_bytes(2, "little", signed=True) for i in range(raw_frames)))
                with patch.object(FX.subprocess, "run", return_value=type("Decoder", (), {"stdout": raw})()):
                    result = FX.write_wave(root, sound_id, b"fake", "ffmpeg")
                with wave.open(str(root / result["file"]), "rb") as wav:
                    self.assertEqual((wav.getnchannels(), wav.getsampwidth(), wav.getframerate()),
                                     (1, 2, rate))
                    self.assertEqual(wav.getnframes(), result["pcmFrames"])
                    self.assertEqual(int.from_bytes(wav.readframes(1), "little", signed=True),
                                     result["swfSeekSamples"])
            self.assertEqual(FX.SOUNDS[73][2:4], (8064, 0))
            self.assertEqual(FX.SOUNDS[27][2:4], (7423, 1671))

    def test_effectview_cache_duplicates_and_removal_callback_are_separate(self):
        self.assertEqual(FX.CACHE, (0, 1, 1, 2, 2, 3, 3, 4, 4))
        self.assertEqual(len(FX.CACHE) - 1, 8)
        self.assertEqual(len(FX.PLACEMENTS), 6)
        self.assertEqual(FX.PLACEMENTS[-1], (10, 28, "0100"))


if __name__ == "__main__":
    unittest.main()
