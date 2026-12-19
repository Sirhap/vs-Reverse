import json
import os
from pathlib import Path
import runpy
import tempfile
import unittest

from PIL import Image

TOOLS = Path(__file__).resolve().parents[1] / "tools"
m = runpy.run_path(str(TOOLS / "export-stock-settlement-transition.py"))


def compose(atlas, row):
    frame = Image.new("RGBA", m["VIEW"])
    if not row.get("blank"):
        sx, sy, sw, sh = (row[key] for key in ("sx", "sy", "sw", "sh"))
        x, y, w, h = (row[key] for key in ("x", "y", "width", "height"))
        assert (sw, sh) == (w, h)
        assert 0 <= sx < sx + sw <= atlas.width and 0 <= sy < sy + sh <= atlas.height
        assert 0 <= x < x + w <= frame.width and 0 <= y < y + h <= frame.height
        frame.paste(atlas.crop((sx, sy, sx + sw, sy + sh)), (x, y))
    return frame


class SettlementTransition(unittest.TestCase):
    def test_noncanonical_source_and_output_paths_fail_before_export(self):
        with self.assertRaisesRegex(ValueError, "unverified"):
            m["extract_source"](b"CWS\x0f" + bytes(32))
        with tempfile.TemporaryDirectory() as root:
            src = Path(root) / "fake.swf"
            src.write_bytes(b"CWS\x0f")
            with self.assertRaisesRegex(ValueError, "outside the source checkout"):
                m["export"](src, src, TOOLS)
            with self.assertRaisesRegex(ValueError, "new private output directory"):
                m["export"](src, src, Path(root))

    def test_stage_crop_uses_the_verified_registered_origin(self):
        sheet = Image.new("RGBA", m["RAW_VIEW"])
        witnesses = {(3379, 0): (91, 0, 0, 255), (3380, 0): (0, 83, 0, 255),
                     (4179, 599): (0, 0, 55, 41), (4180, 599): (9, 0, 0, 255)}
        for point, rgba in witnesses.items():
            sheet.putpixel(point, rgba)
        stage = m["crop_reference"](sheet)
        self.assertEqual(stage.size, (800, 600))
        self.assertEqual(stage.getpixel((0, 0)), (0, 83, 0, 255))
        self.assertEqual(stage.getpixel((799, 599)), (0, 0, 55, 41))
        self.assertEqual(stage.getchannel("A").histogram()[255], 1)
        with self.assertRaisesRegex(ValueError, "unregistered"):
            m["crop_reference"](stage)

    def test_atlas_round_trip_preserves_alpha_and_intentional_outgoing_blank(self):
        colored = Image.new("RGBA", m["VIEW"])
        true_blank = Image.new("RGBA", m["VIEW"])
        colored.putpixel((580, 300), (17, 66, 134, 2))
        colored.putpixel((799, 599), (13, 61, 48, 127))
        atlas, rows = m["pack_stage_frames"]({60: colored, 61: true_blank}, (60, 61))
        self.assertEqual([row["frame"] for row in rows], [60, 61])
        self.assertEqual([rows[0]["x"], rows[0]["width"]], [580, 220])
        self.assertEqual(compose(atlas, rows[0]).tobytes(), colored.tobytes())
        self.assertEqual(compose(atlas, rows[1]).tobytes(), true_blank.tobytes())
        self.assertTrue(rows[1]["blank"])
        with self.assertRaisesRegex(ValueError, "unexpected stage blank"):
            m["pack_stage_frames"]({60: true_blank}, (60,))
        with self.assertRaisesRegex(ValueError, "must remain blank"):
            m["pack_stage_frames"]({61: colored}, (61,))

    def test_generated_pack_round_trip_and_independent_visual_witnesses(self):
        locate = os.environ.get("BVN_STOCK_SETTLEMENT_TRANSITION_PACK")
        if not locate:
            self.skipTest("set BVN_STOCK_SETTLEMENT_TRANSITION_PACK to the private offline export")
        folder = Path(locate)
        doc = json.loads((folder / "manifest.json").read_text())
        self.assertEqual(doc["schema"], m["SCHEMA"])
        self.assertEqual(doc["source"]["sha256"], m["COMMON_UI_SHA"])
        self.assertEqual(doc["view"], {"width": 800, "height": 600})
        canonical_probe = os.environ.get("BVN_STOCK_SETTLEMENT_TRANSITION_ORACLE")
        originals = ({int(path.stem): path for path in Path(canonical_probe).rglob("*.png")}
                     if canonical_probe else {})
        frames = {}
        for lane, expected in [("incoming", m["INCOMING"]), ("outgoing", m["OUTGOING"])]:
            asset = doc["assets"][lane]
            path = folder / asset["path"]
            self.assertEqual(m["sha"](path.read_bytes()), asset["sha256"])
            self.assertEqual([row["frame"] for row in doc["layout"][lane]], list(expected))
            with Image.open(path) as borrowed:
                atlas = borrowed.convert("RGBA")
            self.assertEqual(atlas.size, (4006, 1804))
            for row in doc["layout"][lane]:
                frame = row["frame"]
                self.assertEqual(row.get("blank", False), frame == 61)
                rebuilt = compose(atlas, row)
                frames[frame] = rebuilt.getchannel("A").getextrema()
                digest = m["sha"](rebuilt.tobytes())
                self.assertEqual(digest, row["rgbaSha256"])
                if frame in m["SURFACE_PINS"]:
                    self.assertEqual(digest, m["SURFACE_PINS"][frame])
                if originals:
                    self.assertIn(frame, originals)
                    with Image.open(originals[frame]) as raw:
                        self.assertEqual(rebuilt.tobytes(), m["crop_reference"](raw).tobytes())
        self.assertEqual(frames[10], (0, 2))     # source leading edge, not blank
        self.assertEqual(frames[26], (255, 255)) # authored opaque #4 hold
        self.assertEqual(frames[45], (230, 255)) # authored moving #2
        self.assertEqual(frames[61], (0, 0))     # blank outgoing terminal


if __name__ == "__main__":
    unittest.main(verbosity=2)
