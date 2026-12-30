from http.client import HTTPConnection
from threading import Thread
from importlib.util import module_from_spec, spec_from_file_location
import json
from pathlib import Path
import tempfile
import unittest
from urllib.parse import urlsplit

SPEC = spec_from_file_location("server", Path(__file__).resolve().parents[1] / "tools" / "serve-preview.py")
server = module_from_spec(SPEC)
SPEC.loader.exec_module(server)


class Routes(unittest.TestCase):
    def test_preview_reuses_connection_across_html_and_module_requests(self):
        with server.PreviewServer(("127.0.0.1", 0), server.PreviewHandler) as host:
            thread = Thread(target=host.serve_forever, args=(0.05,))
            thread.start()
            client = HTTPConnection(*host.server_address, timeout=3)
            try:
                client.connect()
                first = client.sock
                for method, path in [("HEAD", "/html5/"), ("GET", "/html5/preview.mjs")]:
                    client.request(method, path)
                    response = client.getresponse()
                    self.assertEqual(response.status, 200)
                    size = int(response.getheader("Content-Length"))
                    self.assertEqual(len(response.read()), 0 if method == "HEAD" else size)
                    self.assertIs(client.sock, first)
            finally:
                client.close()
                host.shutdown()
                thread.join()

    def test_offline_release_routes(self):
        inventory = server.HTML5 / "offline-inventory.json"
        self.assertEqual(server.lookup("/html5/offline-inventory.json", None), inventory)
        self.assertEqual(server.lookup("/html5/offline-shell.txt", None), server.HTML5 / "index.html")
        with tempfile.TemporaryDirectory() as root:
            art = Path(root).resolve()
            for item in json.loads(inventory.read_bytes())["entries"]:
                route = item["path"]
                name = urlsplit(route).path
                if name.startswith("assets/"):
                    expected = art / name.removeprefix("assets/")
                    self.assertTrue(expected.resolve().is_relative_to(art))
                    expected.parent.mkdir(parents=True, exist_ok=True)
                    expected.touch()
                else:
                    expected = server.HTML5 / name
                self.assertEqual(server.lookup("/html5/" + route, art), expected, route)
            (art / "private.webp").touch()
            self.assertIsNone(server.lookup("/html5/assets/private.webp", art))

    def test_preview_only_exposes_code_and_generated_art(self):
        with tempfile.TemporaryDirectory() as root:
            base = Path(root).resolve()
            code = base / "code"
            art = base / "art"
            code.mkdir()
            art.mkdir()
            for path in (code / "index.html", art / "manifest.json", art / "private.swf"):
                path.touch()
            (art / "escape.png").symlink_to(code / "index.html")
            self.assertEqual(server.lookup("/html5/", art, code), code / "index.html")
            self.assertEqual(server.lookup("/html5/assets/manifest.json", art, code), art / "manifest.json")
            self.assertIsNone(server.lookup("/html5/original-assets/manifest.json", art, code))
            for path in ("/html5/assets/private.swf", "/html5/assets/%2e%2e/code/index.html",
                         "/html5/assets/escape.png", "/html5/assets/", "/html5/tests/probe.mjs",
                         "/.git/config", "/mobile/"):
                self.assertIsNone(server.lookup(path, art, code), path)
            self.assertIsNone(server.lookup("/html5/assets/manifest.json", None, code))

    def test_generated_sound_routes_are_exact_and_cannot_alias_another_record(self):
        with tempfile.TemporaryDirectory() as root:
            art = Path(root).resolve()
            effects = art / "effects"
            effects.mkdir()
            swing = effects / "ichigo-j-swing.wav"
            swing.touch()
            generic = effects / "elsewhere.wav"
            generic.touch()
            (effects / "ichigo-j-hit.wav").symlink_to(generic)
            self.assertEqual(server.lookup("/html5/assets/effects/ichigo-j-swing.wav", art), swing)
            for path in (
                "/html5/assets/effects/elsewhere.wav",
                "/html5/assets/effects/ichigo-j-hit.wav",
                "/html5/assets/effects/extra/ichigo-j-swing.wav",
                "/html5/assets/ichigo-j-swing.wav",
            ):
                self.assertIsNone(server.lookup(path, art), path)

            guard = art / "guard"
            guard.mkdir()
            contact = guard / "naruto-guard-contact.wav"
            contact.touch()
            (guard / "unrelated.wav").touch()
            self.assertEqual(server.lookup("/html5/assets/guard/naruto-guard-contact.wav", art), contact)
            self.assertIsNone(server.lookup("/html5/assets/guard/unrelated.wav", art))

            naruto_swing = effects / "naruto-j-swing.wav"
            naruto_hit = effects / "naruto-j-hit.wav"
            naruto_swing.touch()
            naruto_hit.touch()
            self.assertEqual(server.lookup("/html5/assets/effects/naruto-j-swing.wav", art), naruto_swing)
            self.assertEqual(server.lookup("/html5/assets/effects/naruto-j-hit.wav", art), naruto_hit)
            self.assertIsNone(server.lookup("/html5/assets/guard/naruto-j-hit.wav", art))

            opening = art / "round-opening-audio"
            opening.mkdir()
            for name in (
                "round.wav", "round-1.wav", "round-2.wav", "round-3.wav", "round-4.wav",
                "fight.wav", "final-round.wav",
            ):
                source_cue = opening / name
                source_cue.touch()
                self.assertEqual(server.lookup(f"/html5/assets/round-opening-audio/{name}", art), source_cue)
            (opening / "round-5.wav").touch()
            self.assertIsNone(server.lookup("/html5/assets/round-opening-audio/round-5.wav", art))
            self.assertIsNone(server.lookup("/html5/assets/effects/round.wav", art))

            results = art / "round-result-audio"
            results.mkdir()
            for name in ("time-over.wav", "draw.wav"):
                cue = results / name
                cue.touch()
                self.assertEqual(server.lookup(f"/html5/assets/round-result-audio/{name}", art), cue)
            (results / "winner.wav").touch()
            self.assertIsNone(server.lookup("/html5/assets/round-result-audio/winner.wav", art))


if __name__ == "__main__":
    unittest.main()
