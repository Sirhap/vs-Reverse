#!/usr/bin/env python3
"""Asset-free assertions for the canonical stable HUD exporter."""
import importlib.util
from pathlib import Path
import struct
from tempfile import TemporaryDirectory
import unittest

FILE = Path(__file__).resolve().parents[1] / "tools" / "export-battle-hud.py"
SPEC = importlib.util.spec_from_file_location("export_battle_hud", FILE)
HUD = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(HUD)


class TestBattleHudExport(unittest.TestCase):
    def test_source_hp_anchors_fill_origin_and_layering(self):
        l = HUD.layout()
        self.assertEqual(l["screen"], {"width": 800, "height": 600})
        self.assertEqual((l["uiSymbol"], l["hpbarSymbol"], l["stableHpbarFrame"]), (195, 136, 25))
        self.assertEqual(l["topAnchor"], {"x": 399.75, "y": 45.6})
        self.assertEqual(l["health"]["anchors"], [
            {"x": 100.1, "y": 31.1, "scaleX": 1}, {"x": 698, "y": 31.1, "scaleX": -1},
        ])
        self.assertEqual(l["health"]["fillOffset"], {"x": 263.95, "y": 4.35})
        self.assertEqual(l["health"]["layerOrder"], ["hp-track", "hp-trailing", "hp-live", "hp-border"])
        self.assertEqual(HUD.SPRITES["hp-trailing"], (106, (1,)))
        self.assertEqual(HUD.SPRITES["hp-live"], (109, (1,)))

    def test_timer_uses_authored_asymmetric_glyph_bearings_and_shared_advance(self):
        t = HUD.layout()["timer"]
        self.assertEqual(t["anchor"], {"x": 399.5, "y": 45.6})
        self.assertEqual(t["firstDigit"], {"x": 377.5, "y": 30.6})
        self.assertEqual((t["advance"], t["minDigits"]), (20, 2))
        self.assertEqual([HUD.SHAPES[id_] for id_ in t["digits"]], list(range(5, 24, 2)))
        self.assertEqual(t["wings"], [
            {"x": 366, "y": 49.8, "scaleX": 1}, {"x": 433, "y": 49.8, "scaleX": -1},
        ])

    def test_portrait_source_order_and_local_mode_win_side(self):
        l = HUD.layout()
        self.assertEqual(l["mode"], 21)
        p = l["portraits"]
        self.assertEqual(p["mask"], "portrait-mask")
        self.assertEqual(HUD.SHAPES[p["mask"]], 113)
        self.assertEqual(p["maskedLayers"], ["portrait-back", "fighter-portrait"])
        self.assertEqual(p["unmaskedTopLayer"], "portrait-edge")
        self.assertEqual(p["anchors"], [
            {"x": 0.15, "y": 5.6, "scaleX": 1}, {"x": 798, "y": 5.6, "scaleX": -1},
        ])
        self.assertEqual(HUD.PORTRAITS["ichigo"][0], "assets/face/ichigo_m.png")
        self.assertEqual(l["wins"]["winsBySeat"], [
            [{"x": 337, "y": 72.9}, {"x": 307, "y": 72.9}],
            [{"x": 439, "y": 72.9}, {"x": 469, "y": 72.9}],
        ])
        self.assertEqual(HUD.SPRITES["win-bleach"], (123, (20,)))
        self.assertEqual(HUD.SPRITES["win-naruto"], (123, (40,)))

    def test_stable_qi_and_energy_layout_is_explicit_and_mirrors_only_geometry(self):
        l = HUD.layout()
        q, e = l["qi"], l["energy"]
        self.assertEqual((q["symbol"], q["stableFrame"]), (78, 15))
        self.assertEqual(q["anchors"], [
            {"x": 48, "y": 534.1, "scaleX": 1}, {"x": 749, "y": 535.1, "scaleX": -1},
        ])
        self.assertEqual(q["barOffset"], {"x": 35.95, "y": 24.45})
        self.assertTrue(q["p2UnmirrorCaption"])
        self.assertTrue(e["p2UnmirrorCaption"])
        self.assertEqual(q["processMaximum"], 3)
        self.assertEqual(len(HUD.SHAPES) + sum(len(f) for _, f in HUD.SPRITES.values()) + 2, 60)

    def test_refuses_noncanonical_source_and_in_repo_output(self):
        with TemporaryDirectory() as name:
            parent = Path(name)
            bad = parent / "not-fight.swf"
            bad.write_bytes(b"FWS" + bytes(300))
            out = parent / "pack"
            with self.assertRaisesRegex(ValueError, "canonical BVN 3.3"):
                HUD.export(bad, bad, out)
            self.assertFalse(out.exists())
        with self.assertRaisesRegex(ValueError, "outside the checkout"):
            HUD.export(FILE, FILE, FILE.parent / "bad-hud-export")

    def test_png_dimension_guard_preserves_own_shifted_origin(self):
        p = HUD.PNG + b"\0\0\0\rIHDR" + struct.pack(">II", 260, 15) + bytes(9)
        self.assertEqual(HUD.png_size(p), (260, 15))
        with TemporaryDirectory() as name:
            root = Path(name)
            inp = root / "raw"
            inp.write_bytes(p)
            row = HUD.asset(root, "hp-test", inp, 109, 1, (-5200, 0, 0, 300))
            self.assertEqual(row["origin"], {"x": -260, "y": 0})
            self.assertEqual((row["width"], row["height"]), (260, 15))
            with self.assertRaisesRegex(ValueError, "bounds do not register"):
                HUD.asset(root, "bad", inp, 109, 1, (0, 0, 300, 100))


if __name__ == "__main__":
    unittest.main()
