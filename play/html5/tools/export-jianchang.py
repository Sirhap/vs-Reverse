#!/usr/bin/env python3
"""Export the three signed root planes of BVN 3.3 Jianchang and its original wind track."""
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
X=runpy.run_path(str(T/"export-xianshi.py"))
W=runpy.run_path(str(T/"export-stock-first-j.py"))
sha,check=X["sha"],W["require"]
MAP="assets/map/jianchang.swf"
MUSIC="assets/bgm/wind.mp3"
PIN="5b945ef9d6b60e1339c93a5ef8e391d9bf3153591f81f3e8e850ebbd89cd5292"
WIND="608b165a453d429d3a9542411ad81e5954032cc1b0137eb537e5d7af7e31866c"
PINS={3:"dac224028d903e515e617739510a17a682f7f9f91e885d77865c6db52750ccf9",
      9:"b999cca3c0b9cb91568bac5e92d60939f432419a654c009b934bd4db67ae5590",
      12:"68d0250b3373685075bdea4099da10770e1c725b85d27050f9a01a3f37a1edd4"}


def export(main,jar,out):
    raw=main.read_bytes();check(sha(raw)==X["MAIN"],"wrong main")
    start,n=X["ZIP_OFFSET"],X["ZIP_LENGTH"];data=raw[start:start+n];check(sha(data)==X["EMBEDDED_ZIP"],"wrong zip")
    with zipfile.ZipFile(BytesIO(data)) as z:
        node=ET.fromstring(z.read("assets/config/map.xml")).find(".//map[@id='jianchang']")
        check(node is not None and node.find("file").get("url")==MAP and node.find("bgm").get("url")==MUSIC,"map XML")
        stage,music=z.read(MAP),z.read(MUSIC)
    check(sha(stage)==PIN and sha(music)==WIND,"wrong source bytes")
    root=W["load_timeline"](stage)
    def placed(tags):
        tags=list(tags);check(sum(k==1 for k,_ in tags)==1,"unexpected animated root")
        return W["tracked_frames"](tags,{1})[1][1]
    def children(sid):return placed(W["tags"](W["definition"](root,39,sid),4))
    items={v[2]:(d,v[0],v[1]) for d,v in placed(root).items()}
    check(set(items)=={"bg","map","front","p1","p2","floor","line_left","line_right","line_bottom","line_player_bottom"} and
          not children(items["floor"][1]),"expected no platforms or fixed front")
    shift=600-items["line_bottom"][2][5]/20
    def pos(name):
        m=items[name][2];return dict(x=m[4]/20,y=m[5]/20+shift)
    out.mkdir(parents=True,exist_ok=False)
    with tempfile.TemporaryDirectory() as folder:
        tmp=Path(folder);swf=tmp/"jianchang.swf";swf.write_bytes(stage)
        args=["java","-Djava.awt.headless=true","-Xmx600m","-jar",str(jar),"-selectid","3,9,12","-select","3:1,9:1,12:1","-zoom","1",
              "-format","sprite:png","-export","sprite",str(tmp/"raster"),str(swf)]
        proc=subprocess.run(args,capture_output=True,text=True,check=True,timeout=180)
        check("v.26.6.0\n" in proc.stdout,"wrong FFDec version")
        assets=[];layers=[]
        for plane,depth,clip,shape,inner in [("bg",1,3,2,1),("map",3,9,5,4),("front",9,12,11,6)]:
            d,sid,m=items[plane];slots=children(sid)
            check((d,sid)==(depth,clip) and slots[inner]==(shape,W["IDENTITY"],None,W["COLOR_IDENTITY"]) and
                  (set(slots)=={4,5} and slots[5][2]=="logo4399" if plane=="map" else set(slots)=={inner}),"unexpected layer")
            matches=[p for k,p in root if k in (2,22,32,83) and W["u16"](p)==shape]
            check(len(matches)==1,"missing original shape");left,right,top,bottom=W["rect"](matches[0],2)[0]
            w,h=(right-left+19)//20,(bottom-top+19)//20
            png=X["validate_png"](tmp/"raster"/f"DefineSprite_{sid}"/"1.png",(w,h))
            check(sha(png)==PINS[sid],"original raster mismatch")
            aid="stage-"+plane;file=plane+".png";(out/file).write_bytes(png)
            assets.append(dict(id=aid,url=file,width=w,height=h,sha256=PINS[sid],byteLength=len(png),symbolId=sid,
                               frame=1,cropOriginTwips=dict(x=left,y=top)))
            sx,sy=m[0]/65536,m[3]/65536
            layers.append(dict(id=plane,plane=plane,space="screen" if plane=="bg" else "world",assetId=aid,url=file,depth=d,
                               x=(m[4]+left*sx)/20,y=(m[5]+top*sy)/20+(0 if plane=="bg" else shift),
                               width=w*sx,height=h*sy))
            if plane=="map":width=(right-left)/20;placed_width=width*sx
    geo=dict(id="jianchang",left=pos("line_left")["x"],right=pos("line_right")["x"],bottom=600,playerBottom=pos("line_player_bottom")["y"],
             stageWidth=width,placedStageWidthEstimate=placed_width,stageHeight=600,p1pos=pos("p1"),p2pos=pos("p2"),floors=[])
    m=dict(version=1,stage="jianchang",sourceMember=MAP,sourceSha256=PIN,rasterizer="FFDec 26.6.0; sprite frames at zoom 1",
           view=dict(width=800,height=600),mapBottom=600,layerOrder=["bg","map","actors","front_fix","front"],absentPlanes=["front_fix"],
           frontParallax=.1,assets=assets,layers=layers,geometry=geo,music=dict(url="wind.mp3",sourceMember=MUSIC,sha256=WIND,byteLength=len(music)))
    (out/"wind.mp3").write_bytes(music)
    data=(json.dumps(m,indent=2)+"\n").encode();(out/"stage.json").write_bytes(data);print(sha(data))


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for name in ("main","jar","output"):p.add_argument(name,type=Path)
    a=p.parse_args();export(a.main,a.jar,a.output)
