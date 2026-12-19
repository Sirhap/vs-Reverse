#!/usr/bin/env python3
"""Export authenticated BVN 3.3 Rukia gigai Ground-U art via offline FFDec."""
import argparse
import json
from pathlib import Path
import runpy
import tempfile

from PIL import Image

AIR = runpy.run_path(str(Path(__file__).with_name("export-stock-rukia-air-u.py")))
BASE, TITLE, J, W = (AIR[k] for k in ("BASE", "TITLE", "J", "W"))
SHA, REQUIRE = W["sha"], W["require"]
MATRIX = (65536, 0, 0, 65536, -380, -428)
SPAN = ((338,192),(340,194),(341,196),(342,198),(343,199),(344,200),(346,201),(347,203),
        (348,205),(349,207),(351,209),(353,211),(355,213),(357,215),(359,217),(367,219))
HIT = ((71971,541),(103958,548),(148775,556),(179240,563),(238180,574))


def verify(raw):
    REQUIRE(SHA(raw) == BASE["SOURCE_SHA"], "unrecognized original Rukia SWF")
    root = W["load_timeline"](raw)
    get = lambda kind, ident: W["definition"](root, kind, ident)
    REQUIRE(W["frame_states"](root, 2)[1][1] == {1:(499,BASE["OUTER"],"mc")}, "wrong original form")
    records = list(W["tags"](get(39, 499),4))
    states=J["tracked_frames"](records,set(range(337,369)))
    f, matrix_bytes, sounds = 1, None, []
    for kind,data in records:
        if kind == 1:
            f += 1
        elif kind == 26 and f == 337 and W["u16"](data,1) == 23:
            matrix,end = W["matrix"](data,5)
            REQUIRE(matrix == MATRIX and end == len(data), "unexpected original bitmap matrix")
            matrix_bytes = data[5:end]
        elif kind in (15,89) and 337 <= f <= 368:
            sounds.append((f,data.hex()))
    REQUIRE(matrix_bytes and sounds == [(339,"4d0000"),(341,"520001f00a0000")], "unexpected Ground-U art/sound facts")
    shapes=[]
    for f in range(337,368):
        label,slots = states[f]
        shape = next(s for end,s in SPAN if f <= end)
        depth = 24 if 341 <= f <= 346 or f == 349 else 23
        active = 341 <= f <= 345
        ident=J["COLOR_IDENTITY"]
        REQUIRE(label == ("招1" if f == 337 else None) and
                set(slots) == ({1,28,depth} | ({25} if active else set())) and
                slots[depth] == (shape,MATRIX,None,ident) and slots[1][2] == "AImain" and
                slots[28][2] == "bdmn", f"unexpected Ground-U visual/body depth F{f}")
        if active:
            scale,tx=HIT[f-341]
            REQUIRE(slots[25] == (5,(scale,0,0,17284,tx,-195),"zh1atm",ident), "wrong original hidden hit marker")
        get(22 if shape in (196,198,199,200,201,207) else 2,shape)
        shapes.append((depth,shape))
    return matrix_bytes,shapes


def export(main, jar, out):
    raw = BASE["get_source"](main)
    matrix, shapes = verify(raw)
    REQUIRE(SHA(jar.read_bytes()) == TITLE["FFDEC_SHA"], "unexpected FFDec build")
    REQUIRE(not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]), "private output required")
    with tempfile.TemporaryDirectory() as tmp:
        scratch = Path(tmp)
        rasterize=AIR["rasterize"]
        frames = rasterize(raw,jar,scratch,"ground-sequence",matrix,shapes)
        checked=[]
        for frame in (337,341,345,347,349,367):
            i=frame-337
            _,origin,image=frames[i]
            _,isolated_origin,isolated_image=rasterize(raw,jar,scratch,f"isolated-{frame}",matrix,[shapes[i]])[0]
            delta=tuple(round(isolated_origin[a]-origin[a],8) for a in (0,1))
            if all(v.is_integer() for v in delta):
                dx,dy=map(int,delta)
                aligned=Image.new("RGBA",image.size)
                aligned.paste(isolated_image,(-dx,-dy))
                REQUIRE(aligned.tobytes()==image.tobytes(), f"isolated Ground-U pixels differ F{frame}")
                checked.append({"frame":frame,"originDelta":delta,"rgbaSha256":SHA(image.tobytes())})
            else:
                # If FFDec uses distinct crop phase, the SVG origin still
                # establishes the exact authored displacement. Do not compare
                # rounded grids or claim equal RGBA in this case.
                checked.append({"frame":frame,"originDelta":delta,"comparison":"fractional-grid-origin"})
    clips,origins={},{}
    for shape,origin,image in frames:
        if shape in clips:
            REQUIRE(origins[shape] == origin and clips[shape][2] == image.tobytes(),"authored hold differs")
        else:
            clips[shape]=(image.width,image.height,image.tobytes(),None,(0,0))
            origins[shape]=origin
    png,width,height,rects=W["build_atlas"](clips)
    out.mkdir(mode=0o700,parents=True,exist_ok=True)
    (out/"rukia.png").write_bytes(png)
    layout=[]
    for f,(shape,(ox,oy),_) in enumerate(frames,337):
        sx,sy,sw,sh=rects[shape]
        layout.append(dict(frame=f,child=0,sx=sx,sy=sy,sw=sw,sh=sh,x=round(-.55-ox,8),
                           y=round(-23.7-oy,8),width=sw,height=sh))
    manifest={"asset":{"path":"stock-rukia-ground-u/rukia.png","sha256":SHA(png),"width":width,"height":height},
              "layout":{"groundSkill":layout},
              "source":{"game":"BVN 3.3","sha256":BASE["SOURCE_SHA"],"outerFrame":2,
                        "outerMatrix":BASE["OUTER"],"actorId":499,"fps":30,"paintStart":337,"paintEnd":367,
                        "idleCallbackFrame":368,"rasterizer":"FFDec 26.6.0 source reconstruction, not Adobe BitmapData parity",
                        "startSounds":[{"frame":339,"id":77},{"frame":341,"id":82,"inPoint":2800}],
                        "isolatedComparisons":checked,
                        "frames":[{"frame":f,"shapeId":shape,"depth":shapes[f-337][0],"rgbaSha256":SHA(image.tobytes())}
                                  for f,(shape,_,image) in enumerate(frames,337)]}}
    target=out/"manifest.json"
    target.write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf8")
    print(SHA(target.read_bytes()))


if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("main",type=Path)
    parser.add_argument("ffdec",type=Path)
    parser.add_argument("output",type=Path)
    args=parser.parse_args()
    export(args.main,args.ffdec,args.output)
