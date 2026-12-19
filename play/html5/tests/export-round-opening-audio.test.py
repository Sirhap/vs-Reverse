#!/usr/bin/env python3
"""Asset-free tests for pinned ROUND/FIGHT source rules and cue export."""
import importlib.util
from pathlib import Path
import struct
import tempfile
import unittest
from unittest.mock import patch
import wave

TOOL = Path(__file__).resolve().parents[1] / "tools" / "export-round-opening-audio.py"
SPEC = importlib.util.spec_from_file_location("round_opening_audio", TOOL)
ROUND = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(ROUND)


def tag(kind, data=b""):
    return struct.pack("<H", kind << 6 | len(data)) + data


def sprite(ident, count, labels, cues, place_number=False):
    stream = struct.pack("<HH", ident, count)
    for f in range(1, count + 1):
        if f in labels:
            stream += tag(43, labels[f].encode() + b"\0")
        if f in cues:
            stream += tag(15, struct.pack("<HB", cues[f], 0))
        if place_number and f == 27:
            stream += tag(26, bytes.fromhex("220100a200") + b"nummc\0")
        stream += tag(1)
    return stream + tag(0)


class TestRoundOpeningAudio(unittest.TestCase):
    def test_fails_closed_on_forged_input_and_repo_destination(self):
        with tempfile.TemporaryDirectory() as name:
            root = Path(name)
            dummy = root / "fight.swf"
            dummy.write_bytes(b"CWS" + bytes(128))
            with self.assertRaisesRegex(ValueError, "authenticated fight UI SWF"):
                ROUND.export(dummy, root / "audio")
            self.assertFalse((root / "audio").exists())
        with self.assertRaisesRegex(ValueError, "outside the checkout"):
            ROUND.export(TOOL, TOOL.parent / "no-audio")

    def test_original_separate_parent_and_child_timelines_are_enforced(self):
        root = sprite(194, 317, ROUND.ROOT_LABELS, {**ROUND.ROOT_SOUNDS, 222: 190, 268: 193}, True)
        child = sprite(162, 82, ROUND.NUMBER_LABELS, ROUND.NUMBER_SOUNDS)
        ROUND.check_tracks([(39, root), (39, child)])
        bad = sprite(162, 82, ROUND.NUMBER_LABELS, {**ROUND.NUMBER_SOUNDS, 79: 159})
        with self.assertRaisesRegex(ValueError, "timeline differs"):
            ROUND.check_tracks([(39, root), (39, bad)])
        bad_root = root.replace(b"nummc\0", b"wrong\0", 1)
        with self.assertRaisesRegex(ValueError, "authored nummc"):
            ROUND.check_tracks([(39, bad_root), (39, child)])

    def test_source_start_sound_has_no_loop_pan_envelope_or_inpoint(self):
        good = sprite(162, 82, ROUND.NUMBER_LABELS, ROUND.NUMBER_SOUNDS)
        self.assertEqual(ROUND.inspect_clip(good)[1], ROUND.NUMBER_SOUNDS)
        bad = good.replace(tag(15, b"\x96\0\0"), tag(15, b"\x96\0\x04\x01\0"))
        with self.assertRaisesRegex(ValueError, "start-sound mode"):
            ROUND.inspect_clip(bad)

    def test_native_number_advances_are_from_reset_and_final_has_no_number(self):
        t = ROUND.timing()
        self.assertEqual([t[i]["nativeAdvancesFromReset"] for i in [150, 153, 156, 159]], [6, 6, 6, 5])
        self.assertEqual([t[i]["sourceFrame"] for i in [150, 153, 156, 159]], [16, 33, 50, 66])
        self.assertEqual(t[143]["path"], "normal")
        self.assertEqual(t[172]["path"], "final")
        self.assertEqual([t[165]["normalUiAdvancesFromLabel"], t[165]["finalUiAdvancesFromLabel"]], [48, 49])
        self.assertFalse(any(x.get("round") == 5 for x in t.values()))

    def test_mpeg_parser_verifies_exact_constant_native_audio_mode(self):
        _, n, frames, _ = ROUND.CUES[143]
        f = bytes.fromhex("ffe320c0") + bytes(100)
        mp3 = f * frames
        source = struct.pack("<HBIh", 143, 0x26, n, 1661) + mp3
        with patch.dict(ROUND.CUES, {143: ("round", n, frames, ROUND.sha(mp3))}):
            self.assertEqual(ROUND.mp3_bytes([(14, source)], 143), mp3)
        bad = bytes.fromhex("ffe324c0") + mp3[4:]
        with patch.dict(ROUND.CUES, {143: ("round", n, frames, ROUND.sha(bad))}):
            with self.assertRaisesRegex(ValueError, "MPEG frame header"):
                ROUND.mp3_bytes([(14, source[:9] + bad)], 143)

    def test_all_seven_waves_preserve_exact_seek_window_without_resampling(self):
        with tempfile.TemporaryDirectory() as name:
            for ident, (_, n, frames, _) in ROUND.CUES.items():
                raw = b"".join(i.to_bytes(2, "little", signed=True) for i in range(frames * 576))
                with patch.object(ROUND.subprocess, "run", return_value=type("PCM", (), {"stdout": raw})()):
                    desc = ROUND.write_cue(Path(name), ident, b"mpeg", "ffmpeg")
                with wave.open(str(Path(name) / desc["file"]), "rb") as wav:
                    self.assertEqual((wav.getframerate(), wav.getnchannels(), wav.getsampwidth(), wav.getnframes()),
                                     (11025, 1, 2, n))
                    self.assertEqual(wav.readframes(n), raw[1661 * 2:(1661 + n) * 2])
                self.assertEqual(desc["byteLength"], n * 2 + 44)


if __name__ == "__main__":
    unittest.main()
