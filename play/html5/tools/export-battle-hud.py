#!/usr/bin/env python3
"""Offline BVN 3.3 stable battle HUD raster/registration pack.

Input is the verified original main SWF. It contains fight.swf as
DefineBinaryData #226 and the exact HUD portraits in ZIP222. Export individual
native-ready art layers in a new private directory outside the repository.
Requires FFDec 26.6.0 and a Java 11+ JDK. Does not run a SWF or publish assets.
"""
import argparse
from hashlib import sha256
import io
import json
from pathlib import Path
import re
import shutil
import struct
import subprocess
import tempfile
import zipfile
from xml.etree import ElementTree

MAIN_SHA = "5ddf9410af93872c2b988af81e2580d466cc0f87d5e885198687f129cc00ba3e"
HUD_SHA = "5f0f85cb7ef3b7b03864c316e4522a42e14164457e07785ed671c4777239e010"
ZIP_SHA = "ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14"
ZIP_OFFSET, ZIP_LENGTH, HUD_TAG = 526923, 65699574, 226
FFDEC = "26.6.0"
PORTRAITS = {
    "ichigo": ("assets/face/ichigo_m.png", "6a986a05ec373ee7352abf820af18aeecf60065859189f9e904eab8b7ad8736c", 0),
    "naruto": ("assets/face/naruto_m.png", "e9af6ef3b0c51fc65b70d38f6358763a3cb35f547188a36b5a27365f87d9a532", 1),
}
DIGITS = (5, 7, 9, 11, 13, 15, 17, 19, 21, 23)
SHAPES = {
    "hp-track": 103, "hp-border": 111, "portrait-mask": 113, "portrait-back": 114,
    "portrait-edge": 116, "timer-wing": 126, "timer-back": 128,
    "qi-track": 32, "qi-border": 56, "assist-track": 59, "assist-border": 64,
    "assist-face-back": 67, "assist-face-mask": 68, "assist-face-edge": 71,
    "energy-track": 92, "energy-border": 99,
    **{f"digit-{digit}": symbol for digit, symbol in enumerate(DIGITS)},
}
SPRITES = {
    "hp-trailing": (106, (1,)), "hp-live": (109, (1,)), "timer-infinite": (131, (1,)),
    "score-caption": (135, (1,)), "win-bleach": (123, (20,)), "win-naruto": (123, (40,)),
    "qi-segment-1": (35, (1,)), "qi-segment-2": (38, (1,)), "qi-segment-3": (41, (1,)),
    "qi-full-overlay": (44, tuple(range(1, 15))), "qi-label": (54, (1, 2, 3, 4)),
    "assist-fill": (62, (1,)), "energy-caption": (90, (1, 2)), "energy-fill": (97, (1, 2)),
}
PNG = b"\x89PNG\r\n\x1a\n"
BOUNDS_JAVA = """import java.io.*;
import com.jpexs.decompiler.flash.SWF;
import com.jpexs.decompiler.flash.tags.DefineSpriteTag;
import com.jpexs.decompiler.flash.tags.base.ShapeTag;
import com.jpexs.decompiler.flash.types.RECT;
class BvnHudBounds {
  public static void main(String[] a) throws Exception {
    try (var in = new BufferedInputStream(new FileInputStream(a[0]))) {
      var swf = new SWF(in, false);
      for (String arg : a[1].split(",")) {
        int id = Integer.parseInt(arg);
        var tag = swf.getCharacter(id);
        RECT r;
        if (tag instanceof DefineSpriteTag) r = ((DefineSpriteTag) tag).getTimeline().getDisplayRectWithFilters();
        else if (tag instanceof ShapeTag) r = ((ShapeTag) tag).getRect();
        else throw new IllegalArgumentException("not a HUD raster: " + id);
        System.out.printf("%d %d %d %d %d%n", id, r.Xmin, r.Ymin, r.Xmax, r.Ymax);
      }
    }
  }
}
"""


def digest(data):
    return sha256(data).hexdigest()


def read_sources(path):
    file = path.read_bytes()
    if digest(file) != MAIN_SHA or file[:3] != b"FWS":
        raise ValueError("canonical BVN 3.3 main SWF hash differs")
    body = file[8:]
    pos = (5 + 4 * (body[0] >> 3) + 7) // 8 + 4
    huds = []
    while pos + 2 <= len(body):
        h, = struct.unpack_from("<H", body, pos)
        pos += 2
        code, n = h >> 6, h & 63
        if n == 63:
            n, = struct.unpack_from("<I", body, pos)
            pos += 4
        if pos + n > len(body):
            raise ValueError("SWF tag crosses original stream bounds")
        if code == 87 and n > 6 and struct.unpack_from("<H", body, pos)[0] == HUD_TAG:
            huds.append(body[pos + 6:pos + n])
        pos += n
        if code == 0:
            break
    if len(huds) != 1 or digest(huds[0]) != HUD_SHA:
        raise ValueError("canonical battle UI member differs")
    archive = file[ZIP_OFFSET:ZIP_OFFSET + ZIP_LENGTH]
    if digest(archive) != ZIP_SHA:
        raise ValueError("canonical ZIP222 hash differs")
    result = {}
    with zipfile.ZipFile(io.BytesIO(archive)) as z:
        config = ElementTree.fromstring(z.read("assets/config/fighter.xml"))
        for name, (member, sha, comic) in PORTRAITS.items():
            rows = [e for e in config.iter("fighter") if e.get("id") == name]
            if len(rows) != 1 or rows[0].get("comic_type") != str(comic) or rows[0].find("face").get("bar_url") != member:
                raise ValueError(f"unexpected authored HUD image mapping for {name}")
            items = [i for i in z.infolist() if i.filename == member]
            if len(items) != 1:
                raise ValueError("missing or duplicate original HUD image")
            data = z.read(items[0])
            if digest(data) != sha or png_size(data) != (102, 64):
                raise ValueError(f"original HUD portrait differs for {name}")
            result[name] = data
    return huds[0], result


