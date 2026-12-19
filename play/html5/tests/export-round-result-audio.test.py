#!/usr/bin/env python3
"""Source constraints for the private TIME OVER/DRAW cue pack."""
import importlib.util
from pathlib import Path
import struct
import tempfile
import unittest
from unittest.mock import patch
import wave

TOOL = Path(__file__).resolve().parents[1] / "tools" / "export-round-result-audio.py"
SPEC = importlib.util.spec_from_file_location("round_result_audio", TOOL)
RESULT = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(RESULT)


def tag(kind, data=b""):
    return struct.pack("<H", kind << 6 | len(data)) + data


def sprite(labels=None, cues=None, flags=0, frames=317):
    labels = RESULT.LABELS if labels is None else labels
    cues = RESULT.SOUNDS if cues is None else cues
    stream = bytearray(struct.pack("<HH", 194, frames))
    for frame in range(1, frames + 1):
        if frame in labels:
            stream += tag(43, labels[frame].encode() + bytes(1))
        if frame in cues:
            stream += tag(15, struct.pack("<HB", cues[frame], flags))
        stream += tag(1)
    return 39, bytes(stream) + tag(0)


class TestRoundResultAudio(unittest.TestCase):
    def test_only_two_native_cues_including_silent_winner(self):
        RESULT.check_tracks([sprite()])
        for cues in ({222: 190, 269: 193}, {204: 190, **RESULT.SOUNDS}, {222: 193, 268: 190}):
            with self.assertRaisesRegex(ValueError, "label or sound differs"):
                RESULT.check_tracks([sprite(cues=cues)])
        with self.assertRaisesRegex(ValueError, "root length differs"):
            RESULT.check_tracks([sprite(frames=316)])

    def test_missing_result_label_or_extra_sound_flags_fail_closed(self):
        with self.assertRaisesRegex(ValueError, "label or sound differs"):
            RESULT.check_tracks([sprite(labels={**RESULT.LABELS, 267: "wrong"})])
        for flags in (1, 2, 4, 8, 16, 32):
            with self.assertRaisesRegex(ValueError, "start-sound mode"):
                RESULT.check_tracks([sprite(flags=flags)])

    def test_exact_advances_from_their_own_ui_entry_not_round_end_tick(self):
        for ident, start, end, path in ((190, 220, 263, "time-over"), (193, 267, 309, "draw")):
            trigger = RESULT.cue_triggers()[ident]
            source = trigger["sourceFrame"]
            self.assertEqual(trigger["track"], "root")
            self.assertEqual(trigger["path"], path)
            self.assertEqual(RESULT.SOUNDS[source], ident)
            self.assertEqual(start + trigger["uiAdvancesFromLabel"], source)
            self.assertGreater(end, source)

    def test_frame_window_preserves_declared_sample_rate_seek_and_length(self):
        raw = b"".join(struct.pack("<h", sample) for sample in range(27 * 576))
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp)
            for ident in RESULT.CUES:
                with patch.object(RESULT.SOURCE.subprocess, "run", return_value=type("PCM", (), {"stdout": raw})()):
                    cue = RESULT.SOURCE.write_cue(out, ident, b"mpeg", "ffmpeg", cues=RESULT.CUES,
                                                  triggers=RESULT.cue_triggers())
                with wave.open(str(out / cue["file"]), "rb") as wav:
                    self.assertEqual((wav.getframerate(), wav.getnchannels(), wav.getsampwidth(), wav.getnframes()),
                                     (11025, 1, 2, 12960))
                    self.assertEqual(wav.readframes(12960), raw[1661 * 2:(1661 + 12960) * 2])
                self.assertEqual(cue["byteLength"], 25964)

    def test_forged_input_in_tree_output_and_symlink_output_are_rejected(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            dummy = root / "fight.swf"
            dummy.write_bytes(b"CWS" + bytes(32))
            out = root / "out"
            with self.assertRaisesRegex(ValueError, "authenticated fight UI SWF"):
                RESULT.export(dummy, out)
            self.assertFalse(out.exists())
            with self.assertRaisesRegex(ValueError, "outside the checkout"):
                RESULT.export(dummy, TOOL.parent / "not-written")
            out.symlink_to(root / "not-written")
            with self.assertRaisesRegex(ValueError, "outside the checkout"):
                RESULT.export(dummy, out)


if __name__ == "__main__":
    unittest.main()
