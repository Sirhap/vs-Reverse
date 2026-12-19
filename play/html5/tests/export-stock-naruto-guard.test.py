import os
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import unittest

HERE = Path(__file__).resolve()
REPO = HERE.parents[3]
TOOL = HERE.parents[1] / "tools" / "export-stock-naruto-guard.py"
m = runpy.run_path(str(TOOL))
fixtures = runpy.run_path(str(HERE.with_name("export-stock-walk.test.py")))
png_rgba, crop_rgba = fixtures["png_rgba"], fixtures["crop_rgba"]
# Independent FFDec 26.6.0 DefineShape PNG RGBA.
ORACLE = {
    594: "807ef999550aca0ed6b1e6942da703515e199c9684a092c2c164989523dec575",
    596: "3dc297006fa62cb93b89b21e7fe8fc05488097a45dd7529964814f9c8964ae4a",
}


class StockNarutoGuardExportTest(unittest.TestCase):
    def test_unknown_hash_leaves_no_output(self):
        with self.assertRaisesRegex(ValueError, "unrecognized canonical Naruto source hash"):
            m["export"](bytes(18))
        with tempfile.TemporaryDirectory() as folder:
            originals = Path(folder)
            (originals / "naruto.swf").write_bytes(bytes(18))
            output = originals / "output"
            proc = subprocess.run([sys.executable, TOOL, originals, output], capture_output=True)
            self.assertNotEqual(proc.returncode, 0)
            self.assertFalse(output.exists())

    def test_cli_forbids_raw_images_in_checkout(self):
        dest = REPO / "dont-export-guard"
        proc = subprocess.run([sys.executable, TOOL, Path("/nonexistent"), dest], capture_output=True)
        self.assertIn(b"refusing to put original assets", proc.stderr)
        self.assertFalse(dest.exists())

    def test_source_caps_guard_and_freezes_recovery_without_new_clip_on_successful_guard_hit(self):
        source = (REPO / "decompiled/main/scripts/net/play5d/game/bvn/fighter/ctrler/FighterMcCtrler.as").read_text()
        start = source[source.index("private function setDefenseAction"):source.index("private function doDefense()")]
        self.assertIn('_mc.goFrame("防御",true,3);', start)
        self.assertIn("_defenseFrameDelay = 1;", start)
        self.assertIn("_isDefense = _justDefenseFrame > 0 ? true : false;", start)
        step = source[source.index("private function renderDefenseAnimate"):source.index("private function setDefenseAction")]
        self.assertIn("if(_defenseFrameDelay-- > 0)", step)
        self.assertRegex(step, r'goFrame\("防御恢复",false,0,\{\s*"call":idle,\s*"delay":1\s*\}\);')
        normal = source[source.index("private function doDefenseHit"):source.index("private function doBreakDefense")]
        self.assertIn("_action.isDefenseHiting = true;", normal)
        self.assertNotIn("goFrame", normal)
        broken = source[source.index("private function doBreakDefense"):source.index("private function renderDefensHiting")]
        self.assertIn('goFrame("被打",true,7)', broken)

    @unittest.skipUnless(os.environ.get("BVN_CANONICAL_FIGHTERS_DIR"), "requires canonical offline Naruto SWF")
    def test_only_five_displayed_selector_rows_are_exported_with_exact_original_pixels(self):
        swf = Path(os.environ["BVN_CANONICAL_FIGHTERS_DIR"]) / "naruto.swf"
        png, desc = m["export"](swf.read_bytes())
        w, h, rgba = png_rgba(png)
        self.assertEqual((w, h), (38, 107))
        self.assertEqual(desc["asset"]["sha256"], m["_j"]["sha"](png))
        poses = desc["layout"]["guard"]
        self.assertEqual([cell["frame"] for cell in poses], [1015, 1016, 1017, 1018, 1021])
        self.assertEqual(tuple(desc["source"][k] for k in ("entryFrame", "holdFrame", "recoveryFrame", "advanceCount")),
                         (1015, 1018, 1021, 3))
        for pose, proof, shape in zip(poses, desc["source"]["frames"]["guard"], [594, 594, 596, 596, 594], strict=True):
            self.assertEqual((proof["shapeId"], proof["bitmapId"]), (shape, shape - 1))
            coords = tuple(pose[k] for k in ("sx", "sy", "sw", "sh"))
            self.assertEqual(coords, (1, 1 if shape == 594 else 54, 36, 52))
            self.assertEqual((pose["x"], pose["y"], pose["width"], pose["height"]),
                             (-19.7, -49.56800384521485, 36, 52.0364990234375))
            self.assertEqual(m["_j"]["sha"](crop_rgba(rgba, w, *coords)), ORACLE[shape])


if __name__ == "__main__":
    unittest.main(verbosity=2)