def png_size(data):
    if len(data) < 33 or data[:8] != PNG or data[12:16] != b"IHDR":
        raise ValueError("expected PNG output")
    dims = struct.unpack_from(">II", data, 16)
    if not all(0 < n <= 2048 for n in dims):
        raise ValueError("unexpected HUD raster dimensions")
    return dims


def xy(x, y):
    return {"x": x / 20, "y": y / 20}


def layout():
    """Placements, not image bounds; add registered raster origin at draw time."""
    top = xy(7995, 912)
    return {
        "screen": {"width": 800, "height": 600},
        "uiSymbol": 195, "hpbarSymbol": 136, "stableHpbarFrame": 25, "topAnchor": top,
        "bitmapUiDefault": True, "qiBarModeDefault": 0,
        "mode": 21,
        "health": {
            "anchors": [{**xy(2002, 622), "scaleX": 1}, {**xy(13960, 622), "scaleX": -1}],
            "fillOffset": xy(5279, 87), "layerOrder": ["hp-track", "hp-trailing", "hp-live", "hp-border"],
            "liveFallBlend": 0.4, "liveRiseBlend": 0.04, "snapThreshold": 0.01,
            "trailingFallBlend": 0.1, "trailingRiseBlend": 0.02,
        },
        "portraits": {
            "anchors": [{**xy(3, 112), "scaleX": 1}, {**xy(15960, 112), "scaleX": -1}],
            "width": 102, "height": 64,
            "maskedLayers": ["portrait-back", "fighter-portrait"],
            "mask": "portrait-mask", "unmaskedTopLayer": "portrait-edge",
            "teamStandbySlotsOmitted": True,
        },
        "timer": {
            "anchor": xy(7990, 912), "back": "timer-back",
            "wings": [{**xy(7320, 996), "scaleX": 1}, {**xy(8660, 996), "scaleX": -1}],
            "digits": [f"digit-{i}" for i in range(10)], "firstDigit": xy(7550, 612),
            "advance": 20, "minDigits": 2, "infiniteOffset": xy(440, -260),
        },
        "energy": {
            "anchors": [{**xy(7494, 1096), "scaleX": 1}, {**xy(8484, 1096), "scaleX": -1}],
            "barOffset": xy(-1400, 100), "fillOffset": xy(1210, -39),
            "captionOffset": xy(-3419, 102), "p2UnmirrorCaption": True,
            "layerOrder": ["energy-track", "energy-fill", "energy-border"],
        },
        "qi": {
            "symbol": 78, "stableFrame": 15,
            "anchors": [{**xy(960, 10682), "scaleX": 1}, {**xy(14980, 10702), "scaleX": -1}],
            "barOffset": xy(719, 489), "barBorderOffset": xy(0, -9),
            "fillOffset": xy(194, 113), "captionOffset": xy(3226, 225), "p2UnmirrorCaption": True,
            "assistGaugeOffset": xy(-300, 21), "assistGaugeBackOffset": xy(20, 20),
            "assistGaugeFillInitialOffset": xy(4, 16), "assistFaceOffset": xy(-211, 100),
            "assistReadymcNotExported": True, "processMaximum": 3, "blend": 0.4,
        },
        "wins": {
            "holderSymbol": 124, "tokenSymbol": 123,
            "holderAnchors": [xy(6150, 1618), xy(8790, 1618)],
            "winsBySeat": [[xy(6740, 1458), xy(6140, 1458)], [xy(8780, 1458), xy(9380, 1458)]],
            "terminalFrames": {"bleach": 20, "naruto": 40},
            "animationAdmissionFrames": {"bleach": 10, "naruto": 30},
            "exportsTerminalOnly": True,
        },
        "scoreCaptionAnchor": xy(10630, 202),
        "scope": "steady battle HUD art/registration; no fight/KO cards, win entrance or helper effects",
    }


