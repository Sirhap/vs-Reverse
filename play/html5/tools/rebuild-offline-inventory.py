#!/usr/bin/env python3
"""Refresh a local release from the pinned asset catalog and authored code."""
from __future__ import annotations
import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
import re
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
MARKER = re.compile(rb'(<meta name="bvn-release" content=")[a-f0-9]{64}("\s*>)')


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def compact(value) -> bytes:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).encode()


def build(root: Path) -> tuple[bytes, bytes]:
    inventory = json.loads((root / "offline-inventory.json").read_bytes())
    shell = (root / "index.html").read_bytes()
    neutral, count = MARKER.subn(rb'\g<1>' + b'0' * 64 + rb'\g<2>', shell)
    if count != 1:
        raise ValueError("Expected exactly one release marker")
    rows = []
    seen = set()
    for old in inventory["entries"]:
        url = urlsplit(old["path"])
        path = PurePosixPath(url.path)
        if url.scheme or url.netloc or url.fragment or path.is_absolute() or ".." in path.parts or path.as_posix() in seen:
            raise ValueError(f"Invalid inventory path: {old['path']}")
        if path.parts[0] in {"tests", "tools"}:
            raise ValueError(f"Development file in offline inventory: {path}")
        seen.add(path.as_posix())
        payload = neutral if path.as_posix() == "index.html" else (root / path).read_bytes()
        sha = digest(payload)
        if path.parts[0] == "assets":
            if sha != old["sha256"] or len(payload) != old["bytes"]:
                raise ValueError(f"Pinned asset mismatch: {path}")
            if url.query and url.query != f"sha256={sha}":
                raise ValueError(f"Pinned asset query mismatch: {path}")
        elif url.query:
            raise ValueError(f"Unexpected code query: {path}")
        rows.append(dict(path=old["path"], sha256=sha, bytes=len(payload)))
    if "index.html" not in seen:
        raise ValueError("Missing authored shell")
    # All authored runtime modules must be represented; a valid digest alone
    # cannot detect a missing imported module on an offline cold load.
    required = {p.relative_to(root).as_posix() for p in (root / "core").rglob("*.mjs")}
    required.update(p.name for p in root.glob("*.mjs") if p.name != "offline-worker.mjs")
    missing = required - seen
    if missing:
        raise ValueError("Missing offline runtime modules: " + ", ".join(sorted(missing)))
    # The shell marker is neutralized first to avoid a circular content hash.
    # The worker is not cached in the pack, but changes to it affect release identity.
    release = digest(compact({"entries": rows, "worker": digest((root / "offline-worker.mjs").read_bytes())}))
    final_shell = MARKER.sub(rb'\g<1>' + release.encode() + rb'\g<2>', neutral)
    for row in rows:
        if row["path"] == "index.html":
            row.update(sha256=digest(final_shell), bytes=len(final_shell))
    final = dict(release=release, version=digest(compact(rows)), bytes=sum(r["bytes"] for r in rows), entries=rows)
    return final_shell, compact(final) + b"\n"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check without changing files")
    args = parser.parse_args()
    shell, inventory = build(ROOT)
    files = [(ROOT / "index.html", shell), (ROOT / "offline-inventory.json", inventory)]
    if args.check:
        if any(path.read_bytes() != data for path, data in files):
            raise SystemExit("Offline inventory is stale; rebuild it")
    else:
        for path, data in files:
            path.write_bytes(data)
    print("Local snapshot", json.loads(inventory)["release"], "verified")


if __name__ == "__main__":
    main()
