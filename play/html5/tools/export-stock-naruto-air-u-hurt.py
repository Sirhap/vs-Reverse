#!/usr/bin/env python3
"""Export private original Naruto F2 living heavy-down/stand-up art for Air U."""
import argparse
import json
from pathlib import Path
import runpy
import tempfile
import zlib
import struct

from PIL import Image

W = runpy.run_path(str(Path(__file__).with_name("export-stock-walk.py")))
TITLE = runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
J = TITLE["_SPRITES"]
SHA, REQUIRE = W["sha"], W["require"]
SOURCE = "73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad"
OUTER = (65536, 0, 0, 65582, -13, -478)
PAINT = {1033: 598, 1051: 605, 1052: 605, 1070: 609, 1079: 611, 1080: 611, 1081: 613,
         1082: 613, 1083: 615, 1084: 615, 1085: 617}
LABEL = {1033: "被打", 1051: "击飞_落", 1070: "击飞_倒", 1079: "击飞_起"}
FILLS = {598: (0, 0), 605: (700, -200), 609: (670, -200), 611: (775, -190),
         613: (550, 0), 615: (100, -130), 617: (1280, 415)}


def verify(raw):
    REQUIRE(SHA(raw) == SOURCE, "unexpected original Naruto SWF")
    root = W["load_timeline"](raw)
    get = lambda kind, ident: W["definition"](root, kind, ident)
    REQUIRE(W["frame_states"](root, 2)[1][1] == {1: (737, OUTER, "mc")}, "wrong Naruto form or pose anchor")
    states = J["tracked_frames"](W["tags"](get(39, 737), 4), set(PAINT))
    identity = J["COLOR_IDENTITY"]
    for frame, shape in PAINT.items():
        label, slots = states[frame]
        anchor = (-513, -513) if frame == 1033 else (-1690, -720)
        REQUIRE(label == LABEL.get(frame) and set(slots) == ({1, 23, 24} if frame == 1033 else {1, 23})
                and slots[1][0] == 10 and slots[1][2] == "AImain"
                and slots[23] == (shape, (65536, 0, 0, 65536, *anchor), None, identity),
                "unexpected original heavy response clip")
    result = {}
    for shape, (x, y) in FILLS.items():
        data = get(2, shape)
        bounds, at = W["rect"](data, 2)
        null = (x, y) != (0, 0)
        REQUIRE(data[at] == 1 + null, "unexpected original source fill count")
        at += 1
        identity = (65536 * 20, 0, 0, 65536 * 20)
        if null:
            REQUIRE(data[at] == 0x41 and W["u16"](data, at+1) == 65535, "unexpected null fill")
            mat, at = W["matrix"](data, at+3)
            REQUIRE(mat == identity+(0,0), "unexpected null fill matrix")
        bitmap = shape-1
        REQUIRE(data[at] == 0x41 and W["u16"](data, at+1) == bitmap, "unexpected real fill")
        mat, at = W["matrix"](data, at+3)
        REQUIRE(mat == identity+(x,y) and data[at] == 0, "unexpected bitmap fill matrix/stroke")
        lossless = get(36, bitmap)
        if lossless[2] == 3:
            width, height, rgba = W["decode_bitmap"](lossless)
        else:
            REQUIRE(lossless[2] == 5 and bitmap == 616, "unexpected bitmap packing")
            width, height = struct.unpack_from("<HH", lossless, 3)
            argb = zlib.decompress(lossless[7:])
            REQUIRE(len(argb) == width*height*4, "unexpected ARGB byte count")
            buf = bytearray()
            for at in range(0, len(argb), 4):
                a,r,g,b = argb[at:at+4]
                REQUIRE(a == 255 or (a,r,g,b) == (0,0,0,0), "unexpected premultiplied color")
                buf.extend((r,g,b,a))
            rgba = bytes(buf)
        REQUIRE(bounds == (x, x+width*20, y, y+height*20), "unexpected bitmap footprint")
        result[shape] = (width, height, rgba, bitmap, (x,y))
    return result


def export(source, jar, out):
    clips = verify(source.read_bytes())
    REQUIRE(SHA(jar.read_bytes()) == TITLE["FFDEC_SHA"], "unexpected FFDec build")
    REQUIRE(not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]), "private output required")
    with tempfile.TemporaryDirectory() as tmp:
        scratch = Path(tmp)
        ids = ",".join(str(s) for s in clips)
        TITLE["ffdec"](jar, source, scratch / "png", None, ids, "shape", "png")
        TITLE["ffdec"](jar, source, scratch / "svg", None, ids, "shape", "svg")
        for shape, (w,h,rgba,_,(x,y)) in clips.items():
            pic = next((scratch / "png").rglob(f"{shape}.png"))
            doc = next((scratch / "svg").rglob(f"{shape}.svg"))
            REQUIRE(TITLE["translated_origin"](doc) == (-x/20,-y/20), "independent FFDec shape origin differs")
            with Image.open(pic) as src:
                REQUIRE(src.size == (w,h) and src.convert("RGBA").tobytes() == rgba,
                        f"original FFDec isolated pixels differ for shape {shape}")
    png, width, height, rects = W["build_atlas"](clips)
    out.mkdir(mode=0o700, parents=True, exist_ok=True)
    (out / "naruto.png").write_bytes(png)
    scale_y = OUTER[3]/65536
    rows, proofs = [], []
    for f, shape in PAINT.items():
        ax, ay = (-513,-513) if f == 1033 else (-1690,-720)
        _,_,rgba,bitmap,(dx,dy) = clips[shape]
        sx,sy,sw,sh = rects[shape]
        rows.append(dict(frame=f,sx=sx,sy=sy,sw=sw,sh=sh,x=(OUTER[4]+ax+dx)/20,
                         y=(OUTER[5]+(ay+dy)*scale_y)/20,width=sw,height=sh*scale_y))
        proofs.append(dict(frame=f,shapeId=shape,bitmapId=bitmap,actorMatrix=[65536,0,0,65536,ax,ay],
                           bitmapOffsetTwips=[dx,dy],rgbaSha256=SHA(rgba)))
    manifest = {"asset":{"path":"stock-naruto-air-u-hurt/naruto.png","sha256":SHA(png),
                         "width":width,"height":height}, "layout":{"heavyDown":rows},
                "source":{"game":"BVN 3.3","sha256":SOURCE,"actorId":737,"outerFrame":2,
                          "outerMatrix":OUTER,"fps":30,"existingIdleFrame":1,"excludedFrames":[1053,1061],
                          "rasterProof":"exact lossless source bitmap bytes independently verified by FFDec 26.6.0",
                          "frames":proofs}}
    path = out / "manifest.json"
    path.write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf8")
    print(SHA(path.read_bytes()))


if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source",type=Path)
    parser.add_argument("ffdec",type=Path)
    parser.add_argument("output",type=Path)
    args=parser.parse_args()
    export(args.source,args.ffdec,args.output)