def ffdec_rasters(ffdec, java, source, work):
    frames = {}
    for sym, selected in SPRITES.values():
        frames.setdefault(sym, set()).update(selected)
    ids = sorted(set(SHAPES.values()) | set(frames))
    id_list = ",".join(map(str, ids))
    selection = ",".join(f"{sym}:" + ",".join(map(str, sorted(fs))) for sym, fs in sorted(frames.items()))
    raster = work / "raster"
    cmd = subprocess.run(
        [java, "-Djava.awt.headless=true", "-Xmx700m", "-jar", str(ffdec), "-selectid", id_list,
         "-select", selection, "-zoom", "1", "-format", "shape:png,sprite:png",
         "-export", "shape,sprite", str(raster), str(source)],
        capture_output=True, text=True, check=True, timeout=180,
    )
    if f"v.{FFDEC}\n" not in cmd.stdout:
        raise ValueError(f"use FFDec {FFDEC}")
    probe = work / "BvnHudBounds.java"
    probe.write_text(BOUNDS_JAVA, encoding="utf-8")
    rects = subprocess.run(
        [java, "-Djava.awt.headless=true", "-cp", str(ffdec.parent / "lib" / "*"),
         str(probe), str(source), id_list],
        capture_output=True, text=True, check=True, timeout=180,
    )
    bounds = {}
    for line in rects.stdout.splitlines():
        if re.fullmatch(r"\d+(?: -?\d+){4}", line):
            id_, x1, y1, x2, y2 = map(int, line.split())
            bounds[id_] = (x1, y1, x2, y2)
    if set(bounds) != set(ids) or any(x2 <= x1 or y2 <= y1 for x1, y1, x2, y2 in bounds.values()):
        raise ValueError("incomplete FFDec HUD registration")
    return raster, bounds


def asset(out, name, p, symbol, frame, bounds):
    data = p.read_bytes()
    w, h = png_size(data)
    filename = name + ".png"
    shutil.copyfile(p, out / filename)
    x1, y1, x2, y2 = bounds
    if abs(w - (x2 - x1) / 20) > 1 or abs(h - (y2 - y1) / 20) > 1:
        raise ValueError(f"raster bounds do not register: {name}")
    return {
        "id": name, "file": filename, "symbol": symbol, "frame": frame, "width": w, "height": h,
        "origin": xy(x1, y1), "boundsTwips": [x1, y1, x2, y2],
        "byteLength": len(data), "sha256": digest(data),
    }


def export(source, ffdec, out, java="java"):
    repo = Path(__file__).resolve().parents[3]
    if out == repo or out.is_relative_to(repo) or out.exists() or out.is_symlink():
        raise ValueError("use a new private output directory outside the checkout")
    hud, portraits = read_sources(source)
    if not ffdec.is_file():
        raise ValueError("missing FFDec JAR")
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".battle-hud-", dir=out.parent) as name:
        tmp = Path(name)
        file = tmp / "fight-ui.swf"
        file.write_bytes(hud)
        dest = tmp / "pack"
        dest.mkdir(mode=0o700)
        raster, bounds = ffdec_rasters(ffdec, java, file, tmp)
        assets = [asset(dest, name, raster / "shapes" / f"{sym}.png", sym, None, bounds[sym])
                  for name, sym in SHAPES.items()]
        for name, (sym, frames) in SPRITES.items():
            folders = [p for p in (raster / "sprites").iterdir()
                       if p.is_dir() and re.fullmatch(fr"DefineSprite_{sym}(?:_.*)?", p.name)]
            if len(folders) != 1:
                raise ValueError(f"missing or duplicate FFDec character #{sym}")
            for frame in frames:
                key = name if len(frames) == 1 else f"{name}-{frame}"
                assets.append(asset(dest, key, folders[0] / f"{frame}.png", sym, frame, bounds[sym]))
        for name, data in portraits.items():
            filename = f"portrait-{name}.png"
            (dest / filename).write_bytes(data)
            assets.append({"id": f"portrait-{name}", "file": filename, "width": 102, "height": 64,
                           "origin": xy(0, 0), "member": PORTRAITS[name][0], "comicType": PORTRAITS[name][2],
                           "byteLength": len(data), "sha256": digest(data)})
        manifest = {
            "schema": "bvn33-battle-hud/v1",
            "source": {"mainSha256": MAIN_SHA, "battleUiSha256": HUD_SHA,
                       "binarySymbol": HUD_TAG, "rasterizer": f"FFDec {FFDEC}"},
            "layout": layout(),
            "assets": assets,
        }
        (dest / "battle-hud.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        if out.exists() or out.is_symlink():
            raise ValueError("output appeared during export; refusing to overwrite")
        dest.rename(out)
    return len(assets)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--ffdec", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--java", default="java")
    args = parser.parse_args()
    try:
        n = export(args.source.resolve(), args.ffdec.resolve(), args.output.resolve(), args.java)
    except (OSError, ValueError, struct.error, subprocess.SubprocessError, zipfile.BadZipFile) as exc:
        parser.exit(1, f"Battle HUD export refused: {exc}\n")
    print(f"Exported {n} source HUD rasters and private native registration manifest.")


if __name__ == "__main__":
    main()
