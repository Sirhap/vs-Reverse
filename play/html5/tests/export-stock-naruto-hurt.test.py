import os
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import unittest

HERE = Path(__file__).resolve()
REPO = HERE.parents[3]
TOOL = HERE.parents[1] / "tools" / "export-stock-naruto-hurt.py"
m = runpy.run_path(str(TOOL))
fixtures = runpy.run_path(str(HERE.with_name("export-stock-walk.test.py")))
png_rgba, crop_rgba = fixtures["png_rgba"], fixtures["crop_rgba"]
# Standalone FFDec 26.6.0 DefineShape RGBA exports, not the atlas being tested.
ORACLE = {
    598: "d1d6b9856f1bfdb4c5ae51eaeda69f3b317d561f938248f01c687f60ef769497",
    600: "a2e42cc5e1e976817608208b4b645ed9e0c3dd4f6d1b4999a13b56c05217f120",
    602: "8892346c3780c789dca7a497d67590c4b89833cd4585cfc386f18adc08a5e1ca",
}


class NarutoHurtExportTests(unittest.TestCase):
    def test_wrong_hash_never_creates_an_output(self):
        with self.assertRaisesRegex(ValueError, "unrecognized canonical Naruto source hash"):
            m["export"](bytes(26))
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            (folder / "naruto.swf").write_bytes(bytes(26))
            output = folder / "output"
            result = subprocess.run([sys.executable, TOOL, folder, output], capture_output=True)
            self.assertNotEqual(result.returncode, 0)
            self.assertFalse(output.exists())

    def test_original_art_destination_cannot_be_in_git_checkout(self):
        proc = subprocess.run([sys.executable, TOOL, Path("/nonexistent"), REPO / "dont-export-hurt"],
                              capture_output=True)
        self.assertIn(b"refusing to put original assets", proc.stderr)

    def test_ordinary_stock_ichigo_k1_uses_normal_hurt_path_not_just_hit_type(self):
        authored = (REPO / "decompiled/fighters/ichigo/scripts/ichigo_fla/MainTimeline.as").read_text()
        form = authored[authored.index("internal function frame2"):authored.index("internal function frame3")]
        k1 = form[form.index('defineAction("k1"'):form.index('defineAction("k2"')]
        for kv in ['"power":40', '"hitType":1', '"hity":0', '"hitx":3', '"hurtTime":300', '"hurtType":0']:
            self.assertIn(kv, k1)
        bvn = REPO / "decompiled/main/scripts/net/play5d/game/bvn"
        ctrl = (bvn / "fighter/ctrler/FighterMcCtrler.as").read_text()
        self.assertIn('Math.round(param1.hurtTime / 1000 * 30) + GameConfig.HURT_FRAME_OFFSET', ctrl)
        self.assertIn('HURT_FRAME_OFFSET:int = 3', (bvn / "GameConfig.as").read_text())
        normal = ctrl[ctrl.index("if(param1.hurtType == 0)", ctrl.index("private function doHurt")):
                      ctrl.index("if(param1.hurtType == 1)", ctrl.index("private function doHurt"))]
        self.assertIn('goFrame("被打",true,7)', normal)
        self.assertIn('goFrame("被打",false)', normal)  # Only hitType11; not k1.
        self.assertIn('_fighter.actionState = 21;', normal)
        self.assertIn('if(_hurtHoldFrame-- <= 0)', ctrl)
        hold = round(300 / 1000 * 30) + 3
        self.assertEqual(hold + 1, 13)
        mc = (bvn / "fighter/FighterMC.as").read_text()
        self.assertRegex(mc, r"if\(--_renderMainAnimateFrame <= 0\)[\s\S]*?_renderMainAnimate = false;[\s\S]*?_mc.nextFrame\(\);")

    @unittest.skipUnless(os.environ.get("BVN_CANONICAL_FIGHTERS_DIR"), "requires canonical offline Naruto SWF")
    def test_original_F1033_through_F1040_and_all_rgba_are_exact(self):
        source = Path(os.environ["BVN_CANONICAL_FIGHTERS_DIR"]) / "naruto.swf"
        png, descriptor = m["export"](source.read_bytes())
        w, h, rgba = png_rgba(png)
        self.assertEqual((w, h), (52, 160))
        self.assertEqual(m["_j"]["sha"](png), descriptor["asset"]["sha256"])
        info = descriptor["source"]
        self.assertEqual((info["normalHurtLabel"], info["entryFrame"], info["holdFrame"], info["advanceCount"]),
                         ("被打", 1033, 1040, 7))
        rows = descriptor["layout"]["hurt"]
        self.assertEqual([(c["frame"], c["child"]) for c in rows], [(f, 0) for f in range(1033, 1041)])
        expected_shapes = [598, 598, 600, 600, 602, 602, 602, 602]
        for row, proof, shape in zip(rows, info["frames"]["hurt"], expected_shapes, strict=True):
            self.assertEqual((proof["shapeId"], proof["bitmapId"]), (shape, shape - 1))
            coords = tuple(row[key] for key in ("sx", "sy", "sw", "sh"))
            self.assertEqual(coords, (1, 1 + ((shape - 598) // 2) * 53, 50, 52))
            self.assertEqual((row["x"], row["y"], row["width"], row["height"]),
                             (-26.3, -49.56800384521485, 50, 52.0364990234375))
            decoded = crop_rgba(rgba, w, *coords)
            self.assertEqual(m["_j"]["sha"](decoded), ORACLE[shape])


if __name__ == "__main__":
    unittest.main(verbosity=2)
