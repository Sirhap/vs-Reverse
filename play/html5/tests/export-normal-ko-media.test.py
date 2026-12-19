#!/usr/bin/env python3
"""Offline export tests for normal KO media and grounded stock death voices."""
import io
import os
from pathlib import Path
import runpy
import struct
import tempfile
import unittest
from unittest.mock import patch
import wave

from PIL import Image

TOOLS = Path(__file__).resolve().parents[1] / "tools"
AUDIO = runpy.run_path(str(TOOLS / "export-normal-ko-audio.py"))
FX = runpy.run_path(str(TOOLS / "export-normal-ko-effects.py"))
VOICE = runpy.run_path(str(TOOLS / "export-ko-victim-voices.py"))
CANONICAL = os.environ.get("BVN_KO_TEST_EFFECT")


def symbol_tag(entries):
    data = struct.pack("<H", len(entries))
    for ident, name in entries:
        data += struct.pack("<H", ident) + name.encode() + bytes(1)
    return 76, data


class NormalKoMediaTest(unittest.TestCase):
    def test_only_normal_announcer_is_exported_after_elapsed_500ms(self):
        cues = AUDIO["trigger_rows"]()
        self.assertEqual(set(AUDIO["SPECS"]), {2216, 2218})
        self.assertEqual(set(cues), {2216, 2218})
        self.assertEqual(cues[2218]["elapsedMs"], 0)
        self.assertEqual(cues[2216]["elapsedMs"], 500)
        self.assertEqual(cues[2216]["rootFrame"], 145)
        self.assertEqual(cues[2216]["excludedActorActionStates"], [12, 13])

    def test_symbol_class_not_confused_with_enhanced_or_an_alias(self):
        names = {2216: "snd_ko", 2218: "snd_over_hit", 2217: "snd_ko_bs"}
        good = list(names.items())
        AUDIO["verify_classes"]([symbol_tag(good)], names)
        for bad in (good[:-1], good + [good[0]], [(2216, "snd_ko_bs"), *good[1:]]):
            with self.assertRaisesRegex(ValueError, "duplicate|names differ"):
                AUDIO["verify_classes"]([symbol_tag(bad)], names)

    def test_pcm_seek_preserves_exact_mono_native_window_for_each_cue(self):
        for ident, row, seek in (
            *((ident, row, 1671) for ident, row in AUDIO["SPECS"].items()),
            (22, FX["FLOOR_SOUND"], 1671),
            *((ident, row, seek) for ident, seek, row in VOICE["SPECS"].values()),
        ):
            n, decoded = row[2], row[4]
            data = b"".join(struct.pack("<h", sample % 32768) for sample in range(decoded))
            expected = io.BytesIO()
            with wave.open(expected, "wb") as w:
                w.setparams((1, 2, 22050, 0, "NONE", "not compressed"))
                w.writeframes(data[seek * 2:(seek + n) * 2])
            test_row = (*row[:-1], AUDIO["SOURCE"]["sha"](expected.getvalue()))
            with tempfile.TemporaryDirectory() as tmp:
                with patch.object(AUDIO["subprocess"], "run", return_value=type("PCM", (), {"stdout": data})()):
                    cue = AUDIO["write_cue"](Path(tmp), ident, test_row, b"mp3", {}, "ffmpeg", seek=seek)
                self.assertEqual(cue["swfSeekSamples"], seek)
                self.assertEqual(cue["pcmFrames"], n)
                self.assertEqual((Path(tmp) / cue["file"]).read_bytes(), expected.getvalue())

    def test_input_hash_and_private_destination_are_enforced(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)
            dummy = p / "fake.swf"
            dummy.write_bytes(b"FWS" + bytes(70))
            with self.assertRaisesRegex(ValueError, "canonical"):
                AUDIO["read_main"](dummy)
            self.assertFalse((p / "out").exists())
            with self.assertRaisesRegex(ValueError, "outside the checkout"):
                AUDIO["private_output"](TOOLS / "never-written")
            (p / "alias").symlink_to(p / "out")
            with self.assertRaisesRegex(ValueError, "outside the checkout"):
                AUDIO["private_output"](p / "alias")

    @unittest.skipUnless(CANONICAL, "set BVN_KO_TEST_EFFECT to canonical effect.swf")
    def test_actual_impact_and_floor_raster_lifespans(self):
        _, _, items = FX["FX"]["unpack_source"](Path(CANONICAL))
        impact, floor = FX["EFFECTS"][217], FX["EFFECTS"][261]
        frames, unique = FX["verify_effect"](items, 217, impact)
        self.assertEqual(unique, [1, 3, 5, 8, 11, 14, 16, 18, 20, 22])
        self.assertEqual(frames, [0, 0, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9])
        frames, unique = FX["verify_effect"](items, 261, floor)
        self.assertEqual(frames, [i for i in range(6) for _ in range(2)])
        self.assertEqual(unique, [1, 3, 5, 7, 9, 11])
        self.assertNotIn(13, unique)
        altered = [(kind, payload + bytes(1), start, end) if kind == 39 and
                   FX["FX"]["u16"](payload) == 217 else (kind, payload, start, end)
                   for kind, payload, start, end in items]
        with self.assertRaisesRegex(ValueError, "sprite identity"):
            FX["verify_effect"](altered, 217, impact)

    def test_raster_repeated_frames_are_checked_not_assumed(self):
        spec = {"class": "fake", "bounds": (-2.5, -3.0, 2, 3), "atlas_cols": 2, "key": "fixture"}
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            sub = root / "DefineSprite_999_fake"
            sub.mkdir()
            a = Image.new("RGBA", (2, 3), (10, 20, 30, 70))
            b = Image.new("RGBA", (2, 3), (30, 20, 10, 70))
            for i, cel in enumerate((a, a, b, b), 1):
                cel.save(sub / f"{i}.png")
            atlas = FX["write_atlas"](root, root, 999, spec, [0, 0, 1, 1], [1, 3])
            with Image.open(root / atlas["file"]) as img:
                self.assertEqual(img.crop((1, 1, 3, 4)).tobytes(), a.tobytes())
                self.assertEqual(img.crop((5, 1, 7, 4)).tobytes(), b.tobytes())
            b.save(sub / "2.png")
            with self.assertRaisesRegex(ValueError, "Repeated|repeated"):
                FX["write_atlas"](root, root, 999, spec, [0, 0, 1, 1], [1, 3])

    def test_victim_voice_registration_is_only_stock_f2_not_transform(self):
        def script(f2, f3, mapping="0,this.frame1,1,this.frame2,2,this.frame3"):
            return (
                "addFrameScript(" + mapping + ");\n"
                "internal function frame2() : * { this.$fighter_ctrler.defineDieSound(" + f2 + "); }\n"
                "internal function frame3() : * { this.$fighter_ctrler.defineDieSound(" + f3 + "); }"
            )
        verify = VOICE["verify_registration"]
        verify(script("snd_die", "snd_hurt2"), "snd_die")
        verify(script("snd_hurt1", "snd_hurt1"), "snd_hurt1")
        with self.assertRaisesRegex(ValueError, "registration differs"):
            verify(script("snd_hurt2", "snd_die"), "snd_die")
        with self.assertRaisesRegex(ValueError, "callback"):
            verify(script("snd_die", "snd_die", "0,this.frame1,2,this.frame3"), "snd_die")


if __name__ == "__main__":
    unittest.main()
