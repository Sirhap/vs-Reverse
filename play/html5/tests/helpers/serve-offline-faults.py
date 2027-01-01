"""Local real-HTTP fixture for exercising the genuine service worker.
Only the response to offline-inventory.json is fault-injected; signed files,
live page, and all other endpoints use the project's real preview server.
"""
import argparse
import json
from pathlib import Path
import runpy
from urllib.parse import urlsplit

html5 = Path(__file__).resolve().parents[2]
preview = runpy.run_path(str(html5 / "tools" / "serve-preview.py"))
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--port", type=int, required=True)
parser.add_argument("--fault-file", type=Path, required=True)
args = parser.parse_args()


class FaultHandler(preview["PreviewHandler"]):
    art_root = html5 / "assets"

    def reply(self, *, head: bool):
        if urlsplit(self.path).path == "/html5/offline-inventory.json":
            fault = args.fault_file.read_text().strip()
            if fault == "missing":
                return self.send_error(404)
            if fault == "corrupt":
                pack = json.loads((html5 / "offline-inventory.json").read_text())
                pack["entries"][0]["sha256"] = "0" * 64
                body = json.dumps(pack, ensure_ascii=False, separators=(",", ":")).encode()
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(body)))
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                if not head:
                    self.wfile.write(body)
                return
        return super().reply(head=head)


with preview["PreviewServer"](("127.0.0.1", args.port), FaultHandler) as server:
    print(f"http://127.0.0.1:{server.server_port}/html5/", flush=True)
    server.serve_forever()
