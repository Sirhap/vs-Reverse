from hashlib import sha256
import io
import os
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import unittest
import xml.etree.ElementTree as ET
import zipfile

from PIL import Image

HERE = Path(__file__).resolve()
REPO = HERE.parents[3]
TOOL = HERE.parents[1] / "tools" / "export-stock-selection-portraits.py"
m = runpy.run_path(str(TOOL))


def digest(data):
    return sha256(data).hexdigest()


class StockSelectionPortraitExportTest(unittest.TestCase):
    def test_wrong_source_and_in_repo_destination_are_refused(self):
        with self.assertRaisesRegex(ValueError, "unverified canonical BVN 3.3 reference"):
            m["archive_bytes"](bytes(45))
        outside = Path("/not-a-source")
        command = [sys.executable, TOOL, outside, REPO / "dont-export-portraits"]
        self.assertIn(b"refusing to put original assets in the repository", subprocess.run(command, capture_output=True).stderr)
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "invalid.swf").write_bytes(bytes(45))
            output = root / "output"
            run = subprocess.run([sys.executable, TOOL, root / "invalid.swf", output], capture_output=True)
            self.assertNotEqual(run.returncode, 0)
            self.assertFalse(output.exists())

    def test_zip_face_paths_gate_nonportrait_files_and_traversal(self):
        gate = m["FACE"]
        for valid in ("assets/face/ichigo.png", "assets/face/ichigo_wj_b.png"):
            self.assertRegex(valid, gate)
        for invalid in ("../secret.png", "/assets/face/a.png", "assets/face/../a.png", "assets/face/a.swf",
                        "assets/face/z/a.png", "assets/maps/a.png", "assets/face/a.png\n"):
            self.assertIsNone(gate.fullmatch(invalid))

    def test_native_reference_Draw_sizes_and_XML_fields(self):
        root = REPO / "decompiled/main/scripts/net/play5d/game/bvn"
        asset_manager = (root / "ctrl/AssetManager.as").read_text()
        self.assertIn("new Point(50,50)", asset_manager)
        self.assertIn("new Point(245,62)", asset_manager)
        vo = (root / "data/FighterVO.as").read_text()
        self.assertIn("faceUrl = param1.face.@url", vo)
        self.assertIn("faceBigUrl = param1.face.@big_url", vo)
        item = (root / "ui/select/SelectFighterItem.as").read_text()
        self.assertIn("AssetManager.I.getFighterFace(param1)", item)
        self.assertIn("ui.ct.addChild(_loc3_);", item)

    @unittest.skipUnless(os.environ.get("BVN_MAIN_REFERENCE_SWF"), "requires canonical exact standalone BVN 3.3 archive")
    def test_every_select_tile_path_original_bytes_pixels_and_registration(self):
        raw = Path(os.environ["BVN_MAIN_REFERENCE_SWF"]).read_bytes()
        desc, images, originals = m["export"](raw)
        self.assertEqual(desc["schema"], "bvn33-stock-selection-portraits/v1")
        self.assertEqual(desc["layout"]["drawSize"], {"small": [50, 50], "big": [245, 62]})
        boards, tables = (desc["layout"][x] for x in ("boards", "portraits"))
        self.assertEqual([len(boards[k]) for k in ("fighter", "assist")], [51, 37])
        self.assertEqual({row["id"] for board in boards.values() for row in board.values() if row["big"] is None},
                         {"random", "random_bleach", "random_naruto"})
        self.assertEqual([len(tables[k]) for k in ("small", "big")], [72, 69])
        self.assertEqual(len(originals), 141)
        with zipfile.ZipFile(io.BytesIO(raw[526923:66226497])) as z:
            sel = ET.fromstring(z.read("assets/config/select.xml"))
            for board_name, block in (("fighter", "char_list"), ("assist", "assist_list")):
                xml = ET.fromstring(z.read(f"assets/config/{board_name}.xml"))
                lookup = {role.attrib["id"]: role for role in xml if "id" in role.attrib}
                nonempty = [cell.text.strip() for cell in sel.find(block).iter("item") if (cell.text or "").strip()]
                self.assertEqual(list(boards[board_name]), nonempty)
                for role, record in boards[board_name].items():
                    ref = lookup[role]
                    self.assertEqual((record["id"], record["name"], record["comicType"]),
                                     (role, ref.attrib["name"], int(ref.attrib["comic_type"])))
                    self.assertEqual(record["small"], ref.find("face").attrib["url"])
                    self.assertEqual(record["big"], ref.find("face").attrib.get("big_url"))
            for kind, table in tables.items():
                self.assertEqual(len(set((cell["sx"], cell["sy"]) for cell in table.values())), len(table))
                preview = Image.open(io.BytesIO(images[kind])).convert("RGBA")
                asset = desc["assets"][kind]
                self.assertEqual(asset["sha256"], digest(images[kind]))
                self.assertEqual(preview.size, (asset["width"], asset["height"]))
                for original_path, tile in table.items():
                    raw_asset = z.read(original_path)
                    self.assertEqual(originals[original_path], raw_asset)
                    self.assertEqual(tile["sha256"], digest(raw_asset))
                    source = Image.open(io.BytesIO(raw_asset))
                    self.assertEqual(source.format, tile["format"])
                    x, y, w, h = (tile[name] for name in ("sx", "sy", "sw", "sh"))
                    self.assertEqual(source.size, (w, h))
                    self.assertEqual(preview.crop((x, y, x + w, y + h)).tobytes(), source.convert("RGBA").tobytes())
                    self.assertEqual(tile["rgbaSha256"], digest(source.convert("RGBA").tobytes()))
        self.assertEqual({p for p, tile in tables["small"].items() if tile["format"] == "JPEG"},
                         {"assets/face/ichigo_wj.png", "assets/face/byakuya_wj.png", "assets/face/kenshin.png"})
        self.assertEqual((tables["big"]["assets/face/kon_b.png"]["sw"], tables["big"]["assets/face/suigetsu_b.png"]["sw"]),
                         (200, 231))

    @unittest.skipUnless(os.environ.get("BVN_MAIN_REFERENCE_SWF"), "requires canonical exact standalone BVN 3.3 archive")
    def test_complete_export_is_reproducible_and_keeps_original_extensions(self):
        reference = Path(os.environ["BVN_MAIN_REFERENCE_SWF"])
        raw = reference.read_bytes()
        desc, atlas, src = m["export"](raw)
        encoded = m["export"](raw)
        self.assertEqual((desc, atlas, src), encoded)
        self.assertTrue(src["assets/face/kenshin.png"].startswith(b"\xff\xd8\xff"))
        self.assertTrue(src["assets/face/random.png"].startswith(b"\x89PNG"))


if __name__ == "__main__":
    unittest.main(verbosity=2)
