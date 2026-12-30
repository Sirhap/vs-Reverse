import contextlib
import fcntl
import importlib.util
import io
import json
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from threading import Event
import unittest
from unittest.mock import patch

TOOLS = Path(__file__).resolve().parents[1] / "tools"
sys.path.insert(0, str(TOOLS))
spec = importlib.util.spec_from_file_location("runner", TOOLS / "test-character.py")
runner = importlib.util.module_from_spec(spec)
spec.loader.exec_module(runner)
from character_cases import Case, cases, select


class CharacterRunnerTest(unittest.TestCase):
    def test_registry_routes_negative_and_standalone(self):
        didala = cases("didala", runner.TESTS)
        self.assertEqual(didala["throws-keyboard"].env, {"BVN_DIDALA_GROUND_ROUTE": "throws-keyboard"})
        self.assertTrue(didala["throws-keyboard"].capture_dir)
        self.assertEqual(didala["missing-throw"].env, {"BVN_DIDALA_GROUND_MISSING": "stock-didala-throw2/sound-279.wav"})
        self.assertEqual(didala["original-didala-dash"].script, "original-didala-dash.browser.mjs")
        karin = cases("karin", runner.TESTS)
        self.assertEqual(karin["projectile-clock"].script, "stock-karin-projectile-clock.browser.mjs")
        self.assertEqual(karin["missing-throw"].script, "stock-default-karin-throws.browser.mjs")
        self.assertEqual(select("jump,touch,jump", didala), ["jump", "touch"])
        for invalid in ("", "touch,", "all,touch", "../launch"):
            with self.assertRaises(ValueError):
                select(invalid, didala)
        with TemporaryDirectory() as empty, self.assertRaisesRegex(ValueError, "已登记"):
            cases("karin", Path(empty))

    def test_old_case_list_matches_generalized_didala(self):
        for name, args in [("test-didala.py", []), ("test-character.py", ["--character", "didala"])]:
            out = subprocess.check_output([sys.executable, "-B", TOOLS / name, *args],
                                          env={**os.environ, "CASE": "list"}, text=True)
            self.assertEqual(out.splitlines(), list(cases("didala", runner.TESTS)))

    def test_lock_excludes_second_runner_and_releases_after_error(self):
        with TemporaryDirectory() as tmp:
            lock = Path(tmp) / "lock"
            with self.assertRaisesRegex(RuntimeError, "stop"):
                with runner.browser_slot(lock), lock.open("a") as other:
                    with self.assertRaises(BlockingIOError):
                        fcntl.flock(other, fcntl.LOCK_EX | fcntl.LOCK_NB)
                    raise RuntimeError("stop")
            with lock.open("a") as handle:
                fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)

    def test_timeout_is_nonzero_and_reaps_process(self):
        with subprocess.Popen([sys.executable, "-c", "import time; time.sleep(60)"],
                              start_new_session=True, stderr=subprocess.DEVNULL) as proc:
            log = io.StringIO()
            self.assertEqual(runner.wait_for_case(proc, log, .1, Event()), 124)
            self.assertIsNotNone(proc.poll())
            self.assertIn("超过", log.getvalue())

    def test_failed_exit_persists_each_attempt_and_replay(self):
        # Synthetic fixture only for the runner's exit/report contract; no game coverage claim.
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            report = root / "new-results"
            (root / "fail.mjs").write_text("console.log(process.env.BVN_EXAMPLE);process.exitCode=7")
            with (patch.object(runner, "TESTS", root),
                  patch.object(runner, "cases", return_value={"broken": Case("fail.mjs", {"BVN_EXAMPLE":"fixture"})}),
                  patch.object(runner, "environment", return_value=dict(os.environ)),
                  patch.object(runner, "browser_slot", return_value=contextlib.nullcontext()),
                  patch.object(runner, "preview_url", return_value=contextlib.nullcontext("http://127.0.0.1/")),
                  contextlib.redirect_stdout(io.StringIO())):
                args = ["--character", "karin", "--case", "broken", "--repeat", "2", "--report-dir", str(report)]
                self.assertEqual(runner.main(argv=args), 1)
                with self.assertRaisesRegex(SystemExit, "不覆盖"):
                    runner.main(argv=args)
            data = json.loads((report / "report.json").read_text())
            self.assertEqual(data["planned"], 2)
            self.assertEqual(data["failed"], ["broken"])
            self.assertFalse(data["interrupted"])
            self.assertEqual([(r["attempt"], r["exit"]) for r in data["results"]], [(1, 7), (2, 7)])
            for row in data["results"]:
                self.assertIn("CHARACTER=karin CASE=broken", row["replay"])
                self.assertEqual((report / row["log"]).read_text().strip(), "fixture")


if __name__ == "__main__":
    unittest.main()
