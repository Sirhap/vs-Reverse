import os
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import unittest

HERE = Path(__file__).resolve()
TOOL = HERE.parents[1] / "tools" / "export-stock-first-j.py"
REPO = HERE.parents[3]
m = runpy.run_path(str(TOOL))
png_rgba = runpy.run_path(str(HERE.with_name("export-fighter-idle.test.py")))["png_rgba"]

# Independent offline FFDec 26.6.0 `-format shape:png -export shape` leaf exports.
# Each digest is over decoded RGBA, not PNG container bytes.
ORACLE = {
    119: ("05210de94686c241ff57c7101430d3d85b65759cbe742f3cec514a7e0637a148", -53, -45.2, 100, 47),
    121: ("4c2c16282a47e0dafd951ea219426a1463e5cf316405f56e785c9772791cef0c", -53, -45.2, 100, 47),
    123: ("e277d0690bcdb0ff1a60ad27160fc2f6ba84cc971db168b9df4ebd8ff7898d34", -56, -45.2, 100, 47),
    125: ("1f45c043f387438cdccd97468be982c82ef0e1b7659b15e0713e69070244ddea", -60, -45.2, 100, 47),
    127: ("719d4d98eb30afc2ce9cb820d2ae5340d94bba90fecd7f6463245e0f2e2055ab", -62.25, -45.2, 100, 47),
    454: ("88c3bea00eca6de8b4ef264a906f72e7769f3c80ae5af8aff89fa0a31f4f1b8a", -39.75, -46.95, 75, 49),
}


class StockFirstJExportTests(unittest.TestCase):
    def test_source_callback_never_paints_next_attack_frame_139_as_recovery(self):
        actor = (REPO / "decompiled/fighters/ichigo/scripts/ichigo_fla/一护全动作_1.as").read_text()
        self.assertRegex(actor, r'\b138,this\.frame139\b')
        self.assertRegex(actor, r'function frame139\(\) : \*\s*\{\s*parent\.\$mc_ctrler\.idle\(\);')
        ctrl = (REPO / "decompiled/main/scripts/net/play5d/game/bvn/fighter/ctrler/FighterMcCtrler.as").read_text()
        self.assertIn('_mc.goFrame("被打",true,7);', ctrl)
        self.assertIn("if(_hurtHoldFrame-- <= 0)", ctrl)

    def test_corrupt_source_fails_before_private_output_directory_exists(self):
        with self.assertRaisesRegex(ValueError, "unrecognized canonical Ichigo source hash"):
            m["export"](bytes(30))
        with tempfile.TemporaryDirectory() as folder:
            originals = Path(folder) / "source"
            originals.mkdir()
            (originals / "ichigo.swf").write_bytes(b"not a SWF")
            output = Path(folder) / "never-created"
            result = subprocess.run([sys.executable, TOOL, originals, output], capture_output=True)
            self.assertNotEqual(result.returncode, 0)
            self.assertFalse(output.exists())

    def test_refuses_raw_output_inside_checkout_before_reading_input(self):
        output = REPO / "no-first-j-export-test"
        result = subprocess.run([sys.executable, TOOL, Path("/nonexistent"), output], capture_output=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn(b"refusing to put original assets", result.stderr)
        self.assertFalse(output.exists())

    @unittest.skipUnless(os.environ.get("BVN_CANONICAL_FIGHTERS_DIR"), "requires canonical local Ichigo SWF")
    def test_all_14_frame_cuts_match_independent_ffdec_rgba_and_swf_placements(self):
        raw = (Path(os.environ["BVN_CANONICAL_FIGHTERS_DIR"]) / "ichigo.swf").read_bytes()
        png, record = m["export"](raw)
        cols, rows, rgba = png_rgba(png)
        self.assertEqual((cols, rows), (102, 291))
        self.assertEqual(record["asset"]["sha256"], m["sha"](png))
        self.assertEqual(record["source"]["actorId"], 642)
        self.assertEqual(record["source"]["outerFrame"], 2)
        self.assertEqual(record["source"]["outerMatrix"], (65536, 0, 0, 65536, 20, -479))
        self.assertTrue(record["source"]["hurtEntryOnly"])
        self.assertEqual(record["source"]["firstJIdleCallbackFrame"], 139)
        tested = set()
        for kind, expected_frames, expected_shapes in (
            ("attack", range(127, 139), [119, 119, 121, 121, 123, 123, 125, 125, 127, 127, 127, 127]),
            ("hurtEntry", range(777, 779), [454, 454]),
        ):
            cuts = record["layout"][kind]
            provenance = record["source"]["frames"][kind]
            self.assertEqual([cut["frame"] for cut in cuts], list(expected_frames))
            self.assertEqual([item["shapeId"] for item in provenance], expected_shapes)
            for cut, item in zip(cuts, provenance, strict=True):
                shape = item["shapeId"]
                expected_sha, x, y, width, height = ORACLE[shape]
                self.assertEqual(cut["frame"], item["frame"])
                self.assertEqual([cut[k] for k in ("x", "y", "width", "height")], [x, y, width, height])
                sx, sy, sw, sh = (cut[k] for k in ("sx", "sy", "sw", "sh"))
                self.assertEqual((sw, sh), (width, height))
                pixel_rows = [rgba[((sy + row) * cols + sx) * 4:((sy + row) * cols + sx + sw) * 4]
                              for row in range(sh)]
                self.assertEqual(item["rgbaSha256"], expected_sha)
                self.assertEqual(m["sha"](b"".join(pixel_rows)), expected_sha)
                tested.add(shape)
        self.assertEqual(tested, set(ORACLE))


if __name__ == "__main__":
    unittest.main(verbosity=2)
