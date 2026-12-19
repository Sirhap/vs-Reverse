import os
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import unittest

HERE = Path(__file__).resolve()
REPO = HERE.parents[3]
TOOL = HERE.parents[1] / "tools" / "export-stock-jump.py"
m = runpy.run_path(str(TOOL))
fixtures = runpy.run_path(str(HERE.with_name("export-stock-walk.test.py")))
png_rgba, crop_rgba = fixtures["png_rgba"], fixtures["crop_rgba"]

# Independent FFDec 26.6.0 shape RGBA pins.
ORACLE = {
    "ichigo": {
        52: "55d74f4618eb1c760e1f8ca93827a812f89b22f414b134282187242b5ff3ddb9",
        54: "a389bd0c55381b0f86ea8fba8278557b2fbe6eff66bb584dee3ad88ec62eb45a",
        56: "3d52c2741faa16f253c5ea00c77cc928f711b6dbc11f8a8713d89456396c1c6f",
        59: "f9b84be1d395c4c75538da6ac3ba8ed4194b1fc8ebb7dbac9d6592fed9ddd2b0",
        61: "f6678888dc28b94081822dcb9b125d0469530a7b344ff10ccf6355a505a6d069",
        63: "08d79e166ed87958fa5c92ceb741c98436b10bac948536409e74670acf8f67f2",
        66: "d841951df86d69627c8c97cb27a18e8fcb3f8a35fef1022e7a87947f3ef9f030",
        68: "558879953bf5b609a249954483633cc4600dfbede0537d2d4ac0436c37123b9b",
    },
    "naruto": {
        39: "9194bd7fd6332e04d68d304a7267a8ae249cd30619234d84de045fff139ee288",
        41: "8bc4be20cdec90a6ef0055be0dbaeec3341768eb563e8d8e352144eb9152dbe9",
        43: "f1094e4be02ced0cca7141b5b887938671b1fde0c8f87c1a3af6621f8240a73e",
        46: "644cd4134b1b6f4f4275b39696073e4737d22531d15a0d4204360526e10c36f7",
        48: "516a4eff23b69fe548c0c46ea77db4a713ddce953f1655aae911f1bf7a98d9eb",
        51: "9194bd7fd6332e04d68d304a7267a8ae249cd30619234d84de045fff139ee288",
        53: "41c8dc95db56ffbbe47b1c9c6e1831f884961dbc2e92db46024ca84183f5f522",
    },
}
SHAPES = {
    "ichigo": {
        54: (52,), 59: (54, 54, 56, 56), 64: (59,), 69: (61, 61, 63, 63),
        74: (66,), 75: (68,), 76: (68,), 77: (66,), 78: (66,),
    },
    "naruto": {
        54: (39,), 59: (41, 41, 43, 43), 64: (46, 46, 48, 48), 69: (46, 46, 48, 48),
        74: (51,), 75: (51,), 76: (53,), 77: (53,), 78: (39,),
    },
}
# Authored facing-right total twip registration before the outer F2 transform, by
# leaf. Naruto F64/F69 share the instance on the original timeline.
LEAF_SHIFT = {
    "ichigo": {
        52: (-760, -1665), 54: (-760, -1030), 56: (-760, -1350), 59: (-750, -650),
        61: (-760, -1030), 63: (-760, -1350), 66: (-765, -1660), 68: (-765, -1660),
    },
    "naruto": {
        39: (-440, -943), 41: (-440, -733), 43: (-440, -523),
        46: (-440, -513), 48: (-440, -703), 51: (-440, -943), 53: (-440, -943),
    },
}


