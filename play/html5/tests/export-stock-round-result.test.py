from hashlib import sha256
import os
from pathlib import Path
import runpy
import subprocess
import sys
import unittest

HERE = Path(__file__).resolve()
REPO = HERE.parents[3]
TOOL = HERE.parents[1] / "tools" / "export-stock-round-result.py"
m = runpy.run_path(str(TOOL))
# Ordered alpha-cropped RGBA sequence digests from separate unchanged-source FFDec exports.
ORACLE = {
    "timeOver": "8836641e5454b5672da60acbce71e2a11334a03e701b5cca4cdefb7a0ad8ec83",
    "draw": "f2403b2e82b096547d483ec02af08d4e35da63d2031a78c3351a1c9251d882a9",
    "winner": "7e60df9c5a81d5bb8ac6a51124d0c5f937348617b0ef6db44c4af3969eebc7a3",
}


def crop_rgba(atlas, row):
    return atlas.crop((row["sx"], row["sy"], row["sx"] + row["sw"], row["sy"] + row["sh"])).tobytes()


class RoundResultExportTest(unittest.TestCase):
    def test_refuses_wrong_source_and_raw_asset_output_inside_checkout(self):
        with self.assertRaisesRegex(ValueError, "unrecognized canonical FightUI source hash"):
            m["verified"](bytes(18))
        dest = REPO / "dont-export-round-result"
        command = [sys.executable, TOOL, Path("/nonexistent"), Path("/nonexistent"), dest]
        proc = subprocess.run(command, capture_output=True)
        self.assertIn(b"refusing to put original assets", proc.stderr)
        self.assertFalse(dest.exists())

    def test_source_winner_stop_seats_and_native_stage_fps(self):
        clip = (REPO / "decompiled/ui/fight/scripts/fight_fla/元件25_46.as").read_text()
        parent = (REPO / "decompiled/ui/fight/scripts/fight_fla/game_start_mc_44.as").read_text()
        self.assertIn('symbol="symbol187"', clip)
        self.assertIn("28,this.frame29,55,this.frame56", clip)
        self.assertRegex(clip, r"function frame29\(\) : \*\s*\{\s*if\(!this.isPerfect\)\s*\{\s*stop\(\);")
        self.assertRegex(clip, r"function frame56\(\) : \*\s*\{\s*stop\(\);")
        self.assertIn("this.$winnerY = 90;", parent)
        bvn = REPO / "decompiled/main/scripts/net/play5d/game/bvn"
        ui = (bvn / "ui/fight/FightUI.as").read_text()
        winner = ui[ui.index("private function showWinner"):ui.index("private function renderPlayerPosUI")]
        for source in ("ui.startKOmc.y = 30;", "$winnerX = 30;", "$winnerX = 546;", "winner.hp >= winner.hpMax"):
            self.assertIn(source, winner)
        self.assertEqual(m["WINNER_SEATS"], {"p1": {"x": 30, "y": 120}, "p2": {"x": 546, "y": 120}})
        self.assertIn("setFPS(GameConfig.FPS_GAME);", (bvn / "MainGame.as").read_text())
        self.assertIn("FPS_GAME:int = 60;", (bvn / "GameConfig.as").read_text())

    @unittest.skipUnless(os.environ.get("BVN_FIGHT_UI_SWF"), "requires canonical FightUI SWF")
    def test_canonical_root_ranges_blanks_and_perfect_visual_onset(self):
        swf = Path(os.environ["BVN_FIGHT_UI_SWF"]).read_bytes()
        m["verified"](swf)
        self.assertEqual([len(frames) for frames in m["SEQUENCES"].values()], [44, 43, 56])
        self.assertEqual(m["EMPTY"], {"timeOver": {263}, "draw": {267, 309}, "winner": set()})

    @unittest.skipUnless(os.environ.get("BVN_FIGHT_UI_SWF") and os.environ.get("BVN_FFDEC_JAR"),
                         "requires canonical FightUI and pinned FFDec offline")
    def test_all_143_source_result_cels_and_exact_separable_raster_world_registration(self):
        swf = Path(os.environ["BVN_FIGHT_UI_SWF"]).read_bytes()
        atlas, layout, count = m["export"](swf, Path(os.environ["BVN_FFDEC_JAR"]))
        self.assertGreater(count, 27)
        self.assertEqual(sum(len(rows) for rows in layout.values()), 143)
        for phase, expected in ORACLE.items():
            with self.subTest(phase=phase):
                digest = sha256()
                self.assertEqual([row["frame"] for row in layout[phase]], list(m["SEQUENCES"][phase]))
                for row in layout[phase]:
                    if "blank" in row:
                        self.assertIn(row["frame"], m["EMPTY"][phase])
                        self.assertEqual(set(row), {"frame", "blank"})
                    else:
                        self.assertNotIn(row["frame"], m["EMPTY"][phase])
                        self.assertEqual((row["width"], row["height"]), (row["sw"], row["sh"]))
                        digest.update(crop_rgba(atlas, row))
                self.assertEqual(digest.hexdigest(), expected)
        cells = {phase: {row["frame"]: row for row in rows} for phase, rows in layout.items()}
        for sequence, frame, geometry in [
            ("timeOver", 220, (260, -100.9, 279, 96)),
            ("timeOver", 243, (260, 179.1, 279, 96)),
            ("draw", 288, (242, 180.1, 316, 95)),
            ("winner", 1, (15.95, 6.3, 192, 82)),
            ("winner", 29, (-0.05, 0.3, 224, 94)),
            ("winner", 33, (-17.05, -7.7, 258, 110)),
            ("winner", 56, (-0.05, 0.3, 224, 208)),
        ]:
            self.assertEqual(tuple(cells[sequence][frame][key] for key in ("x", "y", "width", "height")), geometry)
        self.assertEqual(crop_rgba(atlas, cells["winner"][29]), crop_rgba(atlas, cells["winner"][30]))
        self.assertNotEqual(crop_rgba(atlas, cells["winner"][29]), crop_rgba(atlas, cells["winner"][33]))
        self.assertEqual(crop_rgba(atlas, cells["winner"][43]), crop_rgba(atlas, cells["winner"][56]))


if __name__ == "__main__":
    unittest.main(verbosity=2)
