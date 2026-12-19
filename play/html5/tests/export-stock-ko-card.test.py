from decimal import Decimal
from hashlib import sha256
import os
from pathlib import Path
import runpy
import subprocess
import sys
import unittest

from PIL import Image

HERE = Path(__file__).resolve()
REPO = HERE.parents[3]
TOOL = HERE.parents[1] / "tools" / "export-stock-ko-card.py"
m = runpy.run_path(str(TOOL))
# Independent FFDec 26.6.0 export of original #194, no altered SWF. Digests
# compare all 46 ordered full canvases as well as all visible alpha-cropped cels.
FULL_RGBA = "58acae730ee967876c7842e10879e5d5697ad63dd736895380931bccda94f6d7"
VISIBLE_RGBA = "00cb7848f12402cecc651cd6db9ebc87cd1d5efcf8128cae5853856243b7791a"
GEOMETRY = {
    145: (312, 180.1, 26, 36), 146: (298, 160.1, 55, 75), 147: (284, 141.1, 83, 114),
    148: (270, 121.1, 111, 154), 149: (270, 121.1, 146, 154), 154: (270, 121.1, 184, 154),
    155: (270, 121.1, 199, 154), 156: (270, 121.1, 214, 154), 157: (270, 117.1, 228, 158),
    158: (270, 117.1, 261, 158), 183: (270, 117.1, 261, 158),
    185: (270, 117.1, 261, 158), 187: (270, 117.1, 261, 158),
}


class StockKoCardExportTest(unittest.TestCase):
    def test_rejects_unpinned_inputs_and_any_output_in_checkout(self):
        with self.assertRaisesRegex(ValueError, "unrecognized canonical FightUI source hash"):
            m["verified"](bytes(20))
        bad_dir = REPO / "no-stock-ko-card-export"
        run = subprocess.run([sys.executable, TOOL, "/missing.swf", "/missing.jar", bad_dir], capture_output=True)
        self.assertNotEqual(run.returncode, 0)
        self.assertIn(b"refusing to put original assets", run.stderr)
        self.assertFalse(bad_dir.exists())

    def test_stable_source_frame_commands_and_no_announcer_in_card_timeline(self):
        raw_script = (REPO / "decompiled/ui/fight/scripts/fight_fla/game_start_mc_44.as").read_text()
        self.assertIn('symbol="symbol194"', raw_script)
        self.assertIn("189,this.frame190", raw_script)
        self.assertRegex(raw_script, r"function frame190\(\)[^{]*\{\s*stop\(\);\s*dispatchEvent\(new Event\(Event\.COMPLETE\)\);")
        self.assertEqual(m["FRAMES"], tuple(range(145, 191)))
        self.assertEqual(m["BLANK"], {184, 186, 188, 189, 190})
        self.assertEqual(set(m["authored_layers"](145)), {4})
        self.assertEqual(set(m["authored_layers"](149)), {3, 4})
        self.assertEqual(set(m["authored_layers"](154)), {2, 3, 4})
        self.assertEqual(set(m["authored_layers"](158)), {1, 2, 3, 4})
        self.assertEqual(m["authored_layers"](185), m["authored_layers"](158))
        self.assertEqual(m["authored_layers"](187), m["authored_layers"](158))
        self.assertEqual(m["authored_layers"](190), {})

    @unittest.skipUnless(os.environ.get("BVN_FIGHT_UI_SWF"), "requires canonical private FightUI")
    def test_exact_binary_display_list_at_every_card_frame(self):
        m["verified"](Path(os.environ["BVN_FIGHT_UI_SWF"]).read_bytes())

    @unittest.skipUnless(os.environ.get("BVN_FIGHT_UI_SWF") and os.environ.get("BVN_FFDEC_JAR"),
                         "requires canonical FightUI and pinned FFDec offline")
    def test_all_source_pixels_and_registration_round_trip(self):
        source = Path(os.environ["BVN_FIGHT_UI_SWF"]).read_bytes()
        atlas, rows = m["export"](source, Path(os.environ["BVN_FFDEC_JAR"]))
        self.assertEqual([row["frame"] for row in rows], list(range(145, 191)))
        actual_full = sha256()
        actual_visible = sha256()
        positions = set()
        blanked = set()
        for row in rows:
            frame = row["frame"]
            canvas = Image.new("RGBA", m["PNG_SIZE"])
            if row.get("blank"):
                self.assertEqual(set(row), {"frame", "blank"})
                blanked.add(frame)
            else:
                x, y, w, h = (row[k] for k in ("sx", "sy", "sw", "sh"))
                positions.add((x, y, w, h))
                crop = atlas.crop((x, y, x + w, y + h))
                self.assertEqual((row["width"], row["height"]), crop.size)
                offset_x, offset_y = m["OFFSET"]
                left = Decimal(str(row["x"])) + offset_x
                top = Decimal(str(row["y"])) + offset_y
                self.assertEqual(left, int(left))
                self.assertEqual(top, int(top))
                canvas.paste(crop, (int(left), int(top)))
                actual_visible.update(crop.tobytes())
                if frame in GEOMETRY:
                    self.assertEqual(tuple(row[k] for k in ("x", "y", "width", "height")), GEOMETRY[frame])
            actual_full.update(canvas.tobytes())
        self.assertEqual(blanked, m["BLANK"])
        self.assertEqual(len(positions), 10)
        self.assertEqual(actual_full.hexdigest(), FULL_RGBA)
        self.assertEqual(actual_visible.hexdigest(), VISIBLE_RGBA)


if __name__ == "__main__":
    unittest.main(verbosity=2)
