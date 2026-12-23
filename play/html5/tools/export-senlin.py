#!/usr/bin/env python3
"""Restore the original forest, keeping four independently fading foreground clips and three floors."""
import argparse
from io import BytesIO
import json
from pathlib import Path
import runpy
import tempfile
import xml.etree.ElementTree as ET
import zipfile
T=Path(__file__).parent
X=runpy.run_path(str(T/"export-xianshi.py"));W=runpy.run_path(str(T/"export-stock-first-j.py"))
L=runpy.run_path(str(T/"export-stock-loading-chrome.py"))
check,sha=W["require"],W["sha"]
PIN="5424be81f910ff4c50fc785081ad37be6a6bdbff9934b3de1bd71bd8b8cb1d2f"
MUSIC_PIN="608b165a453d429d3a9542411ad81e5954032cc1b0137eb537e5d7af7e31866c"
FILES={3:("bg","6f7e88992b11d85868891c99ca9ef1efa7cbe4c21dab6dd19d660a5570cf96ef"),
       9:("map","675caee59274d2ed0ae77e43e9646c85eb80681558eb64589bc0c13a30dc86d2"),
       12:("tree","fa826032c850b58006248f569077de2a034f58a52538487e7ebf15e09b013fc2")}
def export(main,jar,out):
    raw=main.read_bytes();check(sha(raw)==X["MAIN"] and sha(jar.read_bytes())==L["FFDEC"],"wrong main or FFDec")
    start,n=X["ZIP_OFFSET"],X["ZIP_LENGTH"];zipraw=raw[start:start+n];check(sha(zipraw)==X["EMBEDDED_ZIP"],"wrong ZIP")
    mapfile="assets/map/senlin.swf";musicfile="assets/bgm/wind.mp3"
    with zipfile.ZipFile(BytesIO(zipraw))as z:
        node=ET.fromstring(z.read("assets/config/map.xml")).find(".//map[@id='senlin']")
        check(node.find("file").get("url")==mapfile and node.find("bgm").get("url")==musicfile,"wrong registry")
        src,music=z.read(mapfile),z.read(musicfile)
    check(sha(src)==PIN and sha(music)==MUSIC_PIN,"wrong source")
    r=W["load_timeline"](src);get=lambda k,i:W["definition"](r,k,i)
    def placed(stream):
        stream=list(stream);check(sum(k==1 for k,d in stream)==1,"animated plane")
        return W["tracked_frames"](stream,{1})[1][1]
    def children(i):return placed(W["tags"](get(39,i),4))
    def box(i):
        hits=[d for k,d in r if k in (2,22,32,83) and W["u16"](d)==i];check(len(hits)==1,"shape missing")
        return W["rect"](hits[0],2)[0]
    reg={v[2]:(d,v[0],v[1]) for d,v in placed(r).items()}
    check(set(reg)=={"bg","map","front","p1","p2","floor","line_left","line_right","line_bottom","line_player_bottom"},"unexpected source root")
    identity=W["IDENTITY"];color=W["COLOR_IDENTITY"];shift=600-reg["line_bottom"][2][5]/20
    pos=lambda name:dict(x=reg[name][2][4]/20,y=reg[name][2][5]/20+shift)
    floors=[];fm=reg["floor"][2]
    check(list(children(25))==[1,3,5] and reg["floor"][1]==25 and children(24)[1]==(23,identity,None,color) and box(23)==(0,16500,0,1200),"floor shapes")
    for d,(i,m,name,col) in sorted(children(25).items()):
        check(i==24 and name is None and col==color and m[1:3]==(0,0),"unknown floor")
        x=(fm[4]+m[4])/20;floors.append(dict(xFrom=x,xTo=x+825*m[0]/65536,y=(fm[5]+m[5])/20+shift))
    assets=[];layers=[];out.mkdir(parents=True,exist_ok=False)
    with tempfile.TemporaryDirectory()as tmp:
        tmp=Path(tmp);swf=tmp/"senlin.swf";swf.write_bytes(src)
        L["ffdec_export"](jar,swf,tmp/"images","sprite","png",(3,9,12,13),"java","3:1,9:1,12:1,13:1")
        index={3:2,9:5,12:11}
        for i,(name,pin) in FILES.items():
            x,xx,y,yy=box(index[i]);w,h=(xx-x+19)//20,(yy-y+19)//20
            b=X["validate_png"](tmp/"images"/("DefineSprite_"+str(i))/"1.png",(w,h));check(sha(b)==pin,"original raster changed")
            if i==12:check(b==(tmp/"images/DefineSprite_13/1.png").read_bytes(),"front variants differ")
            file=name+".png";(out/file).write_bytes(b)
            assets.append(dict(id="stage-"+name,url=file,width=w,height=h,sha256=pin,byteLength=len(b),symbolId=i,frame=1,cropOriginTwips=dict(x=x,y=y)))
            if i==12:continue
            d,sid,m=reg[name];check(sid==i and children(i)[1]==(index[i],identity,None,color) and (i==3 or children(9)[2][2]=="logo4399"),"root art identity")
            sx=m[0]/65536
            layers.append(dict(id=name,plane=name,space="screen" if i==3 else "world",assetId="stage-"+name,url=file,depth=d,
                x=(m[4]+x*sx)/20,y=(m[5]+y)/20+(shift if i==9 else 0),width=w*sx,height=h))
    depth,fid,fm=reg["front"];check(fid==14 and depth==6,"missing front")
    scale=fm[0]/65536;tree=children(14)
    check([(d,v[0])for d,v in sorted(tree.items())]==[(1,12),(3,13),(5,12),(7,13)] and children(12)==children(13)=={1:(11,identity,None,color)},"wrong forest trees")
    for d,(i,m,_,c) in sorted(tree.items()):
        check(m[:4]==identity[:4] and c==color,"front placement")
        x0,y0=m[4]/20,m[5]/20
        y=fm[5]/20+shift+y0
        # getBounds(front) is in that clip's local space; MapMain adds only front.x/y
        # for the overlap test, while display rendering also applies front.scaleX.
        layers.append(dict(id="front-"+str(d),plane="front",space="world",assetId="stage-tree",url="tree.png",depth=depth,
            spriteDepth=d,symbolId=i,x=fm[4]/20+x0*scale,y=y,width=240*scale,height=882,
            opticalBounds=dict(x=fm[4]/20+x0,y=y,width=240,height=882)))
    geometry=dict(id="senlin",left=pos("line_left")["x"],right=pos("line_right")["x"],bottom=600,playerBottom=pos("line_player_bottom")["y"],
        stageWidth=1620,placedStageWidthEstimate=1620*reg["map"][2][0]/65536,stageHeight=600,p1pos=pos("p1"),p2pos=pos("p2"),floors=floors)
    m=dict(version=1,stage="senlin",sourceMember=mapfile,sourceSha256=PIN,rasterizer="FFDec 26.6.0; sprite frames at zoom 1",
        view=dict(width=800,height=600),mapBottom=600,layerOrder=["bg","map","actors","front_fix","front"],absentPlanes=["front_fix"],
        frontParallax=.1,assets=assets,layers=layers,geometry=geometry,music=dict(url="../jianchang/wind.mp3",sourceMember=musicfile,sha256=MUSIC_PIN,byteLength=len(music)))
    data=(json.dumps(m,indent=2)+"\n").encode();(out/"stage.json").write_bytes(data);print(sha(data))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for k in ("main","jar","output"):p.add_argument(k,type=Path)
    a=p.parse_args();export(a.main,a.jar,a.output)
