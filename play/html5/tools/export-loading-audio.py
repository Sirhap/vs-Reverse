#!/usr/bin/env python3
"""Copy the verified original loading cue to a private local export directory."""
import argparse
import io
import runpy
from pathlib import Path
import tempfile
import zipfile

AUDIO = runpy.run_path(str(Path(__file__).with_name("export-normal-ko-audio.py")))
SHA = AUDIO["SOURCE"]["sha"]
MAIN = AUDIO["SOURCE"]["MAIN_SHA"]
DATA_PATH = "assets/bgm/loading.mp3"
ZIP_OFFSET, ZIP_BYTES = 526923, 65699574
ZIP_SHA = "ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14"
TRACK_BYTES, TRACK_SHA = 254287, "636012fdf7fd76ade37c9b1fc14be2fcff8a48386d1253f23f4a689a691e4ec9"


def export(source, out):
    out = AUDIO["private_output"](out)
    raw = source.read_bytes()
    if SHA(raw) != MAIN:
        raise ValueError("expected pinned original 3.3 archive")
    embedded = raw[ZIP_OFFSET:ZIP_OFFSET + ZIP_BYTES]
    if len(embedded) != ZIP_BYTES or SHA(embedded) != ZIP_SHA:
        raise ValueError("original embedded asset ZIP differs")
    with zipfile.ZipFile(io.BytesIO(embedded)) as saved:
        if saved.namelist().count(DATA_PATH) != 1:
            raise ValueError("original archive loading music registration differs")
        info = saved.getinfo(DATA_PATH)
        if info.file_size != TRACK_BYTES:
            raise ValueError("original loading track length differs")
        data = saved.read(info)
    if SHA(data) != TRACK_SHA:
        raise ValueError("original loading track digest differs")
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".loading-audio-", dir=out.parent) as name:
        target = Path(name) / "pack"
        target.mkdir(mode=0o700)
        (target / "loading.mp3").write_bytes(data)
        if out.exists() or out.is_symlink():
            raise ValueError("destination appeared during export")
        target.rename(out)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("canonical_main", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    try:
        export(args.canonical_main, args.output)
    except (OSError, ValueError, zipfile.BadZipFile) as exc:
        parser.exit(1, f"Loading audio export refused: {exc}\n")
    print("Exported verified original loading music to a private directory.")
