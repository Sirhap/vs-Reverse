from hashlib import sha256
import os
from pathlib import Path
import runpy
import subprocess
import sys
import unittest

HERE = Path(__file__).resolve()
REPO = HERE.parents[3]
TOOL = HERE.parents[1] / "tools" / "export-stock-winner-actors.py"
m = runpy.run_path(str(TOOL))
fixtures = runpy.run_path(str(HERE.with_name("export-stock-walk.test.py")))
png_rgba, crop_rgba = fixtures["png_rgba"], fixtures["crop_rgba"]
# Independent FFDec 26.6.0 compact shape raster, concatenated in selector order.
ORACLE = {
    "ichigo": "9614956fc1c756caed469926d7c87704b33bc762e96eee769dea0b11ccdde528",
    "naruto": "e1c42ddfe43e96073debfd19f1493e51e02513cf49291391a3be2637dc2acc91",
}


class StockWinnerActorExportTest(unittest.TestCase):
    def test_refuses_unsigned_reference_and_in_checkout_output(self):
        for f in ("ichigo", "naruto"):
            with self.assertRaisesRegex(ValueError, "unrecognized canonical"):
                m["verified"](f, bytes(40))
        cmd = [sys.executable, TOOL, Path("/nonexistent"), Path("/nonexistent"), REPO / "dont-export-winner"]
        self.assertIn(b"refusing to put original assets in the repository", subprocess.run(cmd, capture_output=True).stderr)

    def test_original_stop_callbacks_keep_children_playing_at_actor_animate_cadence(self):
        for f, role, frame in (("ichigo", "一护全动作_1", 963), ("naruto", "鸣人全动作_1", 1220)):
            p = REPO / "decompiled/fighters" / f / "scripts" / (f + "_fla") / (role + ".as")
            source = p.read_text()
            self.assertIn(f"{frame - 1},this.frame{frame}", source)
            self.assertRegex(source, rf"function frame{frame}\(\) : \*\s*\{{\s*parent\.\$mc_ctrler\.stop\(\);")
        bvn = REPO / "decompiled/main/scripts/net/play5d/game/bvn"
        ctr = (bvn / "fighter/ctrler/FighterMcCtrler.as").read_text()
        self.assertRegex(ctr, r'function doWin\(\) : void\s*\{\s*_fighter.actionState = 61;\s*_mc.goFrame\("胜利"\);')
        self.assertRegex(ctr, r'function stop\(\) : void\s*\{\s*_mc.stopRenderMainAnimate\(\);')
        mc = (bvn / "fighter/FighterMC.as").read_text()
        render = mc[mc.index("public function renderAnimate"):mc.index("private function renderChildren")]
        self.assertRegex(render, r"_mc\.nextFrame\(\);\s*\}\s*renderChildren\(\);")
        children = mc[mc.index("private function renderChildren"):mc.index("public function goFrame")]
        self.assertRegex(children, r"_loc1_\.gotoAndStop\(1\);")
        self.assertRegex(children, r"_loc1_\.nextFrame\(\);")
        self.assertIn("FPS_ANIMATE:int = 30;", (bvn / "GameConfig.as").read_text())

    @unittest.skipUnless(os.environ.get("BVN_CANONICAL_FIGHTERS_DIR"), "requires canonical Ichigo and Naruto SWFs")
    def test_source_fight_actor_selection_genuine_nested_loop_and_voice_slots(self):
        r = Path(os.environ["BVN_CANONICAL_FIGHTERS_DIR"])
        for f, row in (("ichigo", (941, 963, 24, 535, None)), ("naruto", (1198, 1220, 4, 679, 111063))):
            start, stop, phases, voice, out_point = row
            seq, bounds = m["verified"](f, (r / f"{f}.swf").read_bytes())
            self.assertEqual([(root, child) for root, child, _ in seq],
                             [(frame, 0) for frame in range(start, stop)] + [(stop, child) for child in range(1, phases + 1)])
            self.assertEqual(len(set(sid for _, _, sid in seq)), 23 if f == "ichigo" else 11)
            self.assertEqual(set(bounds), {sid for _, _, sid in seq})
            self.assertEqual(m["CONFIG"][f]["voiceId"], voice)
            self.assertEqual(m["CONFIG"][f]["outPoint"], out_point)
            self.assertEqual([seq[-phases + i][-1] for i in range(phases)],
                             [sid for sid in m["CONFIG"][f]["tail"] for _ in (0, 1)])

    @unittest.skipUnless(os.environ.get("BVN_CANONICAL_FIGHTERS_DIR") and os.environ.get("BVN_FFDEC_JAR"),
                         "requires canonical stock SWFs and verified FFDec renderer")
    def test_every_victory_selector_rgba_and_registration_include_real_vector_mask_and_animating_tail(self):
        r = Path(os.environ["BVN_CANONICAL_FIGHTERS_DIR"])
        ffdec = Path(os.environ["BVN_FFDEC_JAR"])
        for f in ORACLE:
            with self.subTest(fighter=f):
                png, d = m["export"](f, (r / f"{f}.swf").read_bytes(), ffdec)
                w, h, rgba = png_rgba(png)
                self.assertEqual((w, h), (122, 2316) if f == "ichigo" else (42, 628))
                self.assertEqual((w, h), (d["asset"]["width"], d["asset"]["height"]))
                self.assertEqual(m["sha"](png), d["asset"]["sha256"])
                self.assertEqual(d["source"]["holdInitialChild"], 2)
                self.assertEqual(d["source"]["voiceFrame"], 946 if f == "ichigo" else 1203)
                exact = sha256()
                for cell in d["layout"]["victory"]:
                    cropped = crop_rgba(rgba, w, *(cell[k] for k in ("sx", "sy", "sw", "sh")))
                    exact.update(cropped)
                    self.assertNotIn("blank", cell)
                    if f == "naruto":
                        expect = (-20.8, -54.62154846191406, 40, 56.039306640625)
                    elif 955 <= cell["frame"] <= 962:
                        slot = (cell["frame"] - 955) // 2
                        expect = ((-25, -30, -27, -69)[slot], -97.2, (74, 79, 76, 118)[slot], 98)
                        if cell["frame"] == 961:
                            self.assertEqual(m["sha"](cropped),
                                             "0aea560e894f5acf1ce7e8b3ea3fa004f53525d8a589aabd92ea5ec9f02aedc3")
                    else:
                        expect = (-70, -98.2, 120, 100)
                    self.assertEqual(tuple(cell[k] for k in ("x", "y", "width", "height")), expect)
                self.assertEqual(exact.hexdigest(), ORACLE[f])


if __name__ == "__main__":
    unittest.main(verbosity=2)
