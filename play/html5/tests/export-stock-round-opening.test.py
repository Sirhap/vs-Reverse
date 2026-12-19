import os
from pathlib import Path
import runpy
import struct
import subprocess
import sys
import unittest
import zlib

from PIL import Image

HERE = Path(__file__).resolve()
REPO = HERE.parents[3]
TOOL = HERE.parents[1] / "tools" / "export-stock-round-opening.py"
m = runpy.run_path(str(TOOL))
# Independent F10/12/55/58/87/95 exports from the unchanged canonical SWF.
COMMON_RGBA = {
    10: "85a07e6b3668ff8b8486cb4f447b356e409ff00d888deb7cf718d42d878babf1",
    12: "593e1d1da4823a49f9209811fe18e1bf8328c1ac6ac920b4eeef23c3145c83b8",
    55: "fda6c7020b5ab8012f270a2289cf2ea51b672438cb029eaf3d8fb217e93d7608",
    58: "328d37d65079b41f180d99b2b33dface994fd72be46c070622c3f8fa02fa0e54",
    87: "a9c2db52ba0b589d8ee378394034b41aacb6eccd62409c3bf6b5f2acb108beae",
    95: "afb9b7932c64af0dcbe0d47d5c41518c4c4e967b899a0c01b1e80cd97a620eff",
}


def get_cel(data, row):
    return data.crop((row["sx"], row["sy"], row["sx"] + row["sw"], row["sy"] + row["sh"]))


