#!/usr/bin/env python3
"""Original Sokyoku stage, exact three authored platforms, no front layers."""
import argparse,json,runpy,tempfile,zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
T=Path(__file__).parent
X=runpy.run_path(str(T/"export-xianshi.py"))
W=runpy.run_path(str(T/"export-stock-first-j.py"))
L=runpy.run_path(str(T/"export-stock-loading-chrome.py"))
sha,check=W["sha"],W["require"]
MAP,MUSIC="assets/map/shuangji.swf","assets/bgm/wind.mp3"
SOURCE="95cddd48134f00192f49c5816a8257e8ebdf67e8afad57960a7f2a46ebe4e423"
TRACK="608b165a453d429d3a9542411ad81e5954032cc1b0137eb537e5d7af7e31866c"
RASTER={3:"1afd2dc6bc4436319e19955dff4df561c5198a2c21f6770f88019b7010f6cdad",
 9:"a0fcfa31dc85e4b28249e0d823d4638687bcd66fe567c0ee06b691b598398c23"}

def export(archive,jar,out):
 check(sha(archive.read_bytes())==X["EMBEDDED_ZIP"] and sha(jar.read_bytes())==L["FFDEC"],"original ZIP/JAR")
 with zipfile.ZipFile(archive) as z:
  node=ET.fromstring(z.read("assets/config/map.xml")).find(".//map[@id='shuangji']")
  check(node.get("name")=="双极" and node.find("file").get("url")==MAP and node.find("bgm").get("url")==MUSIC,"registry")
  source,track=z.read(MAP),z.read(MUSIC)
 check(sha(source)==SOURCE and sha(track)==TRACK and len(track)==124234,"original source bytes")
 root=W["load_timeline"](source);ident,color=W["IDENTITY"],W["COLOR_IDENTITY"]
 def placements(stream):
  stream=list(stream);check(sum(k==1 for k,_ in stream)==1,"static source")
  return W["tracked_frames"](stream,{1})[1][1]
 def children(n):return placements(W["tags"](W["definition"](root,39,n),4))
 def box(n,k=2):return W["rect"](W["definition"](root,k,n),2)[0]
 reg={v[2]:(d,v[0],v[1]) for d,v in placements(root).items()}
 check(reg=={"bg":(1,3,ident),"map":(3,9,(65539,0,0,65536,0,-1604)),
  "p2":(6,14,(65536,0,0,65536,12742,7340)),"p1":(11,17,(65536,0,0,65536,7482,7340)),
  "floor":(16,20,(65536,0,0,65536,5,5787)),"line_left":(22,25,(65536,0,0,65536,0,-2473)),
  "line_bottom":(25,28,(65536,0,0,65536,-5481,7903)),"line_right":(28,30,(65536,0,0,65536,20000,-2473)),
  "line_player_bottom":(31,33,(65536,0,0,65536,-5481,7343))},"exact original root; no foreground")
 check(children(3)=={1:(2,ident,None,color)} and children(9)=={1:(5,ident,None,color),2:(8,(65536,0,0,65536,2526,6939),"logo4399",color)},"source bg/map/logo")
 specs=[(1,"ban2",39736,5471,-312),(3,"ban3",33742,0,-2437),(5,"ban4",27314,13103,-2437)]
 check(children(20)=={d:(19,(sx,0,0,23300,x,y),name,color) for d,name,sx,x,y in specs}
  and children(19)=={1:(18,ident,None,color)} and box(18,32)==(0,16500,0,1200),"exact three marker bounds")
 check(box(2)==(0,16000,0,12000) and box(5)==(11,20008,4750,9489),"original art crop")
 yshift=12000-reg["line_bottom"][2][5];pos=lambda name:dict(x=reg[name][2][4]/20,y=(reg[name][2][5]+yshift)/20)
 fm=reg["floor"][2]
 floors=[dict(xFrom=(fm[4]+x)/20,xTo=(fm[4]+x)/20+825*sx/65536,y=(fm[5]+y+yshift)/20) for _,_,sx,x,y in specs]
 out.mkdir(parents=True,exist_ok=False);assets=[];layers=[]
 with tempfile.TemporaryDirectory() as tmp:
  d=Path(tmp);swf=d/"shuangji.swf";swf.write_bytes(source)
  L["ffdec_export"](jar,swf,d/"raster","sprite","png",(3,9),"java","3:1,9:1")
  for sid,shape,name,size in [(3,2,"bg",(800,600)),(9,5,"map",(1000,237))]:
   data=X["validate_png"](d/"raster"/f"DefineSprite_{sid}"/"1.png",size)
   check(sha(data)==RASTER[sid],"original pixel pin")
   file=name+".png";(out/file).write_bytes(data);l,r,t,b=box(shape)
   assets.append(dict(id="stage-"+name,url=file,width=size[0],height=size[1],sha256=sha(data),byteLength=len(data),symbolId=sid,frame=1,cropOriginTwips=dict(x=l,y=t)))
   depth,_,m=reg[name];sx,sy=m[0]/65536,m[3]/65536
   layers.append(dict(id=name,plane=name,space="screen" if name=="bg" else "world",assetId="stage-"+name,
     url=file,depth=depth,x=(m[4]+l*sx)/20,y=(m[5]+t*sy+(0 if name=="bg" else yshift))/20,width=size[0]*sx,height=size[1]*sy))
   if name=="map":stage_width=(r-l)/20;placed_width=stage_width*sx
 geometry=dict(id="shuangji",left=0,right=pos("line_right")["x"],bottom=600,playerBottom=pos("line_player_bottom")["y"],
  stageWidth=stage_width,placedStageWidthEstimate=placed_width,stageHeight=600,p1pos=pos("p1"),p2pos=pos("p2"),floors=floors)
 m=dict(version=1,stage="shuangji",sourceMember=MAP,sourceSha256=SOURCE,rasterizer="FFDec 26.6.0; sprite frames at zoom 1",
  view=dict(width=800,height=600),mapBottom=600,layerOrder=["bg","map","actors","front_fix","front"],absentPlanes=["front_fix","front"],
  assets=assets,layers=layers,geometry=geometry,music=dict(url="../jianchang/wind.mp3",sourceMember=MUSIC,sha256=TRACK,byteLength=len(track)))
 data=(json.dumps(m,indent=2)+"\n").encode();(out/"stage.json").write_bytes(data);print(sha(data))

if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for n in ["archive","jar","output"]:p.add_argument(n,type=Path)
 a=p.parse_args();export(a.archive,a.jar,a.output)
