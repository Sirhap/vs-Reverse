#!/usr/bin/env python3
"""Original Jingyantin, eleven authored platforms and one optical MovieClip."""
import argparse,json,runpy,tempfile,zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
T=Path(__file__).parent
X=runpy.run_path(str(T/"export-xianshi.py"))
W=runpy.run_path(str(T/"export-stock-first-j.py"))
L=runpy.run_path(str(T/"export-stock-loading-chrome.py"))
sha,check=W["sha"],W["require"]
MAP,MUSIC="assets/map/jingyantin.swf","assets/bgm/wind.mp3"
SOURCE="9bcf3e1cf9cd20886694dabebda4527d7148337bc94cf0ec16adcdb3e0ce8302"
TRACK="608b165a453d429d3a9542411ad81e5954032cc1b0137eb537e5d7af7e31866c"
RASTER={3:"5f0669941b65b8d3cc52069daa9dae5bde1cb70daa6524ba92ad0d16c271ee13",
 9:"4877baffd86f10f178248ec9ace1af2a2f07a5963cea00f800f87296580e0174",
 12:"d0daf103af05da2ca180163ff8583dda9de91017ff3a36e65a640149f4a80dbc"}

def export(archive,jar,out):
 check(sha(archive.read_bytes())==X["EMBEDDED_ZIP"] and sha(jar.read_bytes())==L["FFDEC"],"original ZIP/JAR")
 with zipfile.ZipFile(archive) as z:
  node=ET.fromstring(z.read("assets/config/map.xml")).find(".//map[@id='jingyantin']")
  check(node.get("name")=="静涎亭" and node.find("file").get("url")==MAP and node.find("bgm").get("url")==MUSIC,"registry")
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
  "front":(6,13,(65539,0,0,65536,8610,3330)),
  "p2":(8,18,(65536,0,0,65536,12742,7300)),"p1":(13,21,(65536,0,0,65536,7482,7300)),
  "floor":(18,24,(65536,0,0,65536,5,5747)),"line_left":(40,29,(65536,0,0,65536,0,-2473)),
  "line_bottom":(43,32,(65536,0,0,65536,-5481,7903)),"line_right":(46,34,(65536,0,0,65536,20000,-2473)),
  "line_player_bottom":(49,37,(65536,0,0,65536,-5481,7303))},"exact original root")
 check(children(3)=={1:(2,ident,None,color)} and children(9)=={1:(5,ident,None,color),2:(8,(65536,0,0,65536,12625,7679),"logo4399",color)},"source bg/map/logo")
 specs=[(1,"ban2",13595,696,-960),(3,"ban4",18840,6210,-980),(5,"ban6",12187,15495,-1000),
  (7,"ban7",11154,15657,-4201),(9,"ban8",11154,15737,-6261),(11,"ban9",5160,8016,-5467),
  (13,"ban10",14058,6815,-6267),(15,"ban11",14058,6955,-8828),(17,"ban12",9688,15855,-8828),
  (19,"ban13",23516,-24,-3326),(21,"ban14",23516,-24,-1546)]
 check(children(24)=={d:(23,(sx,0,0,23300,x,y),name,color) for d,name,sx,x,y in specs}
  and children(23)=={1:(22,ident,None,color)} and box(22,32)==(0,16500,0,1200),"exact eleven marker bounds")
 check(children(13)=={1:(12,(65536,0,0,65536,441,-3069),None,color)} and children(12)=={1:(11,ident,None,color)}
  and box(11)==(0,1319,0,7659),"original optical child clip")
 check(box(2)==(0,16000,0,12000) and box(5)==(0,19998,-5340,9518),"original art crop")
 yshift=12000-reg["line_bottom"][2][5];pos=lambda name:dict(x=reg[name][2][4]/20,y=(reg[name][2][5]+yshift)/20)
 fm=reg["floor"][2]
 floors=[dict(xFrom=(fm[4]+x)/20,xTo=(fm[4]+x)/20+825*sx/65536,y=(fm[5]+y+yshift)/20) for _,_,sx,x,y in specs]
 out.mkdir(parents=True,exist_ok=False);assets=[];layers=[]
 with tempfile.TemporaryDirectory() as tmp:
  d=Path(tmp);swf=d/"jingyantin.swf";swf.write_bytes(source)
  L["ffdec_export"](jar,swf,d/"raster","sprite","png",(3,9,12),"java","3:1,9:1,12:1")
  for sid,shape,name,size in [(3,2,"bg",(800,600)),(9,5,"map",(1000,743)),(12,11,"front",(66,383))]:
   data=X["validate_png"](d/"raster"/f"DefineSprite_{sid}"/"1.png",size)
   check(sha(data)==RASTER[sid],"original pixel pin")
   file=name+".png";(out/file).write_bytes(data);l,r,t,b=box(shape)
   assets.append(dict(id="stage-"+name,url=file,width=size[0],height=size[1],sha256=sha(data),byteLength=len(data),symbolId=sid,frame=1,cropOriginTwips=dict(x=l,y=t)))
   depth,_,m=reg[name];sx,sy=m[0]/65536,m[3]/65536
   x,y=(m[4]+l*sx)/20,(m[5]+t*sy+(0 if name=="bg" else yshift))/20
   if name=="front":
    # Original optical child bounds are parent-local + parent translation; the
    # drawing additionally scales the horizontal child offset and raster.
    layers.append(dict(id="front-01",plane="front",space="world",assetId="stage-front",url=file,
      depth=1,rootDepth=depth,symbolId=12,x=x+441/20*sx,y=y-3069/20,width=66*sx,height=383,
      opticalBounds=dict(x=x+441/20,y=y-3069/20,width=(r-l)/20,height=(b-t)/20)))
   else:
    layers.append(dict(id=name,plane=name,space="screen" if name=="bg" else "world",assetId="stage-"+name,
      url=file,depth=depth,x=x,y=y,width=size[0]*sx,height=size[1]*sy))
   if name=="map":stage_width=(r-l)/20;placed_width=stage_width*sx
 geometry=dict(id="jingyantin",left=0,right=pos("line_right")["x"],bottom=600,playerBottom=pos("line_player_bottom")["y"],
  stageWidth=stage_width,placedStageWidthEstimate=placed_width,stageHeight=600,p1pos=pos("p1"),p2pos=pos("p2"),floors=floors)
 m=dict(version=1,stage="jingyantin",sourceMember=MAP,sourceSha256=SOURCE,rasterizer="FFDec 26.6.0; sprite frames at zoom 1",
  view=dict(width=800,height=600),mapBottom=600,layerOrder=["bg","map","actors","front_fix","front"],absentPlanes=["front_fix"],frontParallax=.1,
  assets=assets,layers=layers,geometry=geometry,music=dict(url="../jianchang/wind.mp3",sourceMember=MUSIC,sha256=TRACK,byteLength=len(track)))
 data=(json.dumps(m,indent=2)+"\n").encode();(out/"stage.json").write_bytes(data);print(sha(data))

if __name__=="__main__":
 p=argparse.ArgumentParser(description=__doc__)
 for n in ["archive","jar","output"]:p.add_argument(n,type=Path)
 a=p.parse_args();export(a.archive,a.jar,a.output)
