#!/usr/bin/env python3
"""Asset-free tests for the original Naruto guard FX offline recipe."""
import importlib.util
from pathlib import Path
import struct
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
import wave

from PIL import Image

FILE = Path(__file__).resolve().parents[1] / "tools" / "export-naruto-guard-effects.py"
SPEC = importlib.util.spec_from_file_location("guard_fx_export", FILE)
FX = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(FX)


class TestGuardEffectExport(unittest.TestCase):
    def test_bad_source_and_repo_destination_do_not_emit_pack(self):
        with TemporaryDirectory() as name:
            root = Path(name)
            bad = root / "not-original.swf"
            bad.write_bytes(b"CWS" + b"\0" * 90)
            with self.assertRaisesRegex(ValueError, "exact verified original"):
                FX.export(bad, bad, root / "pack")
            self.assertFalse((root / "pack").exists())
        with self.assertRaisesRegex(ValueError, "outside the checkout"):
            FX.export(FILE, FILE, FILE.parent / "guard-test-nothing")

    def test_each_single_frame_projection_preserves_matrix_color_and_depth(self):
        t = FX.raw_tag
        effect = struct.pack("<HH", 571, 10) + t(45, b"*\0\0\0")
        for j, pair in enumerate(FX.SOURCE_SHAPES):
            for depth, sym in enumerate(pair, 1):
                if not j:
                    effect += t(26, FX.FIRST_PLACEMENTS[depth - 1])
                else:
                    effect += t(26, struct.pack("<BHH", 3, depth, sym))
            effect += t(1) + t(1)
        effect += t(28, b"\x01\0") + t(28, b"\x02\0") + t(1)
        effect += t(26, FX.FIRST_PLACEMENTS[0]) + t(1) + t(0)
        frames = FX.projected_placements(effect)
        self.assertEqual(len(frames), 4)
        for projection, pair in zip(frames, FX.SOURCE_SHAPES, strict=True):
            for tag, sym, signed in zip(projection, pair, FX.FIRST_PLACEMENTS, strict=True):
                self.assertEqual(FX.u16(tag, 3), sym)
                self.assertEqual(tag[:3], signed[:3])
                self.assertEqual(tag[5:], signed[5:])
        self.assertEqual(FX.CACHE, (0, 0, 1, 1, 2, 2, 3, 3, None))
        with self.assertRaises(ValueError):
            FX.projected_placements(effect.replace(t(28, b"\x02\0"), b"", 1))

    def test_guard_wave_excludes_only_verified_non_mpeg_trailer(self):
        valid_frame = bytes.fromhex("fff350c0") + bytes(126)
        valid_mpeg = valid_frame * 24
        payload = valid_mpeg + FX.TRAILER
        source = struct.pack("<HBIh", 14, 0x2a, 13824, 0) + payload
        with patch.object(FX, "MP3_SHA", FX.sha(payload)):
            self.assertEqual(FX.audible_mp3([(14, source, 0, len(source))]), valid_mpeg)
        corrupted = payload[:-1] + b"\x02"
        with patch.object(FX, "MP3_SHA", FX.sha(corrupted)):
            with self.assertRaisesRegex(ValueError, "non-MPEG trailer"):
                FX.audible_mp3([(14, source[:9] + corrupted, 0, len(source))])

    def test_wave_packages_exact_mono_pcms_without_resampling(self):
        raw = b"\x19\0" * 13824
        with TemporaryDirectory() as name, patch.object(FX.subprocess, "run",
                                                         return_value=type("Result", (), {"stdout": raw})()) as p:
            out = Path(name)
            info = FX.write_wave(out, b"mp3", "ffmpeg")
            self.assertIn("-xerror", p.call_args.args[0])
            self.assertEqual(p.call_args.kwargs["input"], b"mp3")
            with wave.open(str(out / info["file"]), "rb") as wav:
                self.assertEqual((wav.getnchannels(), wav.getsampwidth(), wav.getframerate(), wav.getnframes()),
                                 (1, 2, 22050, 13824))
                self.assertEqual(wav.readframes(13824), raw)
            self.assertEqual(info["byteLength"], 27692)

    def test_atlas_offsets_and_bitmapdata_crop_do_not_use_common_union(self):
        pivots = (
            (-18.799601745605468, -41.498043823242185),
            (-24.772091674804688, -59.478085327148435),
            (-25.05, -62.55), (-24.772091674804688, -61.86735229492187),
        )
        with TemporaryDirectory() as name:
            target = Path(name)
            mock = []
            for j, (w, h) in enumerate(FX.FULL_DIMS):
                i = Image.new("RGBA", (w, h))
                i.putpixel((0, 0), (j, 10, 30, 255))
                i.putpixel((w - 1, h - 1), (255, 0, 0, 255))
                p = target / f"raw-{j}.png"
                i.save(p)
                mock.append(p)
            bounds = [(*pivot, w + 0.02, h + 0.5) for pivot, (w, h) in zip(pivots, FX.CEL_DIMS)]
            result = FX.write_atlas(target, mock, bounds)
            self.assertEqual((result["width"], result["height"]), (52, 462))
            with Image.open(target / result["file"]) as a:
                for j, row in enumerate(result["cells"]):
                    self.assertEqual((row["x"], row["y"]), pivots[j])
                    self.assertEqual((row["sx"], row["sy"]), (1, (1, 89, 210, 337)[j]))
                    self.assertEqual(a.getpixel((row["sx"], row["sy"])), (j, 10, 30, 255))
                    self.assertEqual(a.getpixel((row["sx"] + row["width"], row["sy"] + row["height"])), (0, 0, 0, 0))


if __name__ == "__main__":
    unittest.main()
