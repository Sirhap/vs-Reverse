#!/usr/bin/env python3
"""Export the original assist badge and source layout for the 2P loading panel."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import runpy
import subprocess
import tempfile
from xml.etree import ElementTree

from PIL import Image

_select = runpy.run_path(str(Path(__file__).with_name("export-stock-character-select.py")))
_swf = _select["_swf"]
_main = _select["_main"]
MAIN_SHA = _select["MAIN_SHA"]
FFDEC_SHA = _select["FFDEC_SHA"]
LOADING_SHA = "969ea5e3d78d78e2e08abd6e9d1df8f89a20a7dde68922f0728509c7024ec4f9"
LOADING_BINARY, LOADING_ROOT, SLT_UI, BADGE, BADGE_SHAPE = 229, 104, 99, 85, 84
RGBA = "4d648bcac1558f39c4f6eea1590cff7426bb705a1cb59c4e5748930f24b13a28"

def sha(data):
    return sha256(data).hexdigest()

def require(ok, message):
    if not ok:
        raise ValueError(message)

def exact_loading(original):
    body = original[8:]
    if sha(original) == MAIN_SHA and original[:3] == b"FWS":
        members = [payload[6:] for kind, payload in _main["tags"](body, _main["root_tag_start"](body))
                   if kind == 87 and len(payload) > 6 and _main["u16"](payload) == LOADING_BINARY]
        require(len(members) == 1, "Original Loading library not unique")
        original = members[0]
    require(sha(original) == LOADING_SHA and original[:4] == b"CWS\x0f", "Wrong original Loading library")
    items = _swf["load_timeline"](original)
    names = _select["symbol_class"](items)
    require(all(names.get(k) == v for k, v in {
        "loading_fight_mc": LOADING_ROOT, "loading_select_ui_mc": SLT_UI, "seltwzmc": BADGE,
    }.items()), "Wrong loading component linkage")
    place = _select["placement"]
    frames = _select["frames"]
    require(frames(items, LOADING_ROOT)[1] == (None, {1:place(103), 7:place(SLT_UI, name="sltui")}),
            "Wrong sltui parent origin")
    require(frames(items, BADGE, (1, 2, 3, 4)) == {
        i:(None, {1:place(shape)}) for i, shape in enumerate((78, 80, 82, BADGE_SHAPE), 1)
    }, "Wrong original badge timeline")
    shape = _swf["definition"](items, 2, BADGE_SHAPE)
    bounds, _ = _swf["rect"](shape, 2)
    require(bounds == (65, 1605, -20, 940), "Wrong badge origin")
    return original

def render(verified, ffdec):
    require(sha(ffdec.read_bytes()) == FFDEC_SHA, "Use pinned FFDec 26.6.0")
    with tempfile.TemporaryDirectory(prefix="bvn-loading-panel-") as temporary:
        root = Path(temporary)
        source = root/"loading.swf"
        source.write_bytes(verified)
        for fmt in ("png", "svg"):
            completed = subprocess.run([
                "java", "-Djava.awt.headless=true", "-Xmx520m", "-jar", str(ffdec),
                "-selectid", str(BADGE_SHAPE), "-format", f"shape:{fmt}", "-export", "shape", str(root), str(source),
            ], capture_output=True, check=True, timeout=140)
            require(b"Export finished." in completed.stdout, "FFDec did not export original badge")
        svg = ElementTree.parse(root/f"{BADGE_SHAPE}.svg").getroot()
        require(svg.get("width") == "77.0px" and svg.get("height") == "48.0px" and
                list(svg)[0].get("transform") == "matrix(1.0, 0.0, 0.0, 1.0, -3.25, 1.0)",
                "Wrong rendered badge extents")
        with Image.open(root/f"{BADGE_SHAPE}.png") as read:
            image = read.convert("RGBA")
        require(image.size == (77,48) and sha(image.tobytes()) == RGBA, "Wrong original assist raster")
        return image

def export(original, ffdec, output):
    output = output.resolve()
    require(not output.is_relative_to(Path(__file__).resolve().parents[3]) and
            output.name == "loading-selection-panels", "Keep original panel art outside the repository")
    image = render(exact_loading(original.read_bytes()), ffdec)
    output.mkdir(mode=0o700)
    path = output/"assist-badge.png"
    image.save(path, optimize=False, compress_level=9)
    manifest = {
        "schema":"bvn33-loading-selection-panels/v1",
        "source":{"game":"BVN 3.3", "sourceSha256":MAIN_SHA, "loadingBinaryId":LOADING_BINARY,
                  "loadingSha256":LOADING_SHA, "loadingRootSymbolId":LOADING_ROOT,
                  "loadingSelectUiSymbolId":SLT_UI, "ffdecJarSha256":FFDEC_SHA},
        "badge":{"path":path.name, "width":77, "height":48, "sha256":sha(path.read_bytes()),
                 "rgbaSha256":RGBA, "symbolId":BADGE, "frame":4, "shapeId":BADGE_SHAPE,
                 "rasterX":3.25, "rasterY":-1},
        # AS3: SelectIndexUI.buildItems/default SHOW_MODE then SelectIndexUIGroup.build.
        # Values are sltui-local, NOT translated by the host loading root or completion tween.
        "layout":{"mode":21, "showMode":0, "fighterScale":1, "finishedOnEntry":True, "orderArrow":False,
                  "versusInBaseChrome":True, "sltUiX":0, "sltUiY":0, "order":[
                      {"seat":1, "role":"fighter", "x":70, "y":85, "badge":None},
                      {"seat":1, "role":"assist", "x":40, "y":410, "badge":{"x":-4.75, "y":-6}},
                      {"seat":2, "role":"fighter", "x":480, "y":85, "badge":None},
                      {"seat":2, "role":"assist", "x":525, "y":410, "badge":{"x":179.25, "y":-6}},
                  ]},
    }
    data = (json.dumps(manifest, ensure_ascii=False, separators=(",", ":")) + "\n").encode()
    (output/"manifest.json").write_bytes(data)
    return sha(data)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("original", type=Path)
    parser.add_argument("ffdec", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    print(export(args.original, args.ffdec, args.output))
