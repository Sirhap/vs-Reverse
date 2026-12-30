#!/usr/bin/env python3
"""Serve the native, local-only preview and an optional verified-source export."""
from __future__ import annotations

import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
from pathlib import Path, PurePosixPath
import re
import shutil
from urllib.parse import unquote, urlsplit

HTML5 = Path(__file__).resolve().parents[1]
RELEASE_MEDIA = frozenset(
    urlsplit(item["path"]).path.removeprefix("assets/")
    for item in json.loads((HTML5 / "offline-inventory.json").read_bytes())["entries"]
    if item["path"].startswith("assets/")
    and urlsplit(item["path"]).path.endswith((".webp", ".wav", ".mp3"))
)
CODE = re.compile(r"(?:[a-z][a-z0-9-]*\.(?:html|css|mjs)|core/[a-z][a-z0-9-]*\.mjs)\Z")
ART = re.compile(r"(?:[a-z][a-z0-9-]*/)*[a-z][a-z0-9-]*\.(?:json|png)\Z")
FX_AUDIO = frozenset({
    "stock-rukia-ice/ice-hit.wav",
    "stock-rukia-fire/fire-hit.wav",
    "stock-rukia-shikai-ground-u/cue-558.wav",
    "stock-rukia-shikai-ground-u/cue-563.wav",
    "stock-rukia-shikai-air-u/air-u-563.wav",
    "stock-rukia-shikai-down-u/cue-633.wav",
    "stock-rukia-shikai-up-u/cue-729.wav",
    "stock-rukia-shikai-up-j/cue-670.wav",
    "stock-rukia-shikai-super-bisha/cue-851.wav",
    "stock-type6-impact/type6-impact.wav",
    "effects/ichigo-j-swing.wav",
    "effects/ichigo-j-hit.wav",
    "effects/naruto-j-swing.wav",
    "effects/naruto-j-hit.wav",
    "guard/naruto-guard-contact.wav",
    "round-opening-audio/round.wav",
    "round-opening-audio/round-1.wav",
    "round-opening-audio/round-2.wav",
    "round-opening-audio/round-3.wav",
    "round-opening-audio/round-4.wav",
    "round-opening-audio/fight.wav",
    "round-opening-audio/final-round.wav",
    "round-result-audio/time-over.wav",
    "round-result-audio/draw.wav",
    "winner-actor-audio/ichigo-winner.wav",
    "winner-actor-audio/naruto-winner.wav",
    "normal-ko-audio/ko-impact.wav",
    "normal-ko-audio/ko.wav",
    "normal-ko-effects/ko-floor-low.wav",
    "ko-victim-voices/ichigo-death.wav",
    "ko-victim-voices/naruto-death.wav",
    "selection-audio/focus.wav",
    "selection-audio/confirm.wav",
    "normal-ko-audio/ko-impact.wav",
    "normal-ko-audio/ko.wav",
    "normal-ko-effects/ko-floor-low.wav",
    "ko-victim-voices/ichigo-death.wav",
    "ko-victim-voices/naruto-death.wav",
    "selection-audio/focus.wav",
    "selection-audio/confirm.wav",
    "kon-audio/kon-root-37.wav",
    "kon-audio/kon-root-62.wav",
    "kon-audio/kon-portal.wav",
    "kon-audio/kon-bisha.wav",
    "garra-audio/garra-root-43.wav",
    "garra-audio/garra-root-47.wav",
    "garra-audio/garra-portal.wav",
    "garra-audio/garra-bisha.wav",
    "garra-hit-audio/garra-type5-hit.wav",
    "intro-actor-audio/ichigo-508.wav",
    "intro-actor-audio/naruto-75.wav",
    "intro-actor-audio/naruto-654.wav",
    "stock-jump-ground-effects/jump.wav",
    "stock-jump-ground-effects/land.wav",
    "stock-title-menu/opener.wav",
    "stock-rukia-j1-audio/rukia-j1-swing.wav",
    "stock-rukia-j3-audio/rukia-j3-142.wav",
    "stock-rukia-j3-audio/rukia-j3-143.wav",
    "stock-rukia-j3-impact-audio/impact.wav",
    "stock-rukia-j3-impact-audio/naruto-hurt.wav",
    "stock-rukia-air-j-audio/rukia-air-j-71.wav",
    "stock-rukia-air-j-audio/rukia-air-j-72.wav",
    "stock-rukia-air-u-audio/rukia-air-u-77.wav",
    "stock-rukia-air-u-audio/rukia-air-u-82.wav",
    "stock-rukia-air-u-floor-audio/heavy-floor.wav",
    "stock-rukia-down-j-audio/rukia-down-j-152.wav",
    "stock-rukia-down-j-audio/rukia-down-j-82.wav",
    "stock-rukia-ground-u-audio/rukia-ground-u-77.wav",
    "stock-rukia-ground-u-audio/rukia-ground-u-82.wav",
    "stock-normal-floor-audio/normal-floor.wav",
    "stock-ground-dash-fx/dash.wav",
})
BGM_AUDIO = frozenset({
    "selection-audio/select.mp3",
    "stock-title-menu/op.mp3",
    "stock-settings/back.mp3",
    "loading-audio/loading.mp3",
    "fight-bgm/ichigo.mp3",
    "fight-bgm/minren.mp3",
    "fight-bgm/city.mp3",
    "liuhunjie/village.mp3",
})


