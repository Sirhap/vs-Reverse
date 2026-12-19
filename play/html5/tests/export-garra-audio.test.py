import hashlib
import json
import os
from pathlib import Path
import runpy
import tempfile
import unittest
import wave

TOOLS = Path(__file__).resolve().parents[1] / "tools"
EXPORT = runpy.run_path(str(TOOLS / "export-garra-audio.py"))
EXPECTED = {
    "garra-root-43.wav": (27,22050,11520,"ae65aa4d608f9a8c50474d70fd0895a6d69f636e0d7eb490cb02585c29858b84"),
    "garra-root-47.wav": (53,11025,4130,"7ed74f9a230c074178da260aa2240fa34bf37cf16850c65c2770106d4f16fd2a"),
    "garra-portal.wav": (10,22050,8992,"254a03ae1be2b6c1c87348e16a8a4de71b54316926bd24e8d6e16f9a6f745949"),
    "garra-bisha.wav": (8,11025,13248,"3fd08b8a398f8410854e3c17ed530a8afda10b30e484e2ad4e5eaeb18e502740"),
}


class GaaraAssistAudioTest(unittest.TestCase):
    def test_source_rejects_noncanonical_file_without_creating_destination(self):
        with tempfile.TemporaryDirectory() as name:
            folder=Path(name)
            source=folder/"not-the-original.swf"
            source.write_bytes(b"FWS13")
            out=folder/"pack"
            with self.assertRaisesRegex(ValueError,"exact original main source"):
                EXPORT["export"](source,out)
            self.assertFalse(out.exists())

    @unittest.skipUnless(os.environ.get("BVN_ORIGINAL_MAIN"), "provide original private source via BVN_ORIGINAL_MAIN")
    def test_actual_native_tracks_and_future_deterministic_export(self):
        src=Path(os.environ["BVN_ORIGINAL_MAIN"])
        with tempfile.TemporaryDirectory() as name:
            folder=Path(name)
            one,two=folder/"extract1",folder/"extract2"
            EXPORT["export"](src,one)
            EXPORT["export"](src,two)
            self.assertEqual(sorted(p.name for p in one.iterdir()),sorted([*EXPECTED,"manifest.json"]))
            for p in one.iterdir():
                self.assertEqual(p.read_bytes(),(two/p.name).read_bytes())
            manifest=json.loads((one/"manifest.json").read_text())
            self.assertEqual((manifest["id"],manifest["rootFrames"],manifest["nativeRootStartFrames"],manifest["silentRootFrames"]),
                             ("garra",85,[43,47],[38,44]))
            self.assertEqual(hashlib.sha256((one/"manifest.json").read_bytes()).hexdigest(),
                             "005139b3bf3b03fd79c7bc689895d6dfebaadbbff52a2af4bc938ba1a4783712")
            for cue in manifest["cues"]:
                p=one/cue["file"]
                id_,rate,frames,digest=EXPECTED[p.name]
                self.assertEqual(cue["soundId"],id_)
                with wave.open(str(p)) as source:
                    self.assertEqual((source.getnchannels(),source.getframerate(),source.getnframes()),(1,rate,frames))
                    self.assertEqual(hashlib.sha256(source.readframes(frames)).hexdigest(),cue["pcmSha256"])
                self.assertEqual(hashlib.sha256(p.read_bytes()).hexdigest(),digest)
            metadata={cue["soundId"]:[t["rootFrame"] for t in cue["triggers"]] for cue in manifest["cues"]}
            self.assertEqual(metadata,{27:[43],53:[47],10:[2,84],8:[16]})


if __name__=="__main__":
    unittest.main()
