#!/usr/bin/env python3
"""Focused registration contract tests. No network, export tools or game media."""
import hashlib
import json
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
import unittest
from unittest import mock

TOOLS = Path(__file__).resolve().parents[1] / "tools"
TOOL = TOOLS / "register-offline-assets.py"
BUILD = runpy.run_path(str(TOOLS / "rebuild-offline-inventory.py"))["build"]


def pin(name, payload):
    return {"path": name, "sha256": hashlib.sha256(payload).hexdigest(), "bytes": len(payload)}


class Registration(unittest.TestCase):
    def setUp(self):
        self.tempdir = tempfile.TemporaryDirectory()
        self.addCleanup(self.tempdir.cleanup)
        self.root = Path(self.tempdir.name) / "html5"
        self.root.mkdir()
        shell = b'<meta name="bvn-release" content="' + b'0' * 64 + b'">'
        (self.root / "index.html").write_bytes(shell)
        (self.root / "offline-worker.mjs").write_bytes(b"// worker")
        (self.root / "assets").mkdir()
        (self.root / "core").mkdir()
        self.original = pin("assets/old.json", b"1")
        (self.root / self.original["path"]).write_bytes(b"1")
        row = {**self.original, "path": self.original["path"] + "?sha256=" + self.original["sha256"]}
        (self.root / "offline-inventory.json").write_text(json.dumps({"entries": [row, pin("index.html", shell)]}))
        new_shell, inventory = BUILD(self.root)
        (self.root / "index.html").write_bytes(new_shell)
        (self.root / "offline-inventory.json").write_bytes(inventory)

    def release(self):
        return tuple((self.root / x).read_bytes() for x in ("index.html", "offline-inventory.json"))

    def rows(self, obj, filename):
        p = self.root.parent / filename
        p.write_text(json.dumps(obj))
        return str(p)

    def run_cli(self, reviewed, *options, old=None, ok=True):
        args = [sys.executable, str(TOOL), "--root", str(self.root), *options, self.rows(reviewed, "new.json")]
        if old is not None:
            args.extend(["--expect-old", self.rows(old, "old.json")])
        result = subprocess.run(args, capture_output=True, text=True)
        self.assertEqual(result.returncode == 0, ok, result.stderr or result.stdout)
        return result.stdout if ok else result.stderr

    def test_add_asset_and_module_preview_apply_replay_check(self):
        rows = [pin("core/new.mjs", b"// new"), pin("assets/new.json", b"2")]
        (self.root / rows[0]["path"]).write_bytes(b"// new")
        (self.root / rows[1]["path"]).write_bytes(b"2")
        before = self.release()
        self.assertIn("preview only", self.run_cli(rows))
        self.assertIn("required", self.run_cli(rows, "--check", ok=False))
        self.assertEqual(before, self.release())
        self.assertIn("applied", self.run_cli(rows, "--apply"))
        self.assertNotEqual(before, self.release())
        self.assertEqual(self.release(), BUILD(self.root))
        entry = {r["path"]: r for r in json.loads(self.release()[1])["entries"]}
        for reviewed in rows:
            self.assertEqual(entry[reviewed["path"]], reviewed)
        path = self.root / "offline-inventory.json"
        inode = path.stat().st_ino
        self.assertIn("unchanged", self.run_cli(rows, "--apply"))
        self.assertEqual(inode, path.stat().st_ino)
        self.assertIn("unchanged", self.run_cli(rows, "--check"))

    def test_replacement_checks_old_pin_and_preserves_hashed_url(self):
        row = pin("assets/old.json", b"2")
        (self.root / row["path"]).write_bytes(b"2")
        before = self.release()
        for old in (None, [pin(row["path"], b"not the old file")]):
            self.assertIn("Exact --expect-old", self.run_cli([row], "--apply", old=old, ok=False))
            self.assertEqual(before, self.release())
        self.run_cli([row], "--apply", old=[self.original])
        self.assertEqual(self.release(), BUILD(self.root))
        self.assertEqual(json.loads(self.release()[1])["entries"][0]["path"], row["path"] + "?sha256=" + row["sha256"])
        self.assertIn("unchanged", self.run_cli([row], "--apply", old=[self.original]))

    def test_wrong_length_wrong_hash_duplicate_and_extra_old_do_not_publish(self):
        before = self.release()
        row = pin("assets/new.json", b"123")
        (self.root / row["path"]).write_bytes(b"123")
        for rows, old in (([{**row, "bytes": 4}], None), ([{**row, "sha256": "0" * 64}], None),
                          ([row, row], None), ([row], [self.original]), ([row], [self.original, self.original])):
            self.run_cli(rows, "--apply", old=old, ok=False)
            self.assertEqual(before, self.release())

    def test_unrelated_tampered_asset_blocks_valid_registration(self):
        (self.root / self.original["path"]).write_bytes(b"TAMPERED")
        (self.root / "assets/new.json").write_bytes(b"2")
        before = self.release()
        self.assertIn("Pinned asset mismatch", self.run_cli([pin("assets/new.json", b"2")], "--apply", ok=False))
        self.assertEqual(before, self.release())

    def test_missing_runtime_module_blocks_valid_registration(self):
        (self.root / "core/unreviewed.mjs").write_bytes(b"unreviewed")
        (self.root / "assets/new.json").write_bytes(b"2")
        before = self.release()
        self.assertIn("Missing offline runtime modules", self.run_cli([pin("assets/new.json", b"2")], "--apply", ok=False))
        self.assertEqual(before, self.release())

    def test_traversal_symlink_development_and_raw_source_refused(self):
        before = self.release()
        secret = self.root.parent / "outside.json"
        secret.write_bytes(b"secret")
        (self.root / "assets/symlink.json").symlink_to(secret)
        (self.root / "assets/escape").symlink_to(self.root.parent, target_is_directory=True)
        for name in ("../outside.json", "assets/%2e%2e/outside.json", "assets/escape/outside.json", "assets/symlink.json",
                     "assets/./old.json", "assets/old.json?unexpected", "tools/tool.mjs", "tests/test.mjs",
                     "assets/source.zip", "core/fixture.test.mjs", "assets/tools/raw.json", "offline-worker.mjs"):
            with self.subTest(name=name):
                self.run_cli([pin(name, b"secret")], "--apply", ok=False)
                self.assertEqual(before, self.release())

    def test_second_rename_failure_restores_old_release(self):
        helper = runpy.run_path(str(TOOL))["write_pair"]
        original = dict(zip(("index.html", "offline-inventory.json"), self.release()))
        import os
        replace = os.replace
        def fault(source, target):
            if target.name == "offline-inventory.json":
                raise OSError("simulated rename failure")
            return replace(source, target)
        with mock.patch.object(os, "replace", fault), self.assertRaisesRegex(OSError, "simulated"):
            helper(self.root, original, {name: b"new" for name in original})
        self.assertEqual(self.release(), tuple(original.values()))
        self.assertFalse(list(self.root.glob(".bvn-pin-*")))


if __name__ == "__main__":
    unittest.main()
