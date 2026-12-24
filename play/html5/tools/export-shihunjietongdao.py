#!/usr/bin/env python3
"""Original Soul Society passage, direct foreground and original cave track."""
import argparse,json,runpy,tempfile,zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
T=Path(__file__).parent
X=runpy.run_path(str(T/"export-xianshi.py"))
W=runpy.run_path(str(T/"export-stock-first-j.py"))
L=runpy.run_path(str(T/"export-stock-loading-chrome.py"))
sha,check=W["sha"],W["require"]
MAP,MUSIC="assets/map/shihunjietongdao.swf","assets/bgm/shandong.mp3"
SOURCE="21871f6f0e1d7a1207fc8f6c32e131242bbea1c9123d1c29aea15b4a49b7960a"
TRACK="2046c2de52b094a25e8847856a31c5efc0ccbb2ccf300458a319d4b10493ef33"
RASTER={3:"f95256d88d64ae57f4a42c66fc10838c70ea6794b57802a56d8cb7508c2f7b7e",
 6:"9d81508277009bde26741a51e8f3b98cc9b7a2dc6868f5734d6523c6a7ecd03b",
 9:"9212cc84bddd335984ca109e056069eec156c3c0ef42d70d6445de78a8bab283"}

def export(archive,jar,out):
 check(sha(archive.read_bytes())==X["EMBEDDED_ZIP"] and sha(jar.read_bytes())==L["FFDEC"],"original ZIP/JAR")
 with zipfile.ZipFile(archive) as z:
  node=ET.fromstring(z.read("assets/config/map.xml")).find(".//map[@id='shihunjietongdao']")
  check(node.get("name")=="尸魂界通道" and node.find("file").get("url")==MAP and node.find("bgm").get("url")==MUSIC,"registry")
  source,track=z.read(MAP),z.read(MUSIC)
 check(sha(source)==SOURCE and sha(track)==TRACK and len(track)==100846,"original source bytes")
 root=W["load_timeline"](source);ident,color=W["IDENTITY"],W["COLOR_IDENTITY"]
 def placements(stream):
  stream=list(stream);check(sum(k==1 for k,_ in stream)==1,"static source")
  return W["tracked_frames"](stream,{1})[1][1]
 def children(n):return placements(W["tags"](W["definition"](root,39,n),4))
 def box(n,k=2):return W["rect"](W["definition"](root,k,n),2)[0]
 reg={v[2]:(d,v[0],v[1]) for d,v in placements(root).items()}
 check(reg=={"bg":(1,3,ident),"map":(3,6,(65539,0,0,65536,0,-1604)),
  "front":(5,9,(65539,0,0,65536,8610,3330)),"p2":(8,15,(65536,0,0,65536,12742,7300)),
  "p1":(13,18,(65536,0,0,65536,7482,7300)),"line_left":(18,23,(65536,0,0,65536,0,-2473)),
  "line_bottom":(21,26,(65536,0,0,65536,-5481,7903)),"line_right":(24,28,(65536,0,0,65536,20000,-2473)),
  "line_player_bottom":(27,31,(65536,0,0,65536,-5481,7303))},"exact source root; no floor container")
 check(children(3)=={1:(2,ident,None,color)} and children(6)=={1:(5,ident,None,color)}
   and children(9)=={2:(8,ident,None,color)},"exact direct source layers, no logo or optical MovieClip")
 check(box(2)==(0,16000,0,12000) and box(5)==(0,20000,-980,9520) and box(8,22)==(-19108,20172,3110,4570),"original source bounds")
 yshift=12000-reg["line_bottom"][2][5];pos=lambda name:dict(x=reg[name][2][4]/20,y=(reg[name][2][5]+yshift)/20)
 out.mkdir(parents=True,exist_ok=False);assets=[];layers=[]
 (out/"shandong.mp3").write_bytes(track)
 with tempfile.TemporaryDirectory() as tmp:
  d=Path(tmp);swf=d/"shihunjietongdao.swf";swf.write_bytes(source)
  L["ffdec_export"](jar,swf,d/"raster","sprite","png",(3,6,9),"java","3:1,6:1,9:1")
  for sid,shape,k,name,size in [(3,2,2,"bg",(800,600)),(6,5,2,"map",(1000,525)),(9,8,22,"front",(1964,73))]:
   data=X["validate_png"](d/"raster"/f"DefineSprite_{sid}"/"1.png",size)
   check(sha(data)==RASTER[sid],"original pixel pin")
   file=name+".png";(out/file).write_bytes(data);l,r,t,b=box(shape,k)
   assets.append(dict(id="stage-"+name,url=file,width=size[0],height=size[1],sha256=sha(data),byteLength=len(data),symbolId=sid,frame=1,cropOriginTwips=dict(x=l,y=t)))
   depth,_,m=reg[name];sx,sy=m[0]/65536,m[3]/65536
   # #9's only child is DefineShape2 #8, so MapMain.renderOptical
   # does not change its alpha. It still follows the source parallax.
   layers.append(dict(id=name,plane=name,space="screen" if name=="bg" else "world",assetId="stage-"+name,
     url=file,depth=depth,x=(m[4]+l*sx)/20,y=(m[5]+t*sy+(0 if name=="bg" else yshift))/20,width=size[0]*sx,height=size[1]*sy))
 geometry=dict(id="shihunjietongdao",left=0,right=pos("line_right")["x"],bottom=600,playerBottom=pos("line_player_bottom")["y"],
  stageWidth=1000,placedStageWidthEstimate=1000*65539/65536,stageHeight=600,p1pos=pos("p1"),p2pos=pos("p2"),floors=[])
 m=dict(version=1,stage="shihunjietongdao",sourceMember=MAP,sourceSha256=SOURCE,rasterizer="FFDec 26.6.0; sprite frames at zoom 1",
  view=dict(width=800,height=600),mapBottom=600,layerOrder=["bg","map","actors","front_fix","front"],absentPlanes=["front_fix"],frontParallax=.1,
  assets=assets,layers=layers,geometry=geometry,music=dict(url="shandong.mp3",sourceMember=MUSIC,sha256=TRACK,byteLength=len(track)))
 data=(json.dumps(m,indent=2)+"\n").encode();(out/"stage.json").write_bytes(data);print(sha(data))

if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for n in ["archive","jar","output"]:p.add_argument(n,type=Path)
 a=p.parse_args();export(a.archive,a.jar,a.output)
