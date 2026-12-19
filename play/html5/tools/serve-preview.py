#!/usr/bin/env python3
"""Serve the native, local-only preview and an optional verified-source export."""
from __future__ import annotations

import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import mimetypes
from pathlib import Path, PurePosixPath
import re
import shutil
from urllib.parse import unquote, urlsplit

HTML5 = Path(__file__).resolve().parents[1]
CODE = re.compile(r"(?:[a-z][a-z0-9-]*\.(?:html|css|mjs)|core/[a-z][a-z0-9-]*\.mjs)\Z")
ART = re.compile(r"(?:[a-z][a-z0-9-]*/)*[a-z][a-z0-9-]*\.(?:json|png)\Z")
FX_AUDIO = frozenset({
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
})


def lookup(url_path: str, art_root: Path | None, code_root: Path = HTML5) -> Path | None:
    raw = unquote(urlsplit(url_path).path, errors="strict")
    if raw == "/html5/":
        raw += "index.html"
    if not raw.startswith("/html5/"):
        return None
    entry = raw.removeprefix("/html5/")
    scoped_audio = False
    if entry.startswith("original-assets/"):
        entry = entry.removeprefix("original-assets/")
        scoped_audio = entry in FX_AUDIO or entry == "selection-audio/select.mp3"
        if art_root is None or (not scoped_audio and not ART.fullmatch(entry)):
            return None
        base = art_root
    elif CODE.fullmatch(entry):
        base = code_root
    else:
        return None
    base = base.resolve()
    # Refuse any link out of the two intended roots.
    requested = base.joinpath(*PurePosixPath(entry).parts)
    path = requested.resolve()
    if scoped_audio and path != requested:
        return None
    return path if path.is_relative_to(base) and path.is_file() else None


class PreviewHandler(BaseHTTPRequestHandler):
    art_root: Path | None = None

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
        mime = {"mjs": "text/javascript", "json": "application/json", "wav": "audio/wav", "mp3": "audio/mpeg"}.get(path.suffix[1:])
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
    parser.add_argument("--art-root", type=Path)
    args = parser.parse_args()
    if args.art_root is not None and not args.art_root.is_dir():
        parser.error("--art-root must be a directory")
    PreviewHandler.art_root = args.art_root
    with ThreadingHTTPServer(("127.0.0.1", args.port), PreviewHandler) as server:
        print(f"http://127.0.0.1:{server.server_port}/html5/", flush=True)
        server.serve_forever()


if __name__ == "__main__":
    main()
