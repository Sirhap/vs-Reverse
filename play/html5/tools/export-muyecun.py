#!/usr/bin/env python3
"""Export the exact, two-layer static Leaf Village map; do not execute its SWF."""
import argparse
from io import BytesIO
import json
from pathlib import Path
import runpy
import subprocess
import tempfile
import xml.etree.ElementTree as ET
import zipfile

T=Path(__file__).parent
source=runpy.run_path(str(T/"export-xianshi.py"))
swf=runpy.run_path(str(T/"export-stock-first-j.py"))
sha=source["sha"]
MAP="assets/map/muyecun.swf"
MAP_PIN="eb510370ac52a6db5b2743c26d3bf1206f6e94941a996697bbf09fad9f45e71e"
MUSIC="assets/bgm/village.mp3"
MUSIC_PIN="83fc6196a56a64a1e142eeb58dcae78c019e6dba4053ba4e3e14944de81b47ad"
IMAGE_PINS={3:"c8b84fc2873b55e9407ef2431a746ec89142b972b1025005b315f1ac7152925d",
            9:"5a42540cce7585ddf9f87dbe2feac7a41af9536781f9140b9e8e8706020eb582"}
def check(ok,message):
    if not ok: raise ValueError(message)
def read_source(main):
    raw=main.read_bytes();check(sha(raw)==source["MAIN"],"Unexpected source SWF")
    i,n=source["ZIP_OFFSET"],source["ZIP_LENGTH"];member=raw[i:i+n]
    check(sha(member)==source["EMBEDDED_ZIP"],"Unexpected source ZIP")
    with zipfile.ZipFile(BytesIO(member)) as z:
        node=ET.fromstring(z.read("assets/config/map.xml")).find(".//map[@id='muyecun']")
        check(node is not None and node.find("file").get("url")==MAP and node.find("bgm").get("url")==MUSIC,"Unexpected map XML")
        stage,music=z.read(MAP),z.read(MUSIC)
    check(sha(stage)==MAP_PIN and sha(music)==MUSIC_PIN,"Unexpected map or music")
    return stage,len(music)

def layout(raw,music_bytes,rasters):
    root=swf["load_timeline"](raw)
    def slots(records):
        records=tuple(records)
        check(sum(k==1 for k,_ in records)==1,"Unexpected animated layer")
        return swf["tracked_frames"](records,{1})[1][1]
    def sprite(id):return slots(swf["tags"](swf["definition"](root,39,id),4))
    def bounds(id):
        matches=[t for k,t in root if k in (2,22,32,83) and swf["u16"](t)==id]
        check(len(matches)==1,"Unexpected map shape definition");return swf["rect"](matches[0],2)[0]
    placed=slots(root);items={v[2]:(depth,v[0],v[1]) for depth,v in placed.items()}
    check(set(items)=={"bg","map","floor","p1","p2","line_left","line_right","line_bottom","line_player_bottom"},
          "Unexpected scene layer/foreground")
    identity=(65536,0,0,65536,0,0)
    shift=600-items["line_bottom"][2][5]/20
    floors=[];_,fid,fm=items["floor"];check(fm[:4]==identity[:4],"Unexpected floor parent transform")
    for _,(clip,mat,name,_) in sorted(sprite(fid).items()):
        child=sprite(clip)[1]
        check(child[1]==identity and name.startswith("ban") and mat[1:3]==(0,0),"Unexpected platform artwork")
        x0,x1,y0,_=bounds(child[0]);check(x0==y0==0,"Unexpected platform origin")
        x=(fm[4]+mat[4])/20
        floors.append(dict(xFrom=x,xTo=x+x1*mat[0]/65536/20,y=(fm[5]+mat[5])/20+shift))
    assets=[];layers=[]
    for plane in ("bg","map"):
        depth,id,m=items[plane];children=sprite(id);shape,inside,_,_=children[1]
        check(inside==identity and m[1:3]==(0,0),"Unexpected layer transform")
        check(len(children)==1 if plane=="bg" else len(children)==2 and children[2][2]=="logo4399","Unexpected layer children")
        left,right,top,bottom=bounds(shape)
        w,h=(right-left+19)//20,(bottom-top+19)//20
        png=rasters[id];check(sha(png)==IMAGE_PINS[id],"Unexpected original "+plane+" pixel file")
        aid="stage-"+plane;url=plane+".png"
        assets.append(dict(id=aid,url=url,width=w,height=h,sha256=IMAGE_PINS[id],byteLength=len(png),
                           symbolId=id,frame=1,cropOriginTwips=dict(x=left,y=top)))
        sx,sy=m[0]/65536,m[3]/65536
        layers.append(dict(id=plane,plane=plane,space="screen" if plane=="bg" else "world",assetId=aid,url=url,depth=depth,
                           x=(m[4]+left*sx)/20,y=(m[5]+top*sy)/20+(shift if plane=="map" else 0),width=w*sx,height=h*sy))
    def pos(id):
        m=items[id][2];return dict(x=m[4]/20,y=m[5]/20+shift)
    geometry=dict(id="muyecun",left=pos("line_left")["x"],right=pos("line_right")["x"],bottom=600,
                  playerBottom=pos("line_player_bottom")["y"],stageWidth=(right-left)/20,
                  placedStageWidthEstimate=(right-left)*sx/20,stageHeight=600,p1pos=pos("p1"),p2pos=pos("p2"),floors=floors)
    return dict(version=1,stage="muyecun",sourceMember=MAP,sourceSha256=MAP_PIN,
                rasterizer="FFDec 26.6.0; sprite frames at zoom 1",view=dict(width=800,height=600),mapBottom=600,
                layerOrder=["bg","map","actors","front_fix","front"],absentPlanes=["front_fix","front"],frontParallax=.1,
                assets=assets,layers=layers,geometry=geometry,music=dict(url="../liuhunjie/village.mp3",sourceMember=MUSIC,
                sha256=MUSIC_PIN,byteLength=music_bytes))

def export(main,jar,output):
    output=output.resolve();check(not output.exists() and not output.is_relative_to(T.resolve().parents[2]),"Choose a new private directory outside the checkout")
    stage,music_bytes=read_source(main)
    with tempfile.TemporaryDirectory(dir=output.parent) as d:
        work=Path(d);original=work/"muyecun.swf";original.write_bytes(stage)
        p=subprocess.run(["java","-Djava.awt.headless=true","-Xmx600m","-jar",str(jar),"-selectid","3,9","-select","3:1,9:1",
            "-zoom","1","-format","sprite:png","-export","sprite",str(work/"raster"),str(original)],capture_output=True,text=True,check=True,timeout=180)
        check("v.26.6.0\n" in p.stdout,"Require exact FFDec version")
        rasters={i:source["validate_png"](work/"raster"/f"DefineSprite_{i}"/"1.png",dims) for i,dims in ((3,(800,600)),(9,(1000,222)))}
        m=layout(stage,music_bytes,rasters);pack=work/"assets";pack.mkdir(mode=0o700)
        for a in m["assets"]:(pack/a["url"]).write_bytes(rasters[a["symbolId"]])
        data=(json.dumps(m,indent=2)+"\n").encode();(pack/"stage.json").write_bytes(data);pack.rename(output);print(sha(data))
if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    for name in ("main","jar","output"):parser.add_argument(name,type=Path)
    args=parser.parse_args();export(args.main,args.jar,args.output)
