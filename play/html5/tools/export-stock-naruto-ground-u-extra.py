#!/usr/bin/env python3
"""Export private authentic Naruto living fly and bounce, not common hurt cels."""
import argparse
import json
from pathlib import Path
import runpy
import tempfile
from PIL import Image

BASE=runpy.run_path(str(Path(__file__).with_name("export-stock-naruto-air-u-hurt.py")))
W,TITLE,J,SOURCE,OUTER,SHA,REQUIRE=(BASE[n] for n in ("W","TITLE","J","SOURCE","OUTER","SHA","REQUIRE"))
FILLS={583:(0,0),585:(85,100),587:(205,250),589:(355,105),591:(500,-50),607:(600,-400)}
FLY=(65536,0,0,65536,-1690,-1160)
BOUNCE=(65536,0,0,65536,-1690,-720)


def source_clips(raw):
    REQUIRE(SHA(raw)==SOURCE,"wrong original Naruto SWF")
    root=W["load_timeline"](raw)
    get=lambda kind,sid: W["definition"](root,kind,sid)
    REQUIRE(W["frame_states"](root,2)[1][1]=={1:(737,OUTER,"mc")},"wrong source form or outer anchor")
    actor=get(39,737)
    states=J["tracked_frames"](W["tags"](actor,4),{1046,1061})
    for frame,label,ident,matrix in ((1046,"击飞",592,FLY),(1061,"击飞_弹",607,BOUNCE)):
        actual,slots=states[frame]
        REQUIRE(actual==label and set(slots)=={1,23} and slots[1][0]==10 and slots[1][2]=="AImain" and
                slots[23]==(ident,matrix,None,J["COLOR_IDENTITY"]),"wrong bodyless visual frame")
    child=get(39,592)
    REQUIRE(W["u16"](child,2)==10,"unexpected fly child period")
    for i,(_,slots) in enumerate(W["frame_states"](W["tags"](child,4),10)):
        REQUIRE(slots=={1:(583+(i//2)*2,W["IDENTITY"],None)},"unexpected authored fly child cel")
    clips={}
    for shape,(x,y) in FILLS.items():
        data=get(2,shape)
        bounds,at=W["rect"](data,2)
        null=(x,y)!=(0,0)
        REQUIRE(data[at]==1+null,"unexpected authored fill count")
        at+=1
        flat=(65536*20,0,0,65536*20)
        if null:
            REQUIRE(data[at]==0x41 and W["u16"](data,at+1)==65535,"invalid authored placeholder")
            mat,at=W["matrix"](data,at+3)
            REQUIRE(mat==flat+(0,0),"invalid placeholder transform")
        bitmap=shape-1
        REQUIRE(data[at]==0x41 and W["u16"](data,at+1)==bitmap,"invalid authored bitmap fill")
        mat,at=W["matrix"](data,at+3)
        REQUIRE(mat==flat+(x,y) and data[at]==0,"invalid authored bitmap registration")
        width,height,rgba=W["decode_bitmap"](get(36,bitmap))
        REQUIRE((width,height)==(99,71) and bounds==(x,x+1980,y,y+1420),"unexpected source bitmap footprint")
        clips[shape]=(width,height,rgba,bitmap,(x,y))
    return clips


def export(source,jar,out):
    clips=source_clips(source.read_bytes())
    REQUIRE(SHA(jar.read_bytes())==TITLE["FFDEC_SHA"],"unexpected FFDec build")
    REQUIRE(not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),"private output required")
    with tempfile.TemporaryDirectory() as temp:
        scratch=Path(temp)
        ids=",".join(map(str,clips))
        TITLE["ffdec"](jar,source,scratch/"png",None,ids,"shape","png")
        TITLE["ffdec"](jar,source,scratch/"svg",None,ids,"shape","svg")
        for shape,(w,h,rgba,_,(dx,dy)) in clips.items():
            REQUIRE(TITLE["translated_origin"](next((scratch/"svg").rglob(f"{shape}.svg")))==(-dx/20,-dy/20),
                    "FFDec reference registration differs")
            with Image.open(next((scratch/"png").rglob(f"{shape}.png"))) as ref:
                REQUIRE(ref.size==(w,h) and ref.convert("RGBA").tobytes()==rgba,
                        "source bitmap differs from independent FFDec reference")
    png,width,height,rects=W["build_atlas"](clips)
    out.mkdir(mode=0o700,parents=True,exist_ok=True)
    (out/"naruto.png").write_bytes(png)
    scale=OUTER[3]/65536
    rows,proof=[],[]
    items=[(1046,c,583+2*((c-1)//2),FLY) for c in range(1,11)]+[(1061,0,607,BOUNCE)]
    for frame,child,shape,matrix in items:
        _,_,rgba,bitmap,(dx,dy)=clips[shape]
        sx,sy,sw,sh=rects[shape]
        rows.append(dict(frame=frame,child=child,sx=sx,sy=sy,sw=sw,sh=sh,width=sw,height=sh*scale,
                         x=(OUTER[4]+matrix[4]+dx)/20,y=(OUTER[5]+(matrix[5]+dy)*scale)/20))
        proof.append(dict(frame=frame,child=child,shapeId=shape,bitmapId=bitmap,actorMatrix=matrix,
                          bitmapOffsetTwips=(dx,dy),rgbaSha256=SHA(rgba)))
    manifest={"asset":{"path":"stock-naruto-ground-u-extra/naruto.png","sha256":SHA(png),
                       "width":width,"height":height},"layout":{"flyExtra":rows},
              "source":{"game":"BVN 3.3","sha256":SOURCE,"actorId":737,"outerFrame":2,"outerMatrix":OUTER,
                        "fps":30,"flyChildId":592,"flyChildFrames":10,"reuseCommonHurt":True,
                        "rasterProof":"exact lossless source bitmap bytes independently verified by FFDec 26.6.0",
                        "frames":proof}}
    target=out/"manifest.json"
    target.write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf8")
    print(SHA(target.read_bytes()))

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source",type=Path)
    parser.add_argument("ffdec",type=Path)
    parser.add_argument("output",type=Path)
    args=parser.parse_args()
    export(args.source,args.ffdec,args.output)
