"""End-to-end Git behavior against an isolated local bare origin (no network)."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

TOOLS = Path(__file__).resolve().parents[1] / "tools"
CLI = TOOLS / "integrate-feature.py"
HTML = "play/html5/"


class Flow(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.home = Path(tmp.name)
        self.repo, self.remote = self.home / "work", self.home / "origin.git"
        self.repo.mkdir()
        self.env = {k: v for k, v in os.environ.items()
                    if not k.startswith(("GIT_", "BVN_", "MAKE"))}
        self.env.update(HOME=str(self.home), GIT_CONFIG_NOSYSTEM="1", GIT_CONFIG_GLOBAL=os.devnull,
                        GIT_ALLOW_PROTOCOL="file", GIT_TERMINAL_PROMPT="0")
        self.git("init", "--bare", "--initial-branch=master", str(self.remote))
        self.git("init", "--initial-branch=master")
        self.git("config", "user.name", "Fixture")
        self.git("config", "user.email", "fixture@example.invalid")
        self.git("remote", "add", "origin", str(self.remote))
        self.write("unit", "old\n")
        self.write("Makefile", "build:\n\t@$(PYTHON) play/html5/tools/rebuild-offline-inventory.py\n"
                   "check:\n\t@$(PYTHON) play/html5/tools/rebuild-offline-inventory.py --check\n"
                   "\t@if test -f .git/oncheck; then sh .git/oncheck; fi\n")
        self.write(HTML + "tools/rebuild-offline-inventory.py", (TOOLS / "rebuild-offline-inventory.py").read_bytes())
        self.write(HTML + "offline-worker.mjs", "// worker")
        self.write(HTML + "index.html", '<meta name="bvn-release" content="' + "0"*64 + '">')
        self.write(HTML + "assets/x.jpg", b"original")
        row = self.row("assets/x.jpg", b"original")
        self.write(HTML + "offline-inventory.json", json.dumps({"entries": [{"path": "index.html"}, row]}))
        self.cmd("make", f"PYTHON={sys.executable}", "build")
        self.write(HTML + "tools/test-character.py", """
import json, pathlib, sys
args = dict(zip(sys.argv[1::2], sys.argv[2::2]))
out = pathlib.Path(args['--report-dir'])
(out / 'guard/1').mkdir(parents=True)
(out / 'guard/1/run.log').write_text('fixture browser result')
case = 'wrong' if pathlib.Path('.git/wrong-report').exists() else args['--case']
(out / 'report.json').write_text(json.dumps(dict(character=args['--character'], failed=[], interrupted=False,
 planned=1, results=[dict(case=case, exit=0, attempt=1, log='guard/1/run.log')])))
