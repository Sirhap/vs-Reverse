import os
from pathlib import Path
import runpy
import struct
import subprocess
import sys
import tempfile
import unittest
import zlib

HERE = Path(__file__).resolve()
REPO = HERE.parents[3]
TOOL = HERE.parents[1] / "tools" / "export-stock-local-2p.py"
m = runpy.run_path(str(TOOL))
fixtures = runpy.run_path(str(HERE.with_name("export-stock-walk.test.py")))
png_rgba, crop_rgba = fixtures["png_rgba"], fixtures["crop_rgba"]
# Independent FFDec 26.6.0 DefineShape PNG RGBA; never derived from the exporter.
ORACLE = {
    94: "e5892daa6099a87cb623b32af4f94bc590af2d4a01cef77011b6570d250d9e5d",
    96: "cf0959b35d2c113d80197e663bad10f761ddd47d2885714146a2df68a4c6d1b2",
    98: "deb321f3b5aee0145fcfc58dcb60686d765799997b4fd0b98a8168200cab2234",
    100: "1e4b3d8329721e64329003e53c68e196f783e2b51f298c14d555854b028faa3d",
    454: "88c3bea00eca6de8b4ef264a906f72e7769f3c80ae5af8aff89fa0a31f4f1b8a",
    456: "41b8549db79c39126286154dcc12b90291e5fa0439ebb7007e1687ff32a9dd4f",
    458: "5ca486fb5759eba1dbe6780af15e6b1ce4679c961f44289f0d58f116d04b5a81",
    450: "2c26a21f8e82e3620c23550386d7e442fb666ecf7c13eaa227a456e518cfbb3a",
    452: "36a001ce5a5b60e1626ad926c0746cc5d77d9f932a49c04eaf1c218e42da372a",
}
EXPECTED = {
    "naruto": {"attack": dict(enumerate([94] * 2 + [96] * 2 + [98] * 5 + [100] * 3, 128))},
    "ichigo": {
        "hurt": dict(enumerate([454] * 2 + [456] * 2 + [458] * 4, 777)),
        "guard": {753: 450, 754: 450, 755: 452, 756: 452, 759: 450},
    },
}


def bitmap_fixture(first_pixel):
    return struct.pack("<HBHH", 99, 5, 35, 50) + zlib.compress(first_pixel + bytes(4 * (35 * 50 - 1)))


class StockLocal2PExportTest(unittest.TestCase):
    def test_format5_converts_original_argb_to_rgba_and_fails_closed_on_other_alpha(self):
        w, h, pixels = m["bitmap_pixels"](bitmap_fixture(bytes((255, 129, 24, 240))))
        self.assertEqual((w, h), (35, 50))
        self.assertEqual(pixels, bytes((129, 24, 240, 255)) + bytes(4 * (35 * 50 - 1)))
        for color in [bytes((127, 100, 10, 20)), bytes((0, 1, 0, 0))]:
            with self.assertRaisesRegex(ValueError, "unsupported partial or nonblack transparent pixel"):
                m["bitmap_pixels"](bitmap_fixture(color))

    def test_wrong_hash_never_creates_a_partial_bundle(self):
        with self.assertRaisesRegex(ValueError, "unrecognized canonical naruto source hash"):
            m["export"]("naruto", bytes(26))
        with tempfile.TemporaryDirectory() as directory:
            folder = Path(directory)
            (folder / "naruto.swf").write_bytes(bytes(26))
            output = folder / "output"
            proc = subprocess.run([sys.executable, TOOL, folder, output], capture_output=True)
            self.assertNotEqual(proc.returncode, 0)
            self.assertFalse(output.exists())

    def test_cli_forbids_original_art_inside_checkout(self):
        dest = REPO / "dont-export-local2p"
        proc = subprocess.run([sys.executable, TOOL, Path("/nonexistent"), dest], capture_output=True)
        self.assertIn(b"refusing to put original assets", proc.stderr)
        self.assertFalse(dest.exists())

    def test_naruto_k1_source_is_normal_hurt_type2_and_f140_callback_is_idle(self):
        loc = REPO / "decompiled/fighters/naruto/scripts/naruto_fla"
        fighter = (loc / "MainTimeline.as").read_text()
        form = fighter[fighter.index("internal function frame2"):fighter.index("internal function frame3")]
        k1 = form[form.index('defineAction("k1"'):form.index('defineAction("k2"')]
        for field in ['"power":20', '"hitType":2', '"hitx":2', '"hity":0', '"hurtTime":300', '"hurtType":0']:
            self.assertIn(field, k1)
        clip = (loc / "鸣人全动作_1.as").read_text()
        self.assertIn("139,this.frame140", clip)
        self.assertRegex(clip, r"function frame140\(\) : \*\s*\{\s*parent\.\$mc_ctrler\.idle\(\);")

    @unittest.skipUnless(os.environ.get("BVN_CANONICAL_FIGHTERS_DIR"), "requires canonical offline SWFs")
    def test_exact_twips_and_independent_ffdec_rgba_for_all_25_pose_rows(self):
        originals = Path(os.environ["BVN_CANONICAL_FIGHTERS_DIR"])
        count = 0
        all_unique = set()
        for fighter, phases in EXPECTED.items():
            with self.subTest(fighter=fighter):
                png, desc = m["export"](fighter, (originals / f"{fighter}.swf").read_bytes())
                w, h, rgba = png_rgba(png)
                self.assertEqual((w, h), (54, 223) if fighter == "naruto" else (77, 269))
                self.assertEqual((desc["asset"]["width"], desc["asset"]["height"]), (w, h))
                self.assertEqual(m["_j"]["sha"](png), desc["asset"]["sha256"])
                self.assertEqual(set(desc["layout"]), set(phases))
                for phase, expected in phases.items():
                    rows = desc["layout"][phase]
                    self.assertEqual([cell["frame"] for cell in rows], list(expected))
                    for cell, proof in zip(rows, desc["source"]["frames"][phase], strict=True):
                        shape = expected[cell["frame"]]
                        all_unique.add(shape)
                        self.assertEqual((proof["shapeId"], proof["bitmapId"]), (shape, shape - 1))
                        rect = tuple(cell[k] for k in ("sx", "sy", "sw", "sh"))
                        if fighter == "naruto":
                            sizes = (35, 50) if shape == 100 else (52, 56)
                            sy = {94: 1, 96: 58, 98: 115, 100: 172}[shape]
                            anchor = (-13.8, -49.56800384521485) if shape == 100 else (-17.3, -54.57151336669922)
                            dest_h = sizes[1] * (65582 / 65536)
                        else:
                            sizes = (62, 58) if phase == "guard" else (75, 49)
                            sy = {454: 1, 456: 51, 458: 101, 450: 151, 452: 210}[shape]
                            anchor = (-26, -55.95) if phase == "guard" else (-39.75, -46.95)
                            dest_h = sizes[1]
                        self.assertEqual(rect, (1, sy, *sizes))
                        self.assertEqual((cell["x"], cell["y"], cell["width"], cell["height"]),
                                         (*anchor, sizes[0], dest_h))
                        self.assertEqual(m["_j"]["sha"](crop_rgba(rgba, w, *rect)), ORACLE[shape])
                        count += 1
        self.assertEqual(count, 25)
        self.assertEqual(all_unique, set(ORACLE))


if __name__ == "__main__":
    unittest.main(verbosity=2)
