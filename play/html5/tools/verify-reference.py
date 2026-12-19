#!/usr/bin/env python3
"""Check an existing BVN 3.3 source archive without exporting or executing it."""
from __future__ import annotations

import argparse
import hashlib
import io
import json
from pathlib import Path
import struct
import sys
import zipfile

FILE_SIZE = 69_431_196
FILE_SHA256 = "5ddf9410af93872c2b988af81e2580d466cc0f87d5e885198687f129cc00ba3e"
ZIP_OFFSET = 526_923
ZIP_SIZE = 65_699_574
ZIP_SHA256 = "ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14"


def verify(path: Path) -> dict[str, int | str]:
    with path.open("rb") as source:
        raw = source.read(FILE_SIZE + 1)
    if len(raw) != FILE_SIZE:
        raise ValueError("File size does not match the verified 3.3 reference")
    if hashlib.sha256(raw).hexdigest() != FILE_SHA256:
        raise ValueError("SHA-256 does not match the verified 3.3 reference")
    if raw[:4] != b"FWS\x0e" or struct.unpack_from("<I", raw, 4)[0] != FILE_SIZE:
        raise ValueError("Unexpected SWF header")
    archive = raw[ZIP_OFFSET : ZIP_OFFSET + ZIP_SIZE]
    if hashlib.sha256(archive).hexdigest() != ZIP_SHA256:
        raise ValueError("Embedded archive SHA-256 does not match")
    with zipfile.ZipFile(io.BytesIO(archive)) as files:
        entries = len(files.infolist())
    if entries != 407:
        raise ValueError("Unexpected asset inventory length")
    return {"reference": "BVN 3.3", "sha256": FILE_SHA256, "embedded_zip_sha256": ZIP_SHA256,
            "embedded_zip_bytes": ZIP_SIZE, "embedded_entries": entries}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    args = parser.parse_args()
    try:
        result = verify(args.archive)
    except (OSError, ValueError, zipfile.BadZipFile) as exc:
        print(str(exc), file=sys.stderr)
        return 1
    print(json.dumps(result, ensure_ascii=False, sort_keys=True))
    return 0


if __name__ == "__main__":
    sys.exit(main())
