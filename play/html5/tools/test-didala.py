"""Compatibility entry point: make test-didala [CASE=...] [REPEAT=...]."""
from pathlib import Path
import runpy
import sys

if __name__ == "__main__":
    main = runpy.run_path(str(Path(__file__).with_name("test-character.py")))["main"]
    sys.exit(main(legacy=True))
