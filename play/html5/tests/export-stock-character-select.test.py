import json
import os
from pathlib import Path
import runpy
import tempfile
import unittest

from PIL import Image

TOOLS = Path(__file__).resolve().parents[1] / "tools"
m = runpy.run_path(str(TOOLS / "export-stock-character-select.py"))


class CharacterSelectChrome(unittest.TestCase):
    def test_rejects_a_noncanonical_source_and_nonprivate_destination(self):
        with self.assertRaisesRegex(ValueError, "unverified"):
            m["extract_source"](b"CWS\x0f" + bytes(64))
        with tempfile.TemporaryDirectory() as tmp:
            fake = Path(tmp) / "fake.swf"
            fake.write_bytes(b"CWS\x0f")
            with self.assertRaisesRegex(ValueError, "outside the source checkout"):
                m["export"](fake, fake, TOOLS)
            with self.assertRaisesRegex(ValueError, "new private output"):
                m["export"](fake, fake, Path(tmp))

    def test_layout_restores_source_root_and_nested_registration_without_baked_faces(self):
        layout = m["layout"]()
        self.assertEqual(layout["baseOrder"], [
            {"assetId": "background", "x": 0, "y": 0},
            {"assetId": "header", "x": 183, "y": 12.95},
        ])
        self.assertEqual(layout["tile"]["outline"], {"assetId": "tile-outline", "x": -4.5, "y": -4.75})
        self.assertEqual(layout["tile"]["portrait"], {"x": 0, "y": 0, "width": 50, "height": 50})
        self.assertEqual(layout["seatOrder"], [1, 2])
        left, right = layout["seats"]["1"], layout["seats"]["2"]
        self.assertEqual(left["cursor"], {"assetId": "cursor-p1", "x": -18, "y": -26})
        self.assertEqual(right["cursor"], {"assetId": "cursor-p2", "x": -24, "y": -26})
        self.assertEqual([left["group"]["x"], left["group"]["y"], right["group"]["x"], right["group"]["y"]],
                         [10, 520, 535, 520])
        self.assertEqual([left["bigFace"]["x"], left["bigFace"]["scaleX"],
                          right["bigFace"]["x"], right["bigFace"]["scaleX"]], [4.75, 1, 248.6, -1])
        self.assertEqual(left["bigFace"]["clipLocal"], right["bigFace"]["clipLocal"])
        self.assertEqual(left["bigFace"]["clipLocal"], [[243.4, 60.5], [0, 60.5], [0, 0], [211.85, 0], [243.4, 24.55]])
        self.assertEqual(layout["cursorConfirm"],
                         {"rootId": 106, "start": 5, "finish": 13, "fps": 30,
                          "addRGB": [0, 67, 133, 200, 160, 120, 80, 40, 0]})

    def test_registration_and_pixel_admission_fail_closed(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            png = root / "sample.png"
            svg = root / "sample.svg"
            image = Image.new("RGBA", (2, 1), (4, 5, 6, 7))
            image.save(png)
            digest = m["sha"](image.tobytes())
            svg.write_text("""<svg width="2.0px" height="1.0px"><g transform="matrix(1.0, 0.0, 0.0, 1.0, 4.5, 4.75)"/></svg>""")
            spec = ("sample", (2, 1), ("2.0px", "1.0px"), ("4.5", "4.75"), digest)
            self.assertEqual(m["validate_render"](spec, png, svg).tobytes(), image.tobytes())
            with self.assertRaisesRegex(ValueError, "registration"):
                m["validate_render"](spec[:3] + (("4.0", "4.75"), digest), png, svg)
            image.putpixel((0, 0), (20, 5, 6, 7))
            image.save(png)
            with self.assertRaisesRegex(ValueError, "RGBA"):
                m["validate_render"](spec, png, svg)

    def test_actual_original_chrome_against_an_independent_ffdec_pass(self):
        path = os.environ.get("BVN_STOCK_CHARACTER_SELECT_CHROME")
        raw_oracle = os.environ.get("BVN_STOCK_CHARACTER_SELECT_CHROME_ORACLE")
        if not path:
            self.skipTest("set BVN_STOCK_CHARACTER_SELECT_CHROME to the private export")
        folder = Path(path)
        manifest = json.loads((folder / "manifest.json").read_text())
        self.assertEqual(manifest["schema"], m["SCHEMA"])
        self.assertEqual(manifest["view"], {"width": 800, "height": 600})
        self.assertEqual(manifest["source"]["sha256"], m["SELECT_SHA"])
        self.assertEqual({p.name for p in folder.iterdir()}, {"manifest.json"} | {a["path"] for a in manifest["assets"].values()})
        self.assertEqual(manifest["layout"], m["layout"]())
        oracle = Path(raw_oracle) if raw_oracle else None
        for ident, row in m["ART"].items():
            name, dimensions, _natural, _origin, rgba_sha = row
            record = manifest["assets"][name]
            art = folder / record["path"]
            self.assertEqual(record["symbolId"], ident)
            self.assertEqual(m["sha"](art.read_bytes()), record["sha256"])
            with Image.open(art) as im:
                raster = im.convert("RGBA")
                self.assertEqual(raster.size, dimensions)
                self.assertEqual(m["sha"](raster.tobytes()), rgba_sha)
                self.assertEqual(record["rgbaSha256"], rgba_sha)
                if oracle:
                    expected_files = list((oracle / "bg-png").rglob("1.png")) if ident == 72 else [
                        oracle / "shape-png" / f"{ident}.png",
                    ]
                    self.assertEqual(len(expected_files), 1)
                    with Image.open(expected_files[0]) as expected:
                        self.assertEqual(raster.tobytes(), expected.convert("RGBA").tobytes())


if __name__ == "__main__":
    unittest.main(verbosity=2)
