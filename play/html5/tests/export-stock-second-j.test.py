import os
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import unittest

HERE = Path(__file__).resolve()
REPO = HERE.parents[3]
TOOL = HERE.parents[1] / "tools" / "export-stock-second-j.py"
m = runpy.run_path(str(TOOL))
fixtures = runpy.run_path(str(HERE.with_name("export-stock-walk.test.py")))
png_rgba, crop_rgba = fixtures["png_rgba"], fixtures["crop_rgba"]
# Independent FFDec 26.6.0 DefineShape PNG RGBA; not hashes of the atlas under test.
ORACLE = {
    131: "77fa067489f704baaf595f1f833a5f450a7f7f12f4deaab841a7c1e4abff719e",
    133: "afb8ea4fc020cef74e3f2a0de88679c19cc83f0e9b9fdaf2254722ca573c0e84",
    135: "a469f58b4934e888b6110d8eef42a8a92a35846f17614894d5b290f30d40c261",
    137: "bd18259d75b44845b51a977fb3cf362c35643418f8113e058b0ed4c232fb05f8",
    139: "e0fd1aba1bfa46048f3e4664d41dc44871871eb5ab1e14a12b52e4425bb8eedd",
    141: "1df3315d69d1d361a7e27e5e2e0688d7c075f1cf90481911cc3f2ce99ceffba8",
}


class StockSecondJExportTest(unittest.TestCase):
    def test_wrong_source_is_rejected_without_output(self):
        with self.assertRaisesRegex(ValueError, "unrecognized canonical Ichigo source hash"):
            m["export"](bytes(35))
        with tempfile.TemporaryDirectory() as folder:
            originals = Path(folder)
            (originals / "ichigo.swf").write_bytes(bytes(35))
            output = originals / "output"
            proc = subprocess.run([sys.executable, TOOL, originals, output], capture_output=True)
            self.assertNotEqual(proc.returncode, 0)
            self.assertFalse(output.exists())

    def test_cli_refuses_original_art_inside_checkout(self):
        proc = subprocess.run([sys.executable, TOOL, Path("/nonexistent"), REPO / "dont-export-j2"], capture_output=True)
        self.assertIn(b"refusing to put original assets", proc.stderr)

    def test_original_frame_callbacks_gate_J2_entry_contact_motion_clear_and_return(self):
        loc = REPO / "decompiled/fighters/ichigo/scripts/ichigo_fla"
        clip = (loc / "一护全动作_1.as").read_text()
        for callback in (135, 146, 152, 160, 162):
            self.assertIn(f"{callback - 1},this.frame{callback}", clip)
        self.assertRegex(clip, r'function frame135\(\) : \*\s*\{\s*parent\.\$mc_ctrler\.setAttack\("砍2"\);')
        self.assertRegex(clip, r"function frame146\(\) : \*\s*\{\s*parent\.\$mc_ctrler\.movePercent\(0.5,0\);")
        frame152 = clip[clip.index("internal function frame152"):clip.index("internal function frame160")]
        self.assertIn('setAttack("砍3")', frame152)
        self.assertIn("stopMove();", frame152)
        self.assertRegex(clip, r"function frame160\(\) : \*\s*\{\s*parent\.\$mc_ctrler\.endAct\(\);")
        self.assertRegex(clip, r"function frame162\(\) : \*\s*\{\s*parent\.\$mc_ctrler\.idle\(\);")
        outer = (loc / "MainTimeline.as").read_text()
        form = outer[outer.index("internal function frame2"):outer.index("internal function frame3")]
        k2 = form[form.index('defineAction("k2"'):form.index('defineAction("k3"')]
        for field in ['"power":50', '"hitType":1', '"hitx":2', '"hity":0', '"hurtTime":400', '"hurtType":0']:
            self.assertIn(field, k2)

    @unittest.skipUnless(os.environ.get("BVN_CANONICAL_FIGHTERS_DIR"), "requires canonical offline Ichigo SWF")
    def test_all_18_source_selector_rows_and_six_independent_rgba_cels(self):
        f = Path(os.environ["BVN_CANONICAL_FIGHTERS_DIR"]) / "ichigo.swf"
        png, desc = m["export"](f.read_bytes())
        w, h, rgba = png_rgba(png)
        self.assertEqual((w, h), (132, 499))
        self.assertEqual((desc["asset"]["width"], desc["asset"]["height"]), (w, h))
        self.assertEqual(m["_j"]["sha"](png), desc["asset"]["sha256"])
        self.assertEqual(desc["source"]["contactFrames"], [148, 149])
        self.assertEqual(desc["source"]["secondJIdleCallbackFrame"], 162)
        cuts = desc["layout"]["attack"]
        self.assertEqual([c["frame"] for c in cuts], list(range(144, 162)))
        expected = [131] * 2 + [133] * 2 + [135] * 2 + [137] * 2 + [139] * 7 + [141] * 3
        for cut, proof, shape in zip(cuts, desc["source"]["frames"]["attack"], expected, strict=True):
            self.assertEqual((proof["shapeId"], proof["bitmapId"]), (shape, shape - 1))
            coords = tuple(cut[k] for k in ("sx", "sy", "sw", "sh"))
            self.assertEqual(coords, (1, 1 + ((shape - 131) // 2) * 83, 130, 82))
            x = {131: -47, 133: -62.5, 135: -64.75, 137: -64.75, 139: -64.75, 141: -55.75}[shape]
            y = -79.7 if shape == 141 else -80.2
            self.assertEqual((cut["x"], cut["y"], cut["width"], cut["height"]), (x, y, 130, 82))
            self.assertEqual(m["_j"]["sha"](crop_rgba(rgba, w, *coords)), ORACLE[shape])


if __name__ == "__main__":
    unittest.main(verbosity=2)
