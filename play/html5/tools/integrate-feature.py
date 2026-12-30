#!/usr/bin/env python3
"""Verify and integrate a single reviewed feature on master (preflight only by default).

MANIFEST JSON: origin (exact fetch/push URL, no embedded tokens), base (full
master SHA), message, patch, files (exact final changed paths, including any
generated HTML/catalog), cases ([{"character":"didala","case":"guard"}] or []).
Optional rows and expect_old name independently reviewed JSON files for runtime
registration. Patch and row filenames are relative to the manifest. Keep inputs
outside the checkout. Known raw archives, private/reference/output paths and
symlink/gitlink creation are rejected. This is not a general secret scanner.
Only run patches whose executable code you trust: make and browser tests execute project code. Exit zero does not close a gameplay ticket.
"""
import argparse
import contextlib
import fcntl
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
import sys
import tempfile

ROOT = Path.cwd()
HTML = "play/html5/"
GENERATED = {HTML + "index.html", HTML + "offline-inventory.json"}
MASTER = "refs/heads/master"
PRIVATE_PARTS = {
    "reference", "references", "bvn3.3-reference", "reference-assets", "raw-reference", "private-reference",
    "private", "raw", "raw-assets", "original", "originals", "assets-original", "original-assets",
    "credentials", "secrets", "test-results", "test-output", "test-artifacts",
    "node_modules", "__pycache__", ".cache", ".bvn-browser", ".codex", ".agents",
    ".aws", ".ssh", ".gnupg",
}
PRIVATE_NAMES = {
    ".git-credentials", ".netrc", ".npmrc", ".pypirc", ".gitmodules",
    "id_rsa", "id_ed25519", "id_ecdsa", "id_dsa",
}
BLOCKED_SUFFIXES = {
    ".swf", ".fla", ".bin", ".zip", ".7z", ".rar", ".tar", ".tgz", ".gz",
    ".bz2", ".xz", ".jar", ".pem", ".key", ".p12", ".pfx", ".kdbx", ".jks", ".keystore",
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def run(*args, data=None, capture=True, env=None):
    proc = subprocess.run(args, cwd=ROOT, input=data, stdout=subprocess.PIPE if capture else None,
                          check=True, env=env)
    return proc.stdout


def git(*args, data=None):
    return run("git", "--literal-pathspecs", *args, data=data)


def value(*args):
    return git(*args).decode().strip()


def paths(*args):
    return {item.decode() for item in git(*args).split(b"\0") if item}


def unique(pairs):
    result = {}
    for key, v in pairs:
        require(key not in result, f"Duplicate JSON key: {key}")
        result[key] = v
    return result


def reviewed_path(name):
    require(isinstance(name, str) and name and name == PurePosixPath(name).as_posix()
            and not PurePosixPath(name).is_absolute() and all(part not in (".", "..", ".git")
            for part in name.lower().split("/")) and not any(ord(c) < 32 or c == "\\" for c in name),
            f"Invalid repository path {name!r}")
    path = PurePosixPath(name.lower())
    require(not PRIVATE_PARTS.intersection(path.parts)
            and not any(part.startswith(".env") for part in path.parts)
            and path.name not in PRIVATE_NAMES
            and path.suffix not in BLOCKED_SUFFIXES
            and path.stem not in {"credential", "credentials", "secret", "secrets", "password", "passwords",
                                  "token", "tokens", "api-key", "api_key", "service-account", "service_account"},
            f"Private/reference/output path not eligible for feature publication: {name!r}")


def manifest(file):
    raw = file.read_bytes()
    m = json.loads(raw, object_pairs_hook=unique)
    required = {"origin", "base", "message", "patch", "files", "cases"}
    require(isinstance(m, dict) and required <= m.keys() <= required | {"rows", "expect_old"},
            "Unexpected or missing manifest field")
    require("expect_old" not in m or "rows" in m, "expect_old requires rows")
    require(isinstance(m["base"], str) and re.fullmatch(r"(?:[0-9a-f]{40}|[0-9a-f]{64})", m["base"]),
            "base must be a full Git object ID")
    require(all(isinstance(m[k], str) and m[k].strip() for k in ("origin", "message")),
            "Missing origin/message")
    names = m["files"]
    require(isinstance(names, list) and names, "files must list the exact changed paths")
    for n in names:
        reviewed_path(n)
    require(len(set(names)) == len(names), "Duplicate file")
    require(isinstance(m["cases"], list), "cases must list concrete scenarios (or [])")
    seen = set()
    for c in m["cases"]:
        require(isinstance(c, dict) and set(c) == {"character", "case"}
                and all(isinstance(v, str) and re.fullmatch("[a-z0-9][a-z0-9_-]*", v) for v in c.values())
                and c["case"] not in ("list", "all"), "Expected a single concrete character/case")
        pair = c["character"], c["case"]
        require(pair not in seen, f"Duplicate case: {pair}")
        seen.add(pair)
    inputs = {}
    fingerprint = hashlib.sha256(raw)
    for k in ("patch", "rows", "expect_old"):
        if k in m:
            require(isinstance(m[k], str) and m[k], f"Expected {k} filename")
            inputs[k] = (file.parent / m[k]).read_bytes()
            fingerprint.update(k.encode() + hashlib.sha256(inputs[k]).digest())
    return m, inputs, fingerprint.hexdigest()


def clean():
    require(not git("status", "--porcelain=v1", "-z", "--untracked-files=all", "--ignore-submodules=none"),
            "Checkout has local changes. Nothing was discarded; use a clean checkout.")


def branch(m):
    require(value("symbolic-ref", "-q", "HEAD") == MASTER, "Expected checked-out master")
    require(value("remote", "get-url", "--all", "origin").splitlines() == [m["origin"]]
            and value("remote", "get-url", "--push", "--all", "origin").splitlines() == [m["origin"]],
            "origin fetch/push URL differs from the reviewed manifest")
    config = subprocess.run(["git", "config", "--type=bool", "--get", "remote.origin.mirror"],
                            cwd=ROOT, stdout=subprocess.PIPE, check=False)
    require(config.returncode in (0, 1) and config.stdout.strip() != b"true", "Mirrored origin not supported")
    for state in ("MERGE_HEAD", "CHERRY_PICK_HEAD", "REVERT_HEAD", "rebase-merge", "rebase-apply",
                  "sequencer", "BISECT_START"):
        require(not Path(value("rev-parse", "--path-format=absolute", "--git-path", state)).exists(),
                f"Git operation in progress: {state}")


def upstream():
    rows = value("ls-remote", "--exit-code", "--refs", "origin", MASTER).split()
    require(len(rows) == 2 and rows[1] == MASTER, "Missing or ambiguous remote master")
    return rows[0]


def patch_paths(patch):
    require(not re.search(rb"^(?:rename|copy) (?:from|to) ", patch, re.M),
            "Use explicit delete/add rather than rename/copy headers for exact path review")
    require(not re.search(rb"^(?:new file mode|new mode) (?:120000|160000)$", patch, re.M),
            "Symlink/gitlink creation is not eligible for feature publication")
    records = git("apply", "--numstat", "-z", "-", data=patch).split(b"\0")
    return {r.split(b"\t", 2)[2].decode() for r in records if r}


def regular_staged():
    # Raw diff records include the exact new Git object mode; permit normal
    # executable/data files and deletions only, without following symlinks.
    raw = git("diff", "--cached", "--raw", "--no-renames", "-z", "--").split(b"\0")
    for header, name in zip(raw[::2], raw[1::2]):
        require(header.split()[1] in (b"000000", b"100644", b"100755"),
                f"Symlink/gitlink or unsupported staged mode: {name.decode()}")


def make(target):
    # A parent make -n / -t or MAKEFILES override must not turn verification into a no-op.
    env = {k: v for k, v in os.environ.items() if k not in {"MAKEFLAGS", "GNUMAKEFLAGS", "MFLAGS", "MAKEFILES"}}
    run("make", f"PYTHON={sys.executable}", target, capture=False, env=env)


def verify_cases(cases, folder):
    for number, case in enumerate(cases):
        output = folder / str(number)
        run(sys.executable, HTML + "tools/test-character.py", "--character", case["character"],
            "--case", case["case"], "--report-dir", str(output), capture=False,
            env={**os.environ, "REPEAT": "1", "JOBS": "1"})
        r = json.loads((output / "report.json").read_bytes(), object_pairs_hook=unique)
        require(r.get("character") == case["character"] and r.get("failed") == []
                and r.get("interrupted") is False and r.get("planned") == 1 and
                isinstance(r.get("results"), list) and len(r["results"]) == 1, "Incomplete/failing browser report")
        row = r["results"][0]
        require(row.get("case") == case["case"] and type(row.get("exit")) is int and row["exit"] == 0
                and row.get("attempt") == 1, "Browser report does not attest requested scenario")
        log = (output / row["log"]).resolve()
        require(log.is_relative_to(output.resolve()) and log.is_file() and log.stat().st_size,
                "Missing fresh scenario log")


def publish(m, commit, tree):
    clean()
    branch(m)
    require(value("rev-parse", "HEAD") == commit and value("rev-parse", f"{commit}^{{tree}}") == tree,
            "Verified local commit/tree changed")
    remote = upstream()
    if remote != commit:
        require(remote == m["base"], "Remote advanced; verified commit kept locally. Reconcile manually, never force.")
        # Exact object, explicit single ref, no force and no implicit tags.
        git("push", "--no-follow-tags", "--recurse-submodules=no", "origin", f"{commit}:{MASTER}")
    git("fetch", "--no-tags", "--no-recurse-submodules", "origin", MASTER)
    require(value("rev-parse", "FETCH_HEAD") == commit and value("rev-parse", "FETCH_HEAD^{tree}") == tree
            and upstream() == commit, "Cannot confirm remote SHA/tree; verify before retry")
    print(f"Published and verified origin/master {commit} tree {tree}")


def integrate(args):
    global ROOT
    ROOT = Path(value("rev-parse", "--show-toplevel"))
    m, inputs, digest = manifest(args.manifest.resolve())
    allowed, base = set(m["files"]), m["base"]
    common = Path(value("rev-parse", "--path-format=absolute", "--git-common-dir"))
    # Lock the directory fd rather than creating a worktree file (POSIX).
    fd = os.open(common, os.O_RDONLY)
    with contextlib.ExitStack() as stack:
        stack.callback(os.close, fd)
        fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
        branch(m)
        clean()
        state = common / "bvn-integrate"
        if args.resume:
            receipt = json.loads((state / (digest + ".json")).read_bytes())
            require(receipt["digest"] == digest and value("rev-parse", "HEAD^") == base,
                    "Receipt does not match this manifest and parent")
            publish(m, receipt["commit"], receipt["tree"])
            return
        require(value("rev-parse", "HEAD") == base and upstream() == base,
                "Local/remote master must both equal the reviewed base; fast-forward/review before retry")
        staged = patch_paths(inputs["patch"])
        require(staged and staged <= allowed and allowed - staged <= GENERATED,
                "Patch paths and declared files differ (only generated shell/catalog may be extra)")
        assets = {n.removeprefix(HTML) for n in staged if n.startswith(HTML + "assets/")}
        rows = json.loads(inputs.get("rows", b"[]"), object_pairs_hook=unique)
        reviewed = {r["path"] for r in rows}
        for name in reviewed:
            reviewed_path(HTML + name)
        require(assets <= reviewed, "Every changed runtime asset requires an explicit reviewed row")
        require(HTML + "offline-inventory.json" not in staged,
                "Do not patch generated catalog pins; use reviewed rows and the canonical build instead")
        git("apply", "--check", "--index", "-", data=inputs["patch"])
        print(f"{base[:12]} master • {len(staged)} patch paths; {len(m['cases'])} browser cases; build + check", flush=True)
        if not args.apply:
            print("Plan only: no patch applied, verification not run, nothing committed or pushed.")
            return
        git("fetch", "--no-tags", "--no-recurse-submodules", "origin", MASTER)
        require(value("rev-parse", "FETCH_HEAD") == base, "Remote advanced during preflight")
        git("apply", "--index", "-", data=inputs["patch"])
        regular_staged()
        if "rows" in inputs:
            # An ignored asset may exist on the integration machine but disappear in a clean clone.
            # The registrar independently verifies actual bytes/SHA before changing the catalog.
            for name in reviewed:
                record = git("ls-files", "--stage", "-z", "--", HTML + name)
                require(record.startswith((b"100644 ", b"100755 ")) and record.count(b"\0") == 1,
                        f"Reviewed runtime path is not a staged/tracked regular file: {name}")
            with tempfile.TemporaryDirectory() as tmp:
                local = Path(tmp)
                (local / "rows").write_bytes(inputs["rows"])
                command = [sys.executable, HTML + "tools/register-offline-assets.py", "--apply", str(local / "rows")]
                if "expect_old" in inputs:
                    (local / "old").write_bytes(inputs["expect_old"])
                    command.extend(["--expect-old", str(local / "old")])
                run(*command, capture=False)
        make("build")
        changed = paths("diff", "--no-renames", "--name-only", "-z", "--")
        require(changed <= (GENERATED & allowed), f"Unexpected unstaged build outputs: {sorted(changed)}")
        if changed:
            git("add", "-u", "--", *sorted(changed))
        actual = paths("diff", "--cached", "--no-renames", "--name-only", "-z", "--")
        require(actual == allowed, f"Final diff differs from manifest: {sorted(actual ^ allowed)}")
        regular_staged()
        tree = value("write-tree")
        make("check")
        state.mkdir(exist_ok=True)
        evidence = Path(tempfile.mkdtemp(prefix="verification-", dir=state))
        if m["cases"]:
            verify_cases(m["cases"], evidence)
            print(f"Scenario evidence: {evidence}")
        require(not git("diff", "--name-only", "-z", "--") and not paths("ls-files", "--others", "--exclude-standard", "-z"),
                "Tests left unstaged or untracked changes; preserved for review")
        require(value("write-tree") == tree and value("rev-parse", "HEAD") == base and upstream() == base,
                "Index, HEAD or remote moved during verification; changes preserved")
        branch(m)
        git("commit", "-m", m["message"])
        commit = value("rev-parse", "HEAD")
        require(value("rev-parse", "HEAD^") == base and value("rev-parse", "HEAD^{tree}") == tree,
                "Commit differs from verified tree; not publishing")
        receipt = {"digest": digest, "commit": commit, "tree": tree, "evidence": str(evidence)}
        with tempfile.NamedTemporaryFile(dir=state, mode="w", delete=False) as out:
            json.dump(receipt, out)
        os.replace(out.name, state / (digest + ".json"))
        print(f"Verified local commit {commit}; use --resume --push with the same manifest to publish.", flush=True)
        if args.push:
            publish(m, commit, tree)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("manifest", type=Path)
    mode = p.add_mutually_exclusive_group()
    mode.add_argument("--apply", action="store_true", help="apply, run checks and commit locally")
    mode.add_argument("--dry-run", action="store_true", help="preflight only (default)")
    mode.add_argument("--resume", action="store_true", help="resume publication from an exact local receipt")
    p.add_argument("--push", action="store_true", help="publish the verified commit (requires --apply or --resume)")
    args = p.parse_args()
    if args.resume and not args.push or args.push and not (args.apply or args.resume):
        p.error("Use --apply [--push] or --resume --push")
    try:
        integrate(args)
    except (OSError, ValueError, KeyError, TypeError, subprocess.CalledProcessError) as err:
        sys.exit(f"Integration stopped: {err}. No automatic reset, stash, rebase or force push.")


if __name__ == "__main__":
    main()