""")
        if (TOOLS / "register-offline-assets.py").is_file():
            self.write(HTML + "tools/register-offline-assets.py", (TOOLS / "register-offline-assets.py").read_bytes())
        self.git("add", ".")
        self.git("commit", "-m", "base")
        self.git("push", "origin", "HEAD:master")
        self.base = self.git("rev-parse", "HEAD")
        self.patch = self.home / "feature.patch"
        self.file = self.home / "feature.json"
        self.m = dict(origin=str(self.remote), base=self.base, message="one feature",
                      patch=self.patch.name, files=["unit"], cases=[])
        self.new_patch("unit", b"new\n")

    def cmd(self, *argv, input=None, ok=True):
        p = subprocess.run(argv, cwd=self.repo, text=True, capture_output=True, env=self.env, input=input)
        if ok and p.returncode:
            self.fail(f"{argv}: {p.stdout}\n{p.stderr}")
        return p

    def git(self, *argv):
        return self.cmd("git", *argv).stdout.strip()

    def write(self, rel, contents):
        f = self.repo / rel
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes(contents.encode() if isinstance(contents, str) else contents)

    def new_patch(self, rel, new):
        f = self.repo / rel
        old = f.read_bytes()
        f.write_bytes(new)
        self.patch.write_text(self.cmd("git", "diff", "--binary", "--", rel).stdout)
        f.write_bytes(old)

    def use(self, *args, ok=True):
        self.file.write_text(json.dumps(self.m))
        p = self.cmd(sys.executable, str(CLI), str(self.file), *args, ok=ok)
        if not ok:
            self.assertNotEqual(p.returncode, 0, p.stdout + p.stderr)
        return p

    def remote_head(self):
        return self.git("--git-dir", str(self.remote), "rev-parse", "master")

    def unchanged(self, clean=True):
        self.assertEqual(self.base, self.git("rev-parse", "HEAD"))
        self.assertEqual(self.base, self.remote_head())
        if clean:
            self.assertEqual("", self.git("status", "--porcelain"))

    @staticmethod
    def row(path, data):
        return dict(path=path, bytes=len(data), sha256=hashlib.sha256(data).hexdigest())

    def test_plan_without_mutating_then_local_feature_and_resume(self):
        self.m["cases"] = [dict(character="didala", case="guard")]
        self.use()
        self.unchanged()
        self.assertFalse((self.repo / ".git/bvn-integrate").exists())
        self.use("--apply")
        commit = self.git("rev-parse", "HEAD")
        self.assertNotEqual(commit, self.base)
        self.assertEqual(self.base, self.remote_head())
        self.assertEqual("unit", self.git("diff-tree", "--no-commit-id", "--name-only", "-r", "HEAD"))
        self.assertEqual("one feature", self.git("log", "-1", "--format=%s"))
        report = next((self.repo / ".git/bvn-integrate").rglob("report.json"))
        self.assertEqual(0, json.loads(report.read_text())["results"][0]["exit"])
        self.use("--resume", "--push")
        self.assertEqual(commit, self.remote_head())
        self.assertEqual(self.git("rev-parse", "HEAD^{tree}"),
                         self.git("--git-dir", str(self.remote), "rev-parse", "master^{tree}"))
        self.use("--resume", "--push")  # already published, no new commit

    def test_dirty_conflict_wrong_allowlist_wrong_origin_refused(self):
        self.write("scratch", "do not touch")
        self.use("--apply", "--push", ok=False)
        self.assertEqual("do not touch", (self.repo / "scratch").read_text())
        (self.repo / "scratch").unlink()  # fixture only
        self.m["files"] = ["another"]
        self.use("--apply", ok=False)
        self.unchanged()
        self.m["files"] = ["unit"]
        self.m["origin"] = str(self.home / "wrong.git")
        self.use("--apply", ok=False)
        self.unchanged()
        self.m["origin"] = str(self.remote)
        self.patch.write_text(self.patch.read_text().replace("-old\n", "-never existed\n"))
        self.use("--apply", ok=False)
        self.unchanged()

    def new_file_patch(self, name):
        self.git("add", "-f", "--", name)
        self.patch.write_text(self.cmd("git", "diff", "--cached", "--binary", "--", name).stdout)
        self.git("restore", "--staged", "--", name)
        (self.repo / name).unlink()
        self.m["files"] = [name]

    def test_declared_reference_archives_credentials_and_outputs_refused(self):
        for name in (
            "play/html5/assets/main.SWF", "assets-original.zip", "tools/ffdec.jar", "backup.tar.gz",
            ".env", "config/.env.production", ".ssh/id_rsa", "service-account.pem", "config/credentials.json",
            "BVN3.3-reference/notes.txt", "play/html5/test-results/report.json", "node_modules/module.js",
        ):
            with self.subTest(name=name):
                self.write(name, "fictional fixture, not sensitive")
                self.new_file_patch(name)
                p = self.use("--apply", "--push", ok=False)
                self.assertIn("not eligible", p.stderr)
                self.unchanged()

    def test_new_symlink_and_gitlink_refused_even_if_declared(self):
        name = "runtime-link"
        (self.repo / name).symlink_to("unit")
        self.new_file_patch(name)
        p = self.use("--apply", "--push", ok=False)
        self.assertIn("Symlink/gitlink", p.stderr)
        self.unchanged()
        self.assertFalse((self.repo / name).exists())

        name = "submodule"
        self.git("update-index", "--add", "--cacheinfo", f"160000,{self.base},{name}")
        self.patch.write_text(self.cmd("git", "diff", "--cached", "--binary", "--", name).stdout)
        self.git("restore", "--staged", "--", name)
        self.m["files"] = [name]
        p = self.use("--apply", "--push", ok=False)
        self.assertIn("Symlink/gitlink", p.stderr)
        self.unchanged()

    def test_normal_runtime_and_tool_docs_not_blocked_by_path_filter(self):
        for name in ("tools/reference-analysis.md", "play/html5/assets/round-result/x.png"):
            with self.subTest(name=name):
                self.write(name, b"ordinary fixture")
                self.new_file_patch(name)
                if name.endswith(".png"):
                    (self.home / "reviewed.json").write_text(json.dumps([self.row("assets/round-result/x.png", b"ordinary fixture")]))
                    self.m.update(rows="reviewed.json")
                self.use()
                self.unchanged()

    def test_failed_verification_preserves_staged_feature(self):
        self.write(".git/oncheck", "exit 7\n")
        self.use("--apply", "--push", ok=False)
        self.unchanged(clean=False)
        self.assertEqual("unit", self.git("diff", "--cached", "--name-only"))
        self.assertEqual("new", self.git("show", ":unit"))
        self.use("--resume", "--push", ok=False)

    def test_inherited_make_dry_run_cannot_bypass_failed_verification(self):
        self.write(".git/oncheck", "exit 7\n")
        self.env["MAKEFLAGS"] = "n"
        self.use("--apply", "--push", ok=False)
        self.unchanged(clean=False)

    def test_ignored_file_cannot_be_registered_but_missing_from_commit(self):
        ignored = "assets/ignored.jpg"
        self.write(".git/info/exclude", HTML + ignored + "\n")
        self.write(HTML + ignored, b"ignored")
        (self.home / "rows").write_text(json.dumps([self.row(ignored, b"ignored")]))
        self.m.update(rows="rows", files=["unit", HTML+"index.html", HTML+"offline-inventory.json"])
        p = self.use("--apply", "--push", ok=False)
        self.assertIn("not a staged/tracked regular file", p.stderr)
        self.unchanged(clean=False)

    def test_wrong_actual_case_not_accepted(self):
        self.write(".git/wrong-report", "")
        self.m["cases"] = [dict(character="didala", case="guard")]
        self.use("--apply", "--push", ok=False)
        self.unchanged(clean=False)

    def test_verification_side_effect_not_committed(self):
        self.write(".git/oncheck", "echo extra > extra\ngit add extra\n")
        self.use("--apply", "--push", ok=False)
        self.unchanged(clean=False)
        self.assertEqual({"extra", "unit"}, set(self.git("diff", "--cached", "--name-only").splitlines()))

    def test_origin_advances_during_check_keeps_both_sides(self):
        ahead = self.git("commit-tree", self.git("rev-parse", "HEAD^{tree}"), "-p", self.base, "-m", "remote feature")
        self.write(".git/oncheck", f"git push origin {ahead}:refs/heads/master\n")
        self.use("--apply", "--push", ok=False)
        self.assertEqual(ahead, self.remote_head())
        self.assertEqual(self.base, self.git("rev-parse", "HEAD"))
        self.assertEqual("unit", self.git("diff", "--cached", "--name-only"))

    def test_server_refusal_keeps_verified_commit_tamper_blocks_resume(self):
        hook = self.remote / "hooks/pre-receive"
        hook.write_text("#!/bin/sh\nexit 1\n")
        hook.chmod(0o755)
        self.use("--apply", "--push", ok=False)
        commit = self.git("rev-parse", "HEAD")
        self.assertNotEqual(commit, self.base)
        self.assertEqual(self.base, self.remote_head())
        self.assertEqual("", self.git("status", "--porcelain"))
        original = self.patch.read_bytes()
        hook.unlink()
        self.patch.write_bytes(original + b"\n")
        self.use("--resume", "--push", ok=False)
        self.assertEqual(self.base, self.remote_head())
        self.patch.write_bytes(original)
        self.use("--resume", "--push")
        self.assertEqual(commit, self.remote_head())

    def test_concurrent_integrator_refused(self):
        import fcntl
        fd = os.open(self.repo / ".git", os.O_RDONLY)
        try:
            fcntl.flock(fd, fcntl.LOCK_EX)
            self.use("--apply", ok=False)
            self.unchanged()
        finally:
            os.close(fd)

    def test_signed_asset_replacement_rebuilds_actual_registered_bytes(self):
        rel = "assets/x.jpg"
        self.assertTrue((TOOLS / "register-offline-assets.py").exists(), "Install asset registration CLI before running")
        self.new_patch(HTML + rel, b"replacement")
        self.m["files"] = [HTML + rel, HTML + "index.html", HTML + "offline-inventory.json"]
        self.use("--apply", ok=False)  # no reviewed rows
        self.unchanged()
        for key, data in (("rows", b"replacement"), ("expect_old", b"original")):
            (self.home / key).write_text(json.dumps([self.row(rel, data)]))
            self.m[key] = key
        self.use("--apply", "--push")
        self.assertEqual(self.remote_head(), self.git("rev-parse", "HEAD"))
        catalog = json.loads(self.git("show", "HEAD:" + HTML + "offline-inventory.json"))
        self.assertIn(self.row(rel, b"replacement"), catalog["entries"])


if __name__ == "__main__":
    unittest.main()
