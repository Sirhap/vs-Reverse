#!/usr/bin/env python3
"""Regression: every authored runtime module must be cached for offline use."""
import json
from pathlib import Path
import runpy
import tempfile
import unittest

BUILD = runpy.run_path(str(Path(__file__).resolve().parents[1] /
                           "tools/rebuild-offline-inventory.py"))["build"]


class OfflineInventoryTest(unittest.TestCase):
    def test_rejects_missing_runtime_module_instead_of_signing_incomplete_pack(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "core").mkdir()
            (root / "index.html").write_text('<meta name="bvn-release" content="' + "0" * 64 + '">')
            (root / "offline-worker.mjs").write_text("// worker is deliberately not cached")
            (root / "preview.mjs").write_text('import "./core/character.mjs";')
            (root / "core/character.mjs").write_text("export const character = 1;")
            paths = ["index.html", "preview.mjs"]
            def inventory(paths):
                (root / "offline-inventory.json").write_text(json.dumps({
                    "entries": [{"path": p} for p in paths],
                }))
            inventory(paths)
            with self.assertRaisesRegex(ValueError, "core/character.mjs"):
                BUILD(root)
            for extra in ("tests/example.mjs", "tools/export.py"):
                with self.subTest(extra=extra):
                    inventory(paths + ["core/character.mjs", extra])
                    with self.assertRaisesRegex(ValueError, "Development file"):
                        BUILD(root)
            inventory(paths + ["core/character.mjs"])
            _, pack = BUILD(root)
            self.assertEqual([r["path"] for r in json.loads(pack)["entries"]],
                             paths + ["core/character.mjs"])


if __name__ == "__main__":
    unittest.main()