class RoundOpeningExportTest(unittest.TestCase):
    def test_offline_requires_exact_reference_and_forbids_original_art_inside_checkout(self):
        with self.assertRaisesRegex(ValueError, "unrecognized canonical FightUI source hash"):
            m["verified"](bytes(24))
        proc = subprocess.run([sys.executable, TOOL, Path("/nonexistent"), Path("/nonexistent"),
                               REPO / "dont-export-round-opening"], capture_output=True)
        self.assertIn(b"refusing to put original assets", proc.stderr)

    def test_source_separates_root_events_number_reset_and_original_world_registration(self):
        ui = (REPO / "decompiled/ui/fight/scripts/fight_fla/game_start_mc_44.as").read_text()
        self.assertIn('symbol="symbol194"', ui)
        for frame, event in ((55, "fight_in"), (58, "fight")):
            self.assertIn(f"{frame - 1},this.frame{frame}", ui)
            self.assertRegex(ui, rf'function frame{frame}\(\) : \*\s*\{{\s*dispatchEvent\(new Event\("{event}"\)\);')
        self.assertRegex(ui, r"function frame88\(\) : \*\s*\{\s*stop\(\);\s*dispatchEvent\(new Event\(Event.COMPLETE\)\);")
        for frame in (27, 28):
            chunk = ui[ui.index(f"internal function frame{frame}"):]
            self.assertIn('nummc.gotoAndPlay("r" + this.$round);', chunk[:chunk.index("internal function", 9)])
        bvn = REPO / "decompiled/main/scripts/net/play5d/game/bvn"
        renderer = (bvn / "ui/fight/FightUI.as").read_text()
        self.assertIn("ui.startKOmc.y = -50;", renderer)
        self.assertIn('ui.startKOmc.gotoAndStop(round < 5 ? "start" : "start_final");', renderer)
        self.assertIn('_loc2_.gotoAndStop(_loc1_.split("go:")[1]);', renderer)

    def test_atlas_keeps_absolute_offsets_and_intentional_transparent_frames(self):
        blank = Image.new("RGBA", m["VIEW"])
        letter = blank.copy()
        letter.putpixel((23, 222), (19, 229, 11, 255))
        repeated = blank.copy()
        repeated.putpixel((31, 240), (19, 229, 11, 255))
        atlas, rows, tiles = m["assemble"]({(0, 10): letter, (0, 55): repeated, (0, 88): blank})
        self.assertEqual(tiles, 1)
        first, second, end = rows
        self.assertEqual((first["sx"], first["sy"]), (second["sx"], second["sy"]))
        self.assertEqual((first["x"], first["y"]), (20, 71.1))
        self.assertEqual((second["x"], second["y"]), (28, 89.1))
        self.assertEqual(end, {"round": 0, "frame": 88, "blank": True})
        self.assertEqual(get_cel(atlas, first).getpixel((0, 0)), (19, 229, 11, 255))

    @unittest.skipUnless(os.environ.get("BVN_FIGHT_UI_SWF"), "requires canonical fight-ui SWF")
    def test_only_existing_numeral_character_refs_change_for_private_reference_renders(self):
        original = Path(os.environ["BVN_FIGHT_UI_SWF"]).read_bytes()
        m["verified"](original)
        base = zlib.decompress(original[8:])
        for number in (1, 2, 3, 4):
            changed = m["digit_variant"](original, number)
            data = zlib.decompress(changed[8:])
            self.assertEqual(original[:8], changed[:8])
            self.assertEqual(len(base), len(data))
            offset = m["_j"]["rect"](base)[1] + 4
            title_number = [(a, b) for k, a, b in m["tag_ranges"](base, offset, len(base))
                            if k == 39 and struct.unpack_from("<H", base, a)[0] == 162][0]
            start, end = title_number
            valid = {}
            for tag, a, b in m["tag_ranges"](base, start + 4, end):
                if tag == 26 and base[a] & 2:
                    valid[a + 3] = m["ROUND_GLYPH"][number]
            self.assertEqual(len(valid), 5)
            expected = bytearray(base)
            for where, glyph in valid.items():
                struct.pack_into("<H", expected, where, glyph)
            self.assertEqual(bytes(expected), data)
        with self.assertRaisesRegex(ValueError, "not a numbered-round variant"):
            m["digit_variant"](original, 5)  # Final has no number.

    @unittest.skipUnless(os.environ.get("BVN_MAIN_REFERENCE_SWF"), "requires canonical parent BVN 3.3 FWS")
    def test_fight_ui_is_exact_main_swf_binary_226(self):
        main = Path(os.environ["BVN_MAIN_REFERENCE_SWF"]).read_bytes()
        self.assertEqual(m["sha"](main), "5ddf9410af93872c2b988af81e2580d466cc0f87d5e885198687f129cc00ba3e")
        self.assertEqual(main[:4], b"FWS\x0e")
        body = main[8:]
        offset = m["_j"]["rect"](body)[1] + 4
        matches = [body[a + 6:b] for tag, a, b in m["tag_ranges"](body, offset, len(body))
                   if tag == 87 and struct.unpack_from("<H", body, a)[0] == 226]
        self.assertEqual(len(matches), 1)
        self.assertEqual(m["sha"](matches[0]), m["UI_SHA"])

    @unittest.skipUnless(os.environ.get("BVN_FIGHT_UI_SWF") and os.environ.get("BVN_FFDEC_JAR"),
                         "requires canonical FightUI and pinned FFDec offline")
    def test_verified_ffdec_art_contains_all_root_selectors_ordinary_numbers_and_true_blank_frames(self):
        swf = Path(os.environ["BVN_FIGHT_UI_SWF"]).read_bytes()
        atlas, rows, count = m["export"](swf, Path(os.environ["BVN_FFDEC_JAR"]))
        self.assertEqual(len(rows), 209)
        by = {(row["round"], row["frame"]): row for row in rows}
        self.assertEqual(len(by), len(rows))
        self.assertEqual({key for key, row in by.items() if row.get("blank")}, {(0, 88), (0, 140)})
        self.assertEqual({root for number, root in by if number == 0}, set(m["COMMON_FRAMES"]))
        for round_number in (1, 2, 3, 4):
            self.assertEqual({root for number, root in by if number == round_number}, set(range(27, 55)))
        for frame in (29, 54):
            self.assertEqual(len({get_cel(atlas, by[(k, frame)]).tobytes() for k in (1, 2, 3, 4)}), 4)
        self.assertEqual(atlas.mode, "RGBA")
        self.assertGreater(count, 10)
        for frame in (10, 12, 55, 58, 87, 95, 138):
            row = by[(0, frame)]
            self.assertGreater(row["sw"], 0)
            crop = get_cel(atlas, row)
            self.assertTrue(crop.getchannel("A").getbbox())
            if frame in COMMON_RGBA:
                self.assertEqual(m["sha"](crop.tobytes()), COMMON_RGBA[frame])


if __name__ == "__main__":
    unittest.main(verbosity=2)