def lookup(url_path: str, art_root: Path | None, code_root: Path = HTML5) -> Path | None:
    raw = unquote(urlsplit(url_path).path, errors="strict")
    if raw in ("/html5/", "/html5/offline-shell.txt"):
        raw = "/html5/index.html"
    if not raw.startswith("/html5/"):
        return None
    entry = raw.removeprefix("/html5/")
    scoped_file = False
    if entry.startswith("assets/"):
        entry = entry.removeprefix("assets/")
        scoped_file = (entry in RELEASE_MEDIA or entry in FX_AUDIO or entry in BGM_AUDIO
                       or entry == "stock-practice-move-list/move-list.jpg")
        if art_root is None or (not scoped_file and not ART.fullmatch(entry)):
            return None
        base = art_root
    elif CODE.fullmatch(entry) or entry == "offline-inventory.json":
        base = code_root
    else:
        return None
    base = base.resolve()
    # Refuse any link out of the two intended roots.
    requested = base.joinpath(*PurePosixPath(entry).parts)
    path = requested.resolve()
    if scoped_file and path != requested:
        return None
    return path if path.is_relative_to(base) and path.is_file() else None


class PreviewServer(ThreadingHTTPServer):
    # Concurrent cold browser sessions exceed the default five pending requests.
    request_queue_size = 128


class PreviewHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    timeout = 15
    art_root: Path | None = None

    def handle(self) -> None:
        try:
            super().handle()
        except (BrokenPipeError, ConnectionResetError):
            # Tabs may close while fetching assets or waiting on a keep-alive socket.
            self.close_connection = True

    def do_GET(self) -> None:
        self.reply(head=False)

    def do_HEAD(self) -> None:
        self.reply(head=True)

    def reply(self, *, head: bool) -> None:
        try:
            path = lookup(self.path, self.art_root)
        except (OSError, ValueError):
            self.send_error(400)
            return
        if path is None:
            self.send_error(404)
            return
        mime = {"mjs": "text/javascript", "json": "application/json", "wav": "audio/wav",
                "mp3": "audio/mpeg", "webp": "image/webp"}.get(path.suffix[1:])
        if urlsplit(self.path).path == "/html5/offline-shell.txt":
            mime = "text/plain"
        with path.open("rb") as payload:
            self.send_response(200)
            self.send_header("Content-Type", mime or mimetypes.guess_type(path)[0] or "application/octet-stream")
            self.send_header("Content-Length", str(path.stat().st_size))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.end_headers()
            if not head:
                shutil.copyfileobj(payload, self.wfile)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", default=8765, type=int)
    parser.add_argument("--art-root", type=Path, help="Override the local project assets directory")
    args = parser.parse_args()
    if args.art_root is not None and not args.art_root.is_dir():
        parser.error("--art-root must be a directory")
    PreviewHandler.art_root = args.art_root if args.art_root is not None else (HTML5 / "assets" if (HTML5 / "assets").is_dir() else None)
    with PreviewServer(("127.0.0.1", args.port), PreviewHandler) as server:
        print(f"http://127.0.0.1:{server.server_port}/html5/", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
