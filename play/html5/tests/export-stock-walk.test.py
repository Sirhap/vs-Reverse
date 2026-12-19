import os
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import unittest

HERE = Path(__file__).resolve()
TOOL = HERE.parents[1] / "tools" / "export-stock-walk.py"
REPO = HERE.parents[3]
m = runpy.run_path(str(TOOL))
png_rgba = runpy.run_path(str(HERE.with_name("export-fighter-idle.test.py")))["png_rgba"]

# RGBA hashes taken from separate FFDec 26.6.0 DefineShape PNG exports, not from the atlas.
ORACLE = {
    "ichigo": {
        19: "5ab5864645e1977ad166789a0b0a10c3d46fa59e827666cfe70a2774d31dc9c1",
        21: "55f55b46a4ef79801d45296e1b172ef5be504fe4ca460abe54dfbf0de37ceed1",
        23: "dd5404eda37c891bb8907d971b964e37211361d600ff83b1c8051982dd226d0f",
        25: "9ee5eed57a55d8cb2affe04e490d64787f333e364d647ae8c2ae4b2cc56b975b",
        28: "f44466684a1cade2008ef55ef93244c458588b63dd6c318f4bf89f5ee60b3886",
        30: "ecb071aa2d9d025d088173e16abb93cd171ca1bb15ef888577940d13fae805a8",
        32: "996befa3fbd517907ef9324ba733b3e380ee7840cea08d95a7844fa9886ab419",
        34: "6652e86e2d1305f41a2cc7b15c31d16e46ddb3033405c749e89700c395e3f20c",
        36: "6157991d67023df12432b7e31f61865a53c92a743d6a92a3e4093a748e5371d1",
        38: "249613bd104f5954f25249c470c6905ef92314734742d8b714f7ac1161011689",
        40: "a5b172887ca1c9d94259e9af60ce7aeee6da342a0e5c64c3d660086d218bad6f",
        42: "c288cab9a830926016db7953a42062837ae6ca44ab41e471e1a5faf312de6ba6",
    },
    "naruto": {
        12: "18271152f451179d8cfc5409c22859b1c9fccaa382046750fed4f30cfcb342b6",
        14: "961e507be7533e988c7f0e983b526e3bb6404d6614348ea1b482f71198bb51ee",
        16: "7c37cc6f33689a049fe9a1f69cda1fb2182455cccb76ac7cc04041b8511d5f55",
        18: "fb1c70026f7fda48d16585a0232d5a520997ea7c696f83e5e028a47bafce0542",
        21: "f2d520dd1da29f65f94f9fa019b8bd0cbd74d3bfa0e25dc36022885b2229cddd",
        23: "0efd64d196fe04e40b58c2b8c93963926439f00e12266cc0de6078d4db98cb02",
        25: "83367219d1961f4d0da233645414f8d07caf01de344bd60b07af57fd004bcd78",
        27: "f41a6fcd00b157cd91bece44c594dff73c5e32b5e94cd901251de5a840827a53",
        29: "73b61a5218dce0fc4d0d78773cdc1b58ff7bea4ad114ecc2abf647612eef3faf",
        31: "f3e3edaa17b946fa48141560ce99a72956e440a4ba075a6a2b3637b95ca8ab3c",
        33: "237a14e672b4b06f34d31c78b3b845b56aea80127e14712ecd4d43dcab5d383a",
    },
}


def crop_rgba(atlas_bytes, cols, x, y, w, h):
    assert x >= 0 and y >= 0 and x + w <= cols
    return b"".join(atlas_bytes[((y + row) * cols + x) * 4:((y + row) * cols + x + w) * 4]
                    for row in range(h))


