#!/usr/bin/env python3
"""Asset-free validation for the offline original-stage export recipe."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
from tempfile import TemporaryDirectory
import math
import unittest

SOURCE = Path(__file__).resolve().parents[1] / "tools" / "export-xianshi.py"
spec = spec_from_file_location("export_xianshi", SOURCE)
mod = module_from_spec(spec)
spec.loader.exec_module(mod)


class ExportXianshiTest(unittest.TestCase):
    def test_stage_is_five_planes_with_no_invented_front_fix(self):
        manifest = mod.build_layout({symbol: str(symbol).encode() for symbol in mod.ASSETS})
        self.assertEqual(manifest["sourceSha256"], mod.SOURCE)
        self.assertEqual(manifest["view"], {"width": 800, "height": 600})
        self.assertEqual(manifest["mapBottom"], 600)
        self.assertEqual(manifest["layerOrder"], ["bg", "map", "actors", "front_fix", "front"])
        self.assertEqual(manifest["absentPlanes"], ["front_fix"])
        self.assertEqual(len(manifest["assets"]), 4)
        self.assertEqual(len(manifest["layers"]), 14)
        self.assertEqual([item["plane"] for item in manifest["layers"]], ["bg", "map"] + ["front"] * 12)
        self.assertEqual([item["id"] for item in manifest["layers"][2:]],
                         [f"front-{depth:02}" for depth in range(1, 24, 2)])

    def test_sprite_raster_origin_and_optical_bounds_are_not_the_same(self):
        manifest = mod.build_layout({symbol: b"mock" for symbol in mod.ASSETS})
        bg, scene, first_post, _second_post, first_panel, *_other = manifest["layers"]
        self.assertEqual((bg["x"], bg["y"], bg["width"], bg["height"]), (0, 0, 800, 600))
        self.assertEqual(bg["space"], "screen")
        self.assertEqual(scene["space"], "world")
        self.assertTrue(math.isclose(scene["y"], 203.65))
        self.assertEqual(scene["width"], 1000 * (65539 / 65536))
        self.assertNotEqual(first_post["x"], first_post["opticalBounds"]["x"])
        self.assertEqual(first_post["opticalBounds"], {
            "x": 159.55, "y": 371.35, "width": 29.5, "height": 228.95,
        })
        self.assertEqual(first_panel["opticalBounds"]["width"], 78.05)
        self.assertEqual(first_panel["opticalBounds"]["height"], 47.35)
        self.assertEqual(first_panel["width"], 79 * (65539 / 65536))

    def test_malformed_source_is_rejected_before_output(self):
        with TemporaryDirectory() as name:
            root = Path(name)
            src = root / "invalid.swf"
            src.write_bytes(bytes(118148))
            target = root / "pack"
            with self.assertRaisesRegex(ValueError, "source SHA-256"):
                mod.export_stage(src, root / "no.jar", target)
            self.assertFalse(target.exists())

    def test_refuses_destination_inside_repo(self):
        target = SOURCE.parents[3] / "export-xianshi-test-no-files"
        with self.assertRaisesRegex(ValueError, "outside the repository"):
            mod.export_stage(target, target, target)
        self.assertFalse(target.exists())

    def test_refuses_opaque_or_wrong_sized_raster(self):
        with TemporaryDirectory() as name:
            png = Path(name) / "wrong.png"
            png.write_bytes(mod.PNG_SIGNATURE + b"\0\0\0\rIHDR" +
                            b"\0\0\0\x01\0\0\0\x01\x08\x02\0\0\0" + bytes(20))
            with self.assertRaisesRegex(ValueError, "RGBA raster"):
                mod.validate_png(png, (1, 1))


if __name__ == "__main__":
    unittest.main()
