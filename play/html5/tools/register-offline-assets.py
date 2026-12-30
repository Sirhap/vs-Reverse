#!/usr/bin/env python3
"""Register reviewed runtime pins. Preview by default; --apply publishes the rebuilt pair.

ROWS and --expect-old are JSON arrays of {path, bytes, sha256}. Paths are
relative to the HTML5 root (no query). Hashes must come from independently
reviewed evidence, not from this program. Existing hashed URLs stay hashed.
"""
import argparse
from contextlib import ExitStack
import fcntl
import json
import os
from pathlib import Path, PurePosixPath
import re
import runpy
import stat
import sys
import tempfile

HERE = Path(__file__).resolve().parent
REBUILD = runpy.run_path(str(HERE / "rebuild-offline-inventory.py"))
OUTPUTS = ("index.html", "offline-inventory.json")
SHA = re.compile(r"[0-9a-f]{64}")
# Exported runtime payloads already used by this game, never its source archive.
ASSET_SUFFIXES = {".json", ".png", ".webp", ".jpg", ".wav", ".mp3"}


def unique_keys(pairs):
    obj = {}
    for key, value in pairs:
        if key in obj:
            raise ValueError(f"Duplicate JSON key: {key}")
        obj[key] = value
    return obj


def read_json(blob):
    return json.loads(blob, object_pairs_hook=unique_keys)


def parse_row(row, *, catalog=False):
    if not isinstance(row, dict) or set(row) != {"path", "bytes", "sha256"}:
        raise ValueError("Expected a row with exactly path, bytes and sha256")
    raw, size, sha = row["path"], row["bytes"], row["sha256"]
    if not isinstance(raw, str) or type(size) is not int or size < 0 or not isinstance(sha, str) or not SHA.fullmatch(sha):
        raise ValueError(f"Invalid path, bytes or sha256 in row: {row!r}")
    name, sep, query = raw.partition("?")
    path = PurePosixPath(name)
    if (not name or name != path.as_posix() or path.is_absolute()
            or any(c in "%#:\\" or ord(c) < 33 or ord(c) == 127 for c in name)
            or any(s.startswith(".") or s in {"tests", "tools"} for s in name.split("/"))
            or (sep and not (catalog and path.parts[0] == "assets" and query == "sha256=" + sha))):
        raise ValueError(f"Invalid runtime path: {raw}")
    is_asset = len(path.parts) >= 2 and path.parts[0] == "assets" and path.suffix in ASSET_SUFFIXES
    is_module = (path.suffix == ".mjs" and (path.parts[0] == "core" or len(path.parts) == 1)
                 and not name.endswith(".test.mjs") and name != "offline-worker.mjs")
    if not catalog and not (is_asset or is_module):
        raise ValueError(f"Not a registrable runtime asset or module: {name}")
    return name, dict(path=name, bytes=size, sha256=sha)


def rows_by_name(rows, *, catalog=False):
    if not isinstance(rows, list):
        raise ValueError("Expected a JSON array of reviewed rows")
    result = {}
    for row in rows:
        name, plain = parse_row(row, catalog=catalog)
        if name in result:
            raise ValueError(f"Duplicate runtime path: {name}")
        result[name] = plain
    return result


def regular(root, name):
    target = root / name
    if target.resolve(strict=True) != target or not target.is_file():
        raise ValueError(f"Symlink or non-regular runtime input: {name}")
    return target


