import hashlib
from importlib.util import module_from_spec, spec_from_file_location
import io
from pathlib import Path
import struct
import tempfile
import unittest
from unittest.mock import patch
import zipfile

ENTRY = Path(__file__).resolve().parents[1] / "tools" / "verify-reference.py"
SPEC = spec_from_file_location("reference", ENTRY)
reference = module_from_spec(SPEC)
SPEC.loader.exec_module(reference)


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


class VerifyReferenceTests(unittest.TestCase):
    def test_bounded_known_good_and_modified_bytes_without_extraction(self):
        zipped = io.BytesIO()
        with zipfile.ZipFile(zipped, "w") as binary:
            for i in range(407):
                binary.writestr(f"sample-{i}.txt", "test only")
        archive = zipped.getvalue()
        source = b"FWS\x0e" + struct.pack("<I", 8 + len(archive)) + archive
        with tempfile.TemporaryDirectory() as temp, patch.multiple(
            reference, FILE_SIZE=len(source), FILE_SHA256=digest(source),
            ZIP_OFFSET=8, ZIP_SIZE=len(archive), ZIP_SHA256=digest(archive)
        ):
            target = Path(temp) / "reference.swf"
            target.write_bytes(source)
            self.assertEqual(reference.verify(target)["embedded_entries"], 407)
            self.assertEqual(len(list(Path(temp).iterdir())), 1)
            target.write_bytes(source[:-1] + bytes([source[-1] ^ 1]))
            with self.assertRaisesRegex(ValueError, "SHA-256"):
                reference.verify(target)
            target.write_bytes(source + b"extra")
            with self.assertRaisesRegex(ValueError, "File size"):
                reference.verify(target)


if __name__ == "__main__":
    unittest.main()
