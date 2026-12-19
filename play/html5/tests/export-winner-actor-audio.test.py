#!/usr/bin/env python3
"""SoundInfo, timeline, native channel, and boundary tests for victory audio."""
import io
import pathlib
import runpy
import struct
import tempfile
import unittest
from unittest.mock import patch
import wave

RESULT = runpy.run_path(str(pathlib.Path(__file__).resolve().parents[1] / "tools" / "export-winner-actor-audio.py"))
SPEC = RESULT["PROFILES"]


def swf_tag(kind, data=b""):
    return struct.pack("<H", kind << 6 | len(data)) + data


def actor_sprite(key, delta=5, tag_hex=None, label="胜利", extra=False):
    spec = SPEC[key]
    start, count = spec["entry"], spec["frame_count"]
    stream = bytearray(struct.pack("<HH", 642 if key == "ichigo" else 737, count))
    for frame in range(1, count + 1):
        if frame == start:
            stream += swf_tag(43, label.encode() + bytes(1))
        if frame == start + delta or (extra and frame == start + 8):
            stream += swf_tag(15, bytes.fromhex(tag_hex or spec["tag_hex"]))
        stream += swf_tag(1)
    return bytes(stream) + swf_tag(0)


class TestVictoryAudio(unittest.TestCase):
    def test_exact_actor_sound_frame_id_and_mode(self):
        for key, points in (("ichigo", (0, None)), ("naruto", (2, 111063))):
            self.assertEqual(RESULT["verify_track"](actor_sprite(key), SPEC[key]), points)
            for fake in (actor_sprite(key, delta=6), actor_sprite(key, tag_hex="17020200000000"),
                         actor_sprite(key, label="失败"), actor_sprite(key, extra=True)):
                with self.assertRaisesRegex(ValueError, "label or exact"):
                    RESULT["verify_track"](fake, SPEC[key])

    def test_outpoint_is_half_open_on_a_44100hz_grid_not_native_frames(self):
        count = RESULT["native_count"]
        self.assertEqual(count(58204, None), 58204)
        self.assertEqual(count(55872, 111063), 55532)
        self.assertEqual(count(55872, 111062), 55531)
        self.assertEqual(count(55872, 111064), 55532)
        for point in (0, 111745):
            with self.assertRaisesRegex(ValueError, "OutPoint outside"):
                count(55872, point)
        for info in (b"", bytes.fromhex("0400000000"), bytes.fromhex("020000000000"), bytes.fromhex("0100000000")):
            with self.assertRaisesRegex(ValueError, "flags or length"):
                RESULT["clip_points"](info)

    def test_wavs_preserve_untouched_native_interleaved_samples(self):
        with tempfile.TemporaryDirectory() as tmp:
            out = pathlib.Path(tmp)
            for key, (actor, flags, outpoint) in {"ichigo": (642, 0, None), "naruto": (737, 2, 111063)}.items():
                profile = SPEC[key]
                channels, begin = profile["channels"], profile["seek"]
                n = RESULT["native_count"](profile["count"], outpoint)
                pcm = b"".join(struct.pack("<h", ((sample * 701) % 65536) - 32768)
                               for sample in range(profile["decoded_count"] * channels))
                intended = pcm[begin * channels * 2:(begin + n) * channels * 2]
                expected = io.BytesIO()
                with wave.open(expected, "wb") as wav:
                    wav.setparams((channels, 2, 22050, 0, "NONE", "not compressed"))
                    wav.writeframes(intended)
                with patch.dict(profile, {"wav_sha": RESULT["SOURCE"]["sha"](expected.getvalue())}):
                    with patch.object(RESULT["subprocess"], "run", return_value=type("PCM", (), {"stdout": pcm})()):
                        cue = RESULT["write_cue"](out, key, ("source", actor, flags, outpoint, b"mp3"), "ffmpeg")
                self.assertEqual(44 + n * channels * 2, cue["byteLength"])
                self.assertEqual(cue["trigger"]["outPoint44100"], outpoint)
                self.assertEqual((out / cue["file"]).read_bytes(), expected.getvalue())

    def test_write_rejects_incomplete_or_changed_pcm(self):
        profile = SPEC["ichigo"]
        with tempfile.TemporaryDirectory() as tmp:
            for raw, text in ((bytes(8), "native frame count"),
                              (bytes(profile["decoded_count"] * 2), "PCM pin differs")):
                with patch.object(RESULT["subprocess"], "run", return_value=type("PCM", (), {"stdout": raw})()):
                    with self.assertRaisesRegex(ValueError, text):
                        RESULT["write_cue"](pathlib.Path(tmp), "ichigo", ("source", 642, 0, None, b"mp3"), "ffmpeg")

    def test_unauthenticated_input_and_repository_output_rejected(self):
        with self.assertRaisesRegex(ValueError, "unrecognized canonical"):
            RESULT["verify_source"]("naruto", b"CWS")
        with self.assertRaisesRegex(ValueError, "outside the checkout"):
            RESULT["export"](pathlib.Path("."), pathlib.Path(__file__).resolve().parent / "never-written")


if __name__ == "__main__":
    unittest.main()
