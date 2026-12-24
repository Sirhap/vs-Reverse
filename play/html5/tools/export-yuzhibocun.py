#!/usr/bin/env python3
"""Export the original Yuzhibocun planes directly from the authorized embedded ZIP."""
import argparse
from pathlib import Path
import json
import runpy
import tempfile
import xml.etree.ElementTree as ET
import zipfile

T = Path(__file__).parent
X = runpy.run_path(str(T / "export-xianshi.py"))
W = runpy.run_path(str(T / "export-stock-first-j.py"))
L = runpy.run_path(str(T / "export-stock-loading-chrome.py"))
sha, check = W["sha"], W["require"]
MAP, MUSIC = "assets/map/yuzhibocun.swf", "assets/bgm/village.mp3"
SOURCE = "9ad6635ffe684c7e7cec894fb7c78bd8d47b5f837308ef150dd46b121c52f005"
VILLAGE = "83fc6196a56a64a1e142eeb58dcae78c019e6dba4053ba4e3e14944de81b47ad"
RASTER_PINS = {3: "d97c0840144e3fc1f42cdd90347b4f64985341147e804f7110081a2bc5bfb215",
               11: "89b092ff643c3b455fa251527a3bbce771b387e63d2c92c5e01359a5a179c756"}


def export(archive, jar, out):
    check(sha(archive.read_bytes()) == X["EMBEDDED_ZIP"] and sha(jar.read_bytes()) == L["FFDEC"],
          "wrong original ZIP or FFDec")
    with zipfile.ZipFile(archive) as z:
        node = ET.fromstring(z.read("assets/config/map.xml")).find(".//map[@id='yuzhibocun']")
        check(node is not None and node.find("file").get("url") == MAP and
              node.find("bgm").get("url") == MUSIC, "wrong registry")
        source, track = z.read(MAP), z.read(MUSIC)
    check(sha(source) == SOURCE and sha(track) == VILLAGE, "wrong map or original village bytes")

    root = W["load_timeline"](source)
    ident, color = W["IDENTITY"], W["COLOR_IDENTITY"]
    def placed(stream):
        stream = list(stream)
        check(sum(k == 1 for k, _ in stream) == 1, "unexpected animated source plane")
        return W["tracked_frames"](stream, {1})[1][1]
    def children(i):
        return placed(W["tags"](W["definition"](root, 39, i), 4))
    def box(i):
        matches = [d for k, d in root if k in (2, 22, 32, 83) and W["u16"](d) == i]
        check(len(matches) == 1, "missing original shape")
        return W["rect"](matches[0], 2)[0]
    reg = {v[2]: (d, v[0], v[1]) for d, v in placed(root).items()}
    check(set(reg) == {"bg", "map", "p1", "p2", "floor", "line_left", "line_right",
                       "line_bottom", "line_player_bottom"}, "unexpected root (no foreground in source)")
    yshift = 12000 - reg["line_bottom"][2][5]
    pos = lambda name: dict(x=reg[name][2][4] / 20, y=(reg[name][2][5] + yshift) / 20)

    fm = reg["floor"][2]
    original = children(22)
    floor_specs = [(1, "ban3", 60178, 27, -1484), (3, "ban4", 19020, 15330, -144),
                   (5, "ban5", 15923, 14870, -2024), (7, "ban6", 19422, 15130, -4765),
                   (9, "ban7", 48344, 20, -4765)]
    check(reg["floor"][1] == 22 and fm == (65536, 0, 0, 65536, 5, 5747) and
          list(original) == [d for d, *_ in floor_specs] and
          children(21) == {1: (20, ident, None, color)} and box(20) == (0, 16500, 0, 1200),
          "wrong source floor container")
    floors = []
    for d, name, sx, tx, ty in floor_specs:
        check(original[d] == (21, (sx, 0, 0, 23300, tx, ty), name, color), "wrong source floor")
        x = (fm[4] + tx) / 20
        floors.append(dict(xFrom=x, xTo=x + 825 * sx / 65536, y=(fm[5] + ty + yshift) / 20))

    assets, layers = [], []
    out.mkdir(parents=True, exist_ok=False)
    with tempfile.TemporaryDirectory() as temp:
        tmp = Path(temp)
        swf = tmp / "yuzhibocun.swf"
        swf.write_bytes(source)
        L["ffdec_export"](jar, swf, tmp / "raster", "sprite", "png", (3, 11), "java", "3:1,11:1")
        for name, depth, clip, shape in (("bg", 1, 3, 2), ("map", 3, 11, 5)):
            d, sid, m = reg[name]
            slots = children(sid)
            check((d, sid) == (depth, clip) and slots[1] == (shape, ident, None, color) and
                  (set(slots) == {1} if name == "bg" else set(slots) == {1, 2} and slots[2][2] == "logo4399"),
                  "wrong source paint plane")
            left, right, top, bottom = box(shape)
            width, height = (right - left + 19) // 20, (bottom - top + 19) // 20
            data = X["validate_png"](tmp / "raster" / f"DefineSprite_{sid}" / "1.png", (width, height))
            check(sha(data) == RASTER_PINS[sid], "original raster bytes changed")
            file = name + ".png"
            (out / file).write_bytes(data)
            aid = "stage-" + name
            assets.append(dict(id=aid, url=file, width=width, height=height, sha256=sha(data),
                               byteLength=len(data), symbolId=sid, frame=1, cropOriginTwips=dict(x=left, y=top)))
            sx, sy = m[0] / 65536, m[3] / 65536
            layers.append(dict(id=name, plane=name, space="screen" if name == "bg" else "world", assetId=aid,
                               url=file, depth=d, x=(m[4] + left * sx) / 20,
                               y=(m[5] + top * sy + (0 if name == "bg" else yshift)) / 20,
                               width=width * sx, height=height * sy))
            if name == "map":
                stage_width = (right - left) / 20
                placed_width = stage_width * sx
    geometry = dict(id="yuzhibocun", left=pos("line_left")["x"], right=pos("line_right")["x"],
                    bottom=600, playerBottom=pos("line_player_bottom")["y"],
                    stageWidth=stage_width, placedStageWidthEstimate=placed_width, stageHeight=600,
                    p1pos=pos("p1"), p2pos=pos("p2"), floors=floors)
    manifest = dict(version=1, stage="yuzhibocun", sourceMember=MAP, sourceSha256=SOURCE,
                    rasterizer="FFDec 26.6.0; sprite frames at zoom 1", view=dict(width=800, height=600),
                    mapBottom=600, layerOrder=["bg", "map", "actors", "front_fix", "front"],
                    absentPlanes=["front_fix", "front"], frontParallax=.1, assets=assets, layers=layers,
                    geometry=geometry, music=dict(url="../liuhunjie/village.mp3", sourceMember=MUSIC,
                                                   sha256=VILLAGE, byteLength=len(track)))
    data = (json.dumps(manifest, indent=2) + "\n").encode()
    (out / "stage.json").write_bytes(data)
    print(sha(data))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    for name in ("archive", "jar", "output"):
        p.add_argument(name, type=Path)
    a = p.parse_args()
    export(a.archive, a.jar, a.output)