class StockJumpExportTests(unittest.TestCase):
    def test_wrong_swfs_do_not_create_partial_output(self):
        with self.assertRaisesRegex(ValueError, "unrecognized source hash"):
            m["export"]("naruto", bytes(32))
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "ichigo.swf").write_bytes(bytes(32))
            output = root / "output"
            proc = subprocess.run([sys.executable, TOOL, root, output], capture_output=True)
            self.assertNotEqual(proc.returncode, 0)
            self.assertFalse(output.exists())

    def test_refuses_repo_output(self):
        proc = subprocess.run(
            [sys.executable, TOOL, Path("/nonexistent"), REPO / "play/html5/original-assets/test-jump"],
            capture_output=True,
        )
        self.assertIn(b"refusing to put original assets", proc.stderr)

    def test_first_k_and_ledge_poses_are_different_source_transitions(self):
        source = (REPO / "decompiled/main/scripts/net/play5d/game/bvn/fighter/ctrler/FighterMcCtrler.as").read_text()
        jump = source[source.index("private function doJump(param"):source.index("private function doAttack")]
        fall = source[source.index("private function fall()"):source.index("public function touchFloor()")]
        self.assertIn('_mc.goFrame("起跳",false);', jump)
        self.assertIn('_mc.goFrame("跳",false);', jump)
        self.assertIn('_mc.goFrame("跳中",false);', jump)
        self.assertNotIn('_mc.goFrame("落",false);', jump)
        self.assertIn('_mc.goFrame("落",false);', fall)
        for fighter, classname in (("ichigo", "一护全动作_1"), ("naruto", "鸣人全动作_1")):
            loc = REPO / "decompiled/fighters" / fighter / "scripts" / (fighter + "_fla")
            authored = (loc / (classname + ".as")).read_text()
            self.assertIn("78,this.frame79", authored)
            self.assertRegex(authored, r"function frame79\(\) : \*\s*\{\s*parent\.\$mc_ctrler\.idle\(\);")

    @unittest.skipUnless(os.environ.get("BVN_CANONICAL_FIGHTERS_DIR"), "requires canonical offline SWFs, not distributed")
    def test_full_source_jump_selector_atlas_matches_independent_ffdec_rgba(self):
        originals = Path(os.environ["BVN_CANONICAL_FIGHTERS_DIR"])
        count = unique = 0
        for fighter, shape_by_phase in SHAPES.items():
            with self.subTest(fighter=fighter):
                png, desc = m["export"](fighter, (originals / f"{fighter}.swf").read_bytes())
                w, h, pixels = png_rgba(png)
                is_ichigo = fighter == "ichigo"
                intrinsic = (70, 109) if is_ichigo else (45, 73)
                outer = (20, -479, 1) if is_ichigo else (-13, -478, 65582 / 65536)
                self.assertEqual((w, h), (72, 881) if is_ichigo else (47, 519))
                self.assertEqual(set(desc["layout"]), {"jump"})
                leaves = {sid for shapes in shape_by_phase.values() for sid in shapes}
                self.assertEqual(leaves, set(ORACLE[fighter]))
                seen = {}
                ref = [(f, 0 if len(seq) == 1 else j, shape)
                       for f, seq in shape_by_phase.items() for j, shape in enumerate(seq, 1)]
                self.assertEqual(len(desc["layout"]["jump"]), len(ref))
                for cut, evidence, (frame, child, shape) in zip(
                    desc["layout"]["jump"], desc["source"]["frames"]["jump"], ref, strict=True,
                ):
                    self.assertEqual((cut["frame"], cut["child"]), (frame, child))
                    self.assertEqual((evidence["frame"], evidence["child"], evidence["shapeId"]), (frame, child, shape))
                    self.assertEqual((cut["sw"], cut["sh"]), intrinsic)
                    self.assertEqual((cut["width"], cut["height"]), (intrinsic[0], intrinsic[1] * outer[2]))
                    tx, ty = LEAF_SHIFT[fighter][shape]
                    self.assertEqual((cut["x"], cut["y"]), ((outer[0] + tx) / 20, (outer[1] + ty * outer[2]) / 20))
                    self.assertEqual(cut["sx"], 1)
                    tile_xy = tuple(cut[key] for key in ("sx", "sy", "sw", "sh"))
                    self.assertEqual(seen.setdefault(shape, tile_xy), tile_xy)
                    rgba = crop_rgba(pixels, w, *tile_xy)
                    self.assertEqual(m["sha"](rgba), ORACLE[fighter][shape])
                    count += 1
                self.assertEqual(len(seen), len(leaves))
                self.assertEqual(len(set(seen.values())), len(leaves))
                unique += len(seen)
        self.assertEqual((count, unique), (33, 15))


if __name__ == "__main__":
    unittest.main(verbosity=2)
