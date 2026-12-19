import os
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import unittest

HERE = Path(__file__).resolve()
REPO = HERE.parents[3]
TOOL = HERE.parents[1] / "tools" / "export-stock-ko-actors.py"
m = runpy.run_path(str(TOOL))
fixtures = runpy.run_path(str(HERE.with_name("export-stock-walk.test.py")))
png_rgba, crop_rgba = fixtures["png_rgba"], fixtures["crop_rgba"]
# Independent FFDec 26.6.0 DefineShape RGBA.
ORACLE = {
    474: "48473f165da08d19a2550a93596470b9ebf81b7ab883f1b2be902a96f9e5a9ce",
    476: "254cbecbb57db5368b02c7e0cdd5f3dd800372afb93ce7188ac20e7fe77e529e",
    607: "7a0266b6a55e08bef3605f6cbd3c7526f8056a6321d00538f1245330a4071400",
    609: "6b10f859c640e28c1fdfdd86716faf4a2a898554d831da2e1ffcdd44d11265a3",
}


class StockKoActorExportTest(unittest.TestCase):
    def test_wrong_fixture_cannot_leave_partial_assets(self):
        for f in ("ichigo", "naruto"):
            with self.assertRaisesRegex(ValueError, "unrecognized canonical"):
                m["export"](f, bytes(25))
        with tempfile.TemporaryDirectory() as folder:
            base = Path(folder)
            (base / "ichigo.swf").write_bytes(bytes(25))
            out = base / "out"
            proc = subprocess.run([sys.executable, TOOL, base, out], capture_output=True)
            self.assertNotEqual(proc.returncode, 0)
            self.assertFalse(out.exists())

    def test_source_grounds_bounce_holds_down_and_never_enters_defeat_pose_after_death(self):
        actors = REPO / "decompiled/main/scripts/net/play5d/game/bvn/fighter"
        ctrl = (actors / "ctrler/FighterMcCtrler.as").read_text()
        normal = ctrl[ctrl.index("private function renderHurtAnimate"):ctrl.index("private function hurtResume")]
        self.assertIn("if(_hurtHoldFrame-- <= 0)", normal)
        self.assertIn("if(!_fighter.isAlive)", normal)
        self.assertIn("_mc.playHurtDown();", normal)
        mc = (actors / "FighterMC.as").read_text()
        self.assertRegex(mc, r'goFrame\("击飞_弹",false,0,\{\s*"call":playHurtDown2,\s*"delay":2\s*\}\);')
        self.assertIn("if(_goFrameDelay.delay-- <= 0)", mc)
        self.assertIn('goFrame("击飞_倒",false);', mc)
        self.assertRegex(mc, r"case 3:\s*if\(!_fighter.isAlive\)\s*\{\s*_hurtFlyState = 0;\s*_fighter.actionState = 30;\s*return;")
        self.assertIn('goFrame("击飞_起",true);', mc)

    def test_no_in_repo_original_art_destination(self):
        proc = subprocess.run([sys.executable, TOOL, Path("/nonexistent"), REPO / "never-export-stock-ko"],
                              capture_output=True)
        self.assertIn(b"refusing to put original assets in the repository", proc.stderr)

    @unittest.skipUnless(os.environ.get("BVN_CANONICAL_FIGHTERS_DIR"), "requires canonical offline fighter SWFs")
    def test_exact_ko_static_rows_with_original_dimensions_and_ffdec_pixels(self):
        originals = Path(os.environ["BVN_CANONICAL_FIGHTERS_DIR"])
        expectations = {
            "ichigo": ([805, 814], [474, 476], [(-44.75, -60.2), (-45.25, -69.2)], 71, [777, 784]),
            "naruto": ([1061, 1070], [607, 609], [(-55.15, -79.939306640625), (-51.65, -69.93228759765626)],
                       71.04983520507812, [1033, 1040]),
        }
        for fighter, (frames, shapes, anchor, height, prior) in expectations.items():
            with self.subTest(fighter=fighter):
                png, output = m["export"](fighter, (originals / f"{fighter}.swf").read_bytes())
                w, h, rgba = png_rgba(png)
                self.assertEqual((w, h), (101, 145))
                self.assertEqual(output["asset"]["sha256"], m["sha"](png))
                self.assertEqual(set(output["layout"]), {"ko"})
                source = output["source"]
                self.assertEqual(source["hurtReuse"], prior)
                self.assertTrue(source["bodyless"])
                self.assertEqual(source["retainedTerminalFrame"], frames[1])
                rows = output["layout"]["ko"]
                self.assertEqual([cell["frame"] for cell in rows], frames)
                for i, (row, proof, shape, xy) in enumerate(zip(rows, source["frames"]["ko"], shapes, anchor, strict=True)):
                    self.assertEqual((proof["shapeId"], proof["bitmapId"]), (shape, shape - 1))
                    self.assertEqual(proof["label"], ("击飞_弹", "击飞_倒")[i])
                    coords = tuple(row[k] for k in ("sx", "sy", "sw", "sh"))
                    self.assertEqual(coords, (1, 1 + i * 72, 99, 71))
                    self.assertEqual((row["x"], row["y"], row["width"], row["height"]), (*xy, 99, height))
                    self.assertEqual(m["sha"](crop_rgba(rgba, w, *coords)), ORACLE[shape])


if __name__ == "__main__":
    unittest.main(verbosity=2)
