#!/usr/bin/env python3
"""Export the original Pubu waterfall planes directly from the authorized embedded ZIP."""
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
MAP, MUSIC = "assets/map/pubu.swf", "assets/bgm/pubu.mp3"
SOURCE = "8ff712fa8febb540298dbde739ba3d12ed8666e9e0fec144dd972a5238289173"
MUSIC_PIN = "88705f462aed5bfc8545096c08e924d9ac129a17cc729aea85564a506e3cca9f"
RASTER_PINS = {3: "1c16b5f594160824951a1d4dbd92c4f79b91be6261b61fb9e5c0f593177c620a",
               6: "6987d78bd2a8e0cc9e8b50ef06df0fde3504522ef095bd296211d58dd3debf6a"}



def export(archive, jar, out):
    check(sha(archive.read_bytes()) == X["EMBEDDED_ZIP"] and sha(jar.read_bytes()) == L["FFDEC"],
          "wrong original ZIP or FFDec")
    with zipfile.ZipFile(archive) as z:
        node = ET.fromstring(z.read("assets/config/map.xml")).find(".//map[@id='pubu']")
        check(node is not None and node.find("file").get("url") == MAP and
              node.find("bgm").get("url") == MUSIC, "wrong registry")
        source, track = z.read(MAP), z.read(MUSIC)
    check(sha(source) == SOURCE and sha(track) == MUSIC_PIN, "wrong map or original Pubu music bytes")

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
    original = children(18)
    floor_specs = [(1, "ban2", 5430, 0, -2601), (3, "ban4", 15082, 289, 98),
                   (5, "ban3", 15152, 15932, 58), (7, "ban5", 5164, 2587, -2840),
                   (9, "ban6", 5164, 3547, -4481), (11, "ban7", 4816, 15359, -4341),
                   (13, "ban8", 4816, 16159, -2828), (15, "ban9", 9767, 17553, -2608),
                   (17, "ban10", 5466, 6563, -269), (19, "ban11", 5466, 9304, 412),
                   (21, "ban12", 5466, 12055, -449)]
    check(reg["floor"][1] == 18 and fm == (65536, 0, 0, 65536, 5, 5747) and
          list(original) == [d for d, *_ in floor_specs] and
          children(17) == {1: (16, ident, None, color)} and box(16) == (0, 16500, 0, 1200),
          "wrong source floor container")
    floors = []
    for d, name, sx, tx, ty in floor_specs:
        check(original[d] == (17, (sx, 0, 0, 23300, tx, ty), name, color), "wrong source floor")
        x = (fm[4] + tx) / 20
        floors.append(dict(xFrom=x, xTo=x + 825 * sx / 65536, y=(fm[5] + ty + yshift) / 20))

    assets, layers = [], []
    out.mkdir(parents=True, exist_ok=False)
    with tempfile.TemporaryDirectory() as temp:
        tmp = Path(temp)
        swf = tmp / "pubu.swf"
        swf.write_bytes(source)
        L["ffdec_export"](jar, swf, tmp / "raster", "sprite", "png", (3, 6), "java", "3:1,6:1")
        for name, depth, clip, shape in (("bg", 1, 3, 2), ("map", 3, 6, 5)):
            d, sid, m = reg[name]
            slots = children(sid)
            check((d, sid) == (depth, clip) and slots[1] == (shape, ident, None, color) and
                  set(slots) == {1},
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
    geometry = dict(id="pubu", left=pos("line_left")["x"], right=pos("line_right")["x"],
                    bottom=600, playerBottom=pos("line_player_bottom")["y"],
                    stageWidth=stage_width, placedStageWidthEstimate=placed_width, stageHeight=600,
                    p1pos=pos("p1"), p2pos=pos("p2"), floors=floors)
    manifest = dict(version=1, stage="pubu", sourceMember=MAP, sourceSha256=SOURCE,
                    rasterizer="FFDec 26.6.0; sprite frames at zoom 1", view=dict(width=800, height=600),
                    mapBottom=600, layerOrder=["bg", "map", "actors", "front_fix", "front"],
                    absentPlanes=["front_fix", "front"], frontParallax=.1, assets=assets, layers=layers,
                    geometry=geometry, music=dict(url="pubu.mp3", sourceMember=MUSIC,
                                                   sha256=MUSIC_PIN, byteLength=len(track)))
    (out / "pubu.mp3").write_bytes(track)
    data = (json.dumps(manifest, indent=2) + "\n").encode()
    (out / "stage.json").write_bytes(data)
    print(sha(data))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    for name in ("archive", "jar", "output"):
        p.add_argument(name, type=Path)
    a = p.parse_args()
    export(a.archive, a.jar, a.output)