class StockWalkExportTests(unittest.TestCase):
    def test_atlas_layout_stays_stable_and_gutters_are_transparent(self):
        red = bytes((255, 0, 0, 255))
        examples = {28: (1, 2, red * 2, 27, (0, 0)), 30: (2, 1, red * 2, 29, (0, 0))}
        raw, width, height, coords = m["build_atlas"](examples)
        self.assertEqual((width, height), (4, 6))
        self.assertEqual(coords, {28: (1, 1, 1, 2), 30: (1, 4, 2, 1)})
        _, _, rgba = png_rgba(raw)
        self.assertEqual(rgba.count(red), 4)
        self.assertEqual(crop_rgba(rgba, width, *coords[28]), red * 2)
        self.assertEqual(crop_rgba(rgba, width, *coords[30]), red * 2)
        self.assertEqual(crop_rgba(rgba, width, 0, 3, width, 1), bytes(width * 4))
        self.assertEqual(m["build_atlas"](examples)[0], raw)

    def test_source_label_loop_and_actual_standing_child_advance(self):
        root = REPO / "decompiled"
        action_dir = root / "fighters"
        for fighter, classname, end in (
            ("ichigo", "一护全动作_1", 26), ("naruto", "鸣人全动作_1", 24),
        ):
            source = (action_dir / fighter / "scripts" / f"{fighter}_fla" / f"{classname}.as").read_text()
            self.assertRegex(source, rf"\b{end - 1},this\.frame{end}\b")
            self.assertRegex(source, rf'function frame{end}\(\) : \*\s*\{{\s*parent\.\$mc_ctrler\.loop\("走"\);')
        engine = root / "main" / "scripts" / "net" / "play5d" / "game" / "bvn" / "fighter"
        self.assertRegex((engine.parent / "GameConfig.as").read_text(), r"FPS_ANIMATE:int = 30;")
        mc = (engine / "FighterMC.as").read_text()
        ctrl = (engine / "ctrler" / "FighterMcCtrler.as").read_text()
        self.assertRegex(mc, r"gotoAndStop\(param1\);\s*renderChildren\(\);")
        children = mc[mc.index("private function renderChildren"):mc.index("public function goFrame")]
        self.assertRegex(children, r"_loc4_ >= 2[\s\S]+_loc1_\.nextFrame\(\);")
        self.assertRegex(ctrl, r'_mc\.goFrame\(param1,_loc2_\);')
        self.assertRegex(ctrl, r'if\(param1 == "站立"\)\s*\{\s*_loc2_ = false;')

    def test_unverified_source_does_not_write_output(self):
        with self.assertRaisesRegex(ValueError, "unrecognized source hash"):
            m["export"]("ichigo", bytes(30))
        with tempfile.TemporaryDirectory() as folder:
            originals = Path(folder) / "originals"
            originals.mkdir()
            (originals / "ichigo.swf").write_bytes(bytes(30))
            output = Path(folder) / "output"
            proc = subprocess.run([sys.executable, TOOL, originals, output], capture_output=True)
            self.assertNotEqual(proc.returncode, 0)
            self.assertFalse(output.exists())

    def test_refuse_raw_asset_output_inside_source_tree(self):
        output = REPO / "no-stock-walk-export-test"
        proc = subprocess.run([sys.executable, TOOL, Path("/nonexistent"), output], capture_output=True)
        self.assertIn(b"refusing to put original assets", proc.stderr)
        self.assertFalse(output.exists())

    @unittest.skipUnless(os.environ.get("BVN_CANONICAL_FIGHTERS_DIR"), "requires canonical offline SWFs, not distributed")
    def test_canonical_atlas_all_54_timeline_cuts_match_pinned_ffdec_and_original_transforms(self):
        originals = Path(os.environ["BVN_CANONICAL_FIGHTERS_DIR"])
        total = unique_total = 0
        for fighter, last in (("ichigo", 25), ("naruto", 23)):
            with self.subTest(fighter=fighter):
                atlas, descriptor = m["export"](fighter, (originals / f"{fighter}.swf").read_bytes())
                w, h, rgba = png_rgba(atlas)
                source = descriptor["source"]
                self.assertEqual((source["outerFrame"], source["standingActorFrame"], source["standingInitialChildFrame"]),
                                 (2, 1, 2))
                self.assertEqual((source["walkLoopCallbackFrame"], source["fps"], source["facing"]), (last + 1, 30, "right"))
                self.assertEqual(set(descriptor["layout"]), {"stand", "walk"})
                self.assertEqual(m["sha"](atlas), descriptor["asset"]["sha256"])
                expected_size = (97, 585) if fighter == "ichigo" else (44, 578)
                self.assertEqual((w, h), expected_size)
                self.assertEqual((descriptor["asset"]["width"], descriptor["asset"]["height"]), expected_size)
                unique = set()
                tile_coords = set()
                for kind, frames in (("stand", range(1, 13)), ("walk", range(10, last + 1))):
                    cuts = descriptor["layout"][kind]
                    evidence_by_cut = source["frames"][kind]
                    self.assertEqual([cell["frame"] for cell in cuts], list(frames))
                    for cell, evidence in zip(cuts, evidence_by_cut, strict=True):
                        shape = evidence["shapeId"]
                        unique.add(shape)
                        self.assertEqual(cell["frame"], evidence["frame"])
                        coords = tuple(cell[name] for name in ("sx", "sy", "sw", "sh"))
                        x, y, width, height = coords
                        tile_coords.add(coords)
                        self.assertGreaterEqual(x, 1)
                        self.assertGreaterEqual(y, 1)
                        self.assertLess(x + width, w)
                        self.assertLess(y + height, h)
                        self.assertEqual(m["sha"](crop_rgba(rgba, w, *coords)), ORACLE[fighter][shape])
                        sy = 1 if fighter == "ichigo" else 65582 / 65536
                        self.assertEqual((cell["width"], cell["height"]), (width, height * sy))
                        if kind == "walk":
                            expected = (-48.75, -44.7) if fighter == "ichigo" else (-17.65, -47.5666000366211)
                        else:
                            expected = (-29, -47.2) if fighter == "ichigo" else (-21.65, -51.76954803466797)
                        self.assertEqual((cell["x"], cell["y"]), expected)
                        total += 1
                self.assertEqual(unique, set(ORACLE[fighter]))
                self.assertEqual(len(tile_coords), len(unique))
                unique_total += len(unique)
                by_y = sorted(tile_coords, key=lambda coord: coord[1])
                self.assertTrue(all(y + tile_height < y_next for (_, y, _, tile_height), (_, y_next, _, _) in zip(by_y, by_y[1:])))
        self.assertEqual((total, unique_total), (54, 23))


if __name__ == "__main__":
    unittest.main(verbosity=2)