def preview(root, reviewed, expected):
    originals = {name: regular(root, name).read_bytes() for name in OUTPUTS}
    regular(root, "offline-worker.mjs")
    inventory = read_json(originals["offline-inventory.json"])
    entries = inventory["entries"]
    old = rows_by_name(entries, catalog=True)
    for name in old:
        regular(root, name)
    # Verify existing pins with the canonical rebuilder below, not by replacing
    # them with hashes of whatever bytes happen to be in the checkout.
    for name in expected:
        if name not in reviewed or name not in old:
            raise ValueError(f"Unexpected old pin: {name}")
    changes = []
    for name, new in reviewed.items():
        payload = regular(root, name).read_bytes()
        if len(payload) != new["bytes"] or REBUILD["digest"](payload) != new["sha256"]:
            raise ValueError(f"Reviewed bytes/SHA mismatch: {name}")
        if name in old and old[name] != new and expected.get(name) != old[name]:
            # A replay already at the requested bytes is harmless. Otherwise
            # compare the whole previous row before changing a single pin.
            raise ValueError(f"Exact --expect-old row required for replacement: {name}")
        if new != old.get(name):
            changes.append(("replace" if name in old else "add", name))
    # Preserve the exact order of old entries and query-addressed cache keys.
    for i, row in enumerate(entries):
        name, sep, _ = row["path"].partition("?")
        if name in reviewed:
            new = reviewed[name]
            entries[i] = {**new, "path": name + (("?sha256=" + new["sha256"]) if sep else "")}
    entries.extend(reviewed[name] for name in sorted(reviewed.keys() - old.keys()))

    # build() reads its inventory from disk. Project runtime inputs into an
    # isolated directory; dry runs and failed rebuilds never touch live files.
    with tempfile.TemporaryDirectory(prefix="bvn-register-") as tmp:
        staged = Path(tmp)
        names = {path.split("/", 1)[0] for path in old.keys() | reviewed.keys()}
        names.update(path.name for path in root.glob("*.mjs"))
        if (root / "core").exists():
            names.add("core")
        for name in names - set(OUTPUTS):
            (staged / name).symlink_to(root / name)
        (staged / "index.html").write_bytes(originals["index.html"])
        (staged / "offline-inventory.json").write_bytes(REBUILD["compact"](inventory))
        rebuilt = dict(zip(OUTPUTS, REBUILD["build"](staged), strict=True))
    # Even reviewed non-asset modules may have changed while build() read them.
    final = rows_by_name(read_json(rebuilt["offline-inventory.json"])["entries"], catalog=True)
    if any(final[name] != requested for name, requested in reviewed.items()):
        raise ValueError("Reviewed rows no longer match the rebuilt catalog")
    return originals, rebuilt, changes


def write_pair(root, originals, rebuilt):
    changed = [name for name in OUTPUTS if originals[name] != rebuilt[name]]
    if not changed:
        return
    # Each rename is atomic. Keep staged originals to restore the first path
    # if replacing the second fails; no portable two-path atomic rename exists.
    with ExitStack() as stack:
        def prepare(name, data):
            with tempfile.NamedTemporaryFile(dir=root, prefix=".bvn-pin-", delete=False) as out:
                p = Path(out.name)
                stack.callback(p.unlink, missing_ok=True)
                os.fchmod(out.fileno(), stat.S_IMODE((root / name).stat().st_mode))
                out.write(data)
            return p

        incoming = {n: prepare(n, rebuilt[n]) for n in changed}
        backups = {n: prepare(n, originals[n]) for n in changed}
        if any(regular(root, n).read_bytes() != originals[n] for n in OUTPUTS):
            raise ValueError("Release changed during registration; retry from the new baseline")
        swapped = []
        try:
            for name in changed:
                os.replace(incoming[name], root / name)
                swapped.append(name)
        except BaseException:
            for name in reversed(swapped):
                os.replace(backups[name], root / name)
            raise


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("rows", type=Path)
    parser.add_argument("--expect-old", type=Path, help="reviewed previous rows for replacements")
    parser.add_argument("--root", type=Path, default=HERE.parent, help="HTML5 runtime root")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--apply", action="store_true", help="apply validated changes")
    mode.add_argument("--check", action="store_true", help="require the reviewed catalog already matches")
    args = parser.parse_args()
    root = args.root.resolve(strict=True)
    reviewed = rows_by_name(read_json(args.rows.read_bytes()))
    expected = rows_by_name(read_json(args.expect_old.read_bytes())) if args.expect_old else {}
    # Lock the directory itself: independent registrars serialize without
    # creating a tracked or untracked lockfile in the checkout.
    fd = os.open(root, os.O_RDONLY)
    try:
        fcntl.flock(fd, fcntl.LOCK_EX if args.apply else fcntl.LOCK_SH)
        originals, rebuilt, changes = preview(root, reviewed, expected)
        if args.check and originals != rebuilt:
            raise ValueError("Registration or rebuild required (no files changed)")
        if args.apply:
            write_pair(root, originals, rebuilt)
    finally:
        os.close(fd)
    for change, name in changes:
        print(f"{change}: {name}")
    release = read_json(rebuilt["offline-inventory.json"])["release"]
    action = "unchanged" if originals == rebuilt else "applied" if args.apply else "preview only"
    print(f"{action}: {len(changes)} reviewed pin change(s); release {release}")


if __name__ == "__main__":
    try:
        main()
    except (OSError, KeyError, TypeError, ValueError) as exc:
        sys.exit(f"Registration failed: {exc}")
