#!/usr/bin/env python3
"""Offline source and export-mode tests for selection BGM and menu sounds."""
import os
from pathlib import Path
import runpy
import struct
import tempfile
import unittest

TOOL = Path(__file__).resolve().parents[1] / "tools" / "export-selection-audio.py"
MODULE = runpy.run_path(str(TOOL))
CANONICAL = os.environ.get("BVN_SELECTION_TEST_MAIN")


class SelectionAudioTest(unittest.TestCase):
    def test_original_bgm_preload_requires_the_exact_unique_registration(self):
        check = MODULE["check_preload"]
        good = b'<preload><bgm path="assets/bgm"><item>select.mp3</item></bgm></preload>'
        check(good)
        for bad in (good.replace(b"assets/bgm", b"other"),
                    good.replace(b"select.mp3", b"loading.mp3"),
                    good.replace(b"</bgm>", b"<item>select.mp3</item></bgm>"),
                    good.replace(b"</preload>", b"<bgm/></preload>")):
            with self.assertRaisesRegex(ValueError, "preload"):
                check(bad)

    def test_first_mp3_header_checks_original_mpeg2_stereo_and_16khz(self):
        native = (b"ID3" + bytes([3, 0, 0]) + bytes([0, 0, 0, 3]) + b"tag" +
                  bytes.fromhex("fff34850"))
        self.assertEqual(MODULE["bgm_channels_rate"](native), (2, 16000))
        for bad in (native[:14], native[:6] + bytes([0x80]) + native[7:],
                    native[:-3] + bytes.fromhex("fb4850"), native[:-2] + bytes.fromhex("4c50")):
            with self.assertRaisesRegex(ValueError, "truncated|invalid|unexpected"):
                MODULE["bgm_channels_rate"](bad)

    def test_one_original_music_track_runs_across_all_selection_steps(self):
        desc = MODULE["music_desc"]()
        self.assertEqual(desc["archivePath"], "assets/bgm/select.mp3")
        self.assertEqual((desc["rate"], desc["channels"], desc["decodedPcmFrames"]), (16000, 2, 929088))
        self.assertEqual(desc["trigger"], {
            "start": "selection-build", "stop": "selection-destroy", "loop": "full-file",
            "repeatCount": 2147483647, "persistBetweenSelectionSteps": True, "restartSameSound": False,
        })

    def test_menu_ids_native_sample_counts_and_authored_class_names(self):
        cues = MODULE["CUES"]
        self.assertEqual(set(cues), {223, 224})
        self.assertEqual(cues[223][:5], ("focus", "snd_menu1", 6341, 1664, 9216))
        self.assertEqual(cues[224][:5], ("confirm", "snd_menu2", 13750, 3016, 16704))
        self.assertEqual(MODULE["AUDIO"]["SEEK"], 1671)
        for symbol, length in ((223, 12726), (224, 27544)):
            row = cues[symbol]
            self.assertEqual(44 + row[2] * 2, length)
            forged_tag = bytes.fromhex("00002a") + struct.pack("<Ih", row[2], 1671) + bytes(row[3])
            tag = struct.pack("<H", symbol) + forged_tag[2:]
            with self.assertRaisesRegex(ValueError, "metadata|bytes"):
                MODULE["AUDIO"]["read_sound"]([(14, tag)], symbol, row)

    def test_fake_sources_and_in_repo_output_are_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            bad = root / "fake.swf"
            bad.write_bytes(b"FWS" + bytes(50))
            with self.assertRaisesRegex(ValueError, "canonical"):
                MODULE["export"](bad, root / "not-written")
            self.assertFalse((root / "not-written").exists())
            with self.assertRaisesRegex(ValueError, "outside the checkout"):
                MODULE["export"](bad, TOOL.parent / "not-written")

    @unittest.skipUnless(CANONICAL, "set BVN_SELECTION_TEST_MAIN to original authenticated main SWF")
    def test_real_archive_music_and_sampled_calls_are_verified_together(self):
        raw, cues = MODULE["read_main"](Path(CANONICAL))
        self.assertEqual(len(raw), 238591)
        self.assertEqual(MODULE["bgm_channels_rate"](raw), (2, 16000))
        self.assertEqual(MODULE["SWF"]["sha"](raw), MODULE["BGM_SHA"])
        self.assertEqual({k: len(d) for k, d in cues.items()}, {223: 1664, 224: 3016})


if __name__ == "__main__":
    unittest.main()
