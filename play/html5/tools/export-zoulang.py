#!/usr/bin/env python3
"""Original Thirteen Divisions map and five individually optical MovieClips."""
import argparse, json, runpy, tempfile, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
T=Path(__file__).parent
X=runpy.run_path(str(T/"export-xianshi.py"))
W=runpy.run_path(str(T/"export-stock-first-j.py"))
L=runpy.run_path(str(T/"export-stock-loading-chrome.py"))
sha,check=W["sha"],W["require"]
MAP,MUSIC="assets/map/zoulang.swf","assets/bgm/village.mp3"
SOURCE="7dd64ec5335cd256c36861b81445819da64d627eed245d3bfa839f9b14f78b60"
VILLAGE="83fc6196a56a64a1e142eeb58dcae78c019e6dba4053ba4e3e14944de81b47ad"
RASTER={3:"57afc10c632086440a770d8604cdc41c861c73a5ff559979ba8cc89cfe07dc56",
 9:"538cdd4c36690441b2fbbe158210c414bbe8d0dd88bee355c624d7bbb0dec80e",
 12:"5594a2ed60feef31f387e7c4beaa5c4ecd606ae018ad92c066ea6e18c7862f32"}

def export(archive,jar,out):
 check(sha(archive.read_bytes())==X["EMBEDDED_ZIP"] and sha(jar.read_bytes())==L["FFDEC"],"original ZIP/JAR")
 with zipfile.ZipFile(archive) as z:
  node=ET.fromstring(z.read("assets/config/map.xml")).find(".//map[@id='zoulang']")
  check(node.get("name")=="十三番队" and node.find("file").get("url")==MAP and node.find("bgm").get("url")==MUSIC,"registry")
  source,track=z.read(MAP),z.read(MUSIC)
 check(sha(source)==SOURCE and sha(track)==VILLAGE,"original source bytes")
 root=W["load_timeline"](source);ident,color=W["IDENTITY"],W["COLOR_IDENTITY"]
 def placements(stream):
  stream=list(stream);check(sum(k==1 for k,_ in stream)==1,"static source")
  return W["tracked_frames"](stream,{1})[1][1]
 def children(n):return placements(W["tags"](W["definition"](root,39,n),4))
 def box(n):return W["rect"](W["definition"](root,2,n),2)[0]
 reg={v[2]:(d,v[0],v[1]) for d,v in placements(root).items()}
 check(reg=={"bg":(1,3,ident),"map":(3,9,(65539,0,0,65536,0,-1604)),
  "front":(6,15,(65539,0,0,65536,8610,3530)),"p2":(16,20,(65536,0,0,65536,15142,7700)),
  "p1":(21,23,(65536,0,0,65536,9882,7700)),"floor":(26,24,(65536,0,0,65536,5,5747)),
  "line_left":(28,29,(65536,0,0,65536,0,-2473)),"line_bottom":(31,32,(65536,0,0,65536,-5481,8623)),
  "line_right":(34,34,(65536,0,0,65536,26140,-2473)),"line_player_bottom":(37,37,(65536,0,0,65536,-5481,7703))},"exact source root")
 check(children(24)=={},"original floor movie is empty; no platforms")
 check(children(3)=={1:(2,ident,None,color)} and children(9)=={1:(5,ident,None,color),2:(8,(65536,0,0,65536,10025,7219),"logo4399",color)},"original background/map/logo")
 front=[(1,12,-4620),(3,13,4179),(5,14,12978),(7,12,-13419),(9,14,21777)]
 check(children(15)=={d:(sid,(65536,0,0,65536,x,1261),None,color) for d,sid,x in front},"five source clips at ordered depths")
 check(all(children(n)=={1:(11,ident,None,color)} for n in (12,13,14)) and box(11)==(0,640,0,3840),"identical source pole shape but five MovieClips")
 yshift=12000-reg["line_bottom"][2][5];sx=65539/65536
 pos=lambda name:dict(x=reg[name][2][4]/20,y=(reg[name][2][5]+yshift)/20)
 check(box(2)==(0,16000,0,12000) and box(5)==(0,26140,-9760,10240),"exact crop bounds")
 out.mkdir(parents=True,exist_ok=False);assets=[]
 with tempfile.TemporaryDirectory() as tmp:
  d=Path(tmp);swf=d/"zoulang.swf";swf.write_bytes(source)
  L["ffdec_export"](jar,swf,d/"raster","sprite","png",(3,9,12,13,14),"java","3:1,9:1,12:1,13:1,14:1")
  for sid,shape,name,size in [(3,2,"bg",(800,600)),(9,5,"map",(1307,1000)),(12,11,"front-post",(32,192))]:
   data=X["validate_png"](d/"raster"/f"DefineSprite_{sid}"/"1.png",size)
   check(sha(data)==RASTER[sid],"original pixel pin")
   if sid==12:
    check(all((d/"raster"/f"DefineSprite_{n}"/"1.png").read_bytes()==data for n in (13,14)),"source clips share exact pixel bytes")
   file=name+".png";(out/file).write_bytes(data)
   l,r,t,b=box(shape)
   assets.append(dict(id="stage-"+name,url=file,width=size[0],height=size[1],sha256=sha(data),byteLength=len(data),symbolId=sid,frame=1,cropOriginTwips=dict(x=l,y=t)))
 layers=[dict(id="bg",plane="bg",space="screen",assetId="stage-bg",url="bg.png",depth=1,x=0,y=0,width=800,height=600),
  dict(id="map",plane="map",space="world",assetId="stage-map",url="map.png",depth=3,x=0,y=(-1604-9760+yshift)/20,width=1307*sx,height=1000)]
 fx,fy=8610/20,(3530+yshift)/20
 for d,sid,x in front:
  # AS3 child.getBounds(front) is parent-local; only front x/y added,
  # not parent scale. Draw uses placed parent scale independently.
  y=fy+1261/20
  layers.append(dict(id=f"front-{d:02d}",plane="front",space="world",assetId="stage-front-post",url="front-post.png",depth=d,
   rootDepth=6,symbolId=sid,x=fx+x/20*sx,y=y,width=32*sx,height=192,
   opticalBounds=dict(x=fx+x/20,y=y,width=32,height=192)))
 geometry=dict(id="zoulang",left=0,right=pos("line_right")["x"],bottom=600,playerBottom=pos("line_player_bottom")["y"],
  stageWidth=1307,placedStageWidthEstimate=1307*sx,stageHeight=600,p1pos=pos("p1"),p2pos=pos("p2"),floors=[])
 m=dict(version=1,stage="zoulang",sourceMember=MAP,sourceSha256=SOURCE,rasterizer="FFDec 26.6.0; sprite frames at zoom 1",
  view=dict(width=800,height=600),mapBottom=600,layerOrder=["bg","map","actors","front_fix","front"],absentPlanes=["front_fix"],
  frontParallax=.1,assets=assets,layers=layers,geometry=geometry,music=dict(url="../liuhunjie/village.mp3",sourceMember=MUSIC,sha256=VILLAGE,byteLength=len(track)))
 data=(json.dumps(m,indent=2)+"\n").encode();(out/"stage.json").write_bytes(data);print(sha(data))

if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for n in ["archive","jar","output"]:p.add_argument(n,type=Path)
 a=p.parse_args();export(a.archive,a.jar,a.output)
