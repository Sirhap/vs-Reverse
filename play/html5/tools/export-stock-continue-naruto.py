#!/usr/bin/env python3
"""Extract original base Naruto F2/737 defeat (失败) frames from the user ZIP."""
import argparse,json,runpy,tempfile,zipfile
from pathlib import Path
from PIL import Image
T=Path(__file__).parent
V=runpy.run_path(str(T/"export-stock-winner-actors.py"));W=V["_j"]
sha,check=W["sha"],W["require"]
def export(archive,jar,out):
    raw=archive.read_bytes();check(sha(raw)=="ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14" and sha(jar.read_bytes())==V["FFDEC_SHA"],"original ZIP or FFDec")
    with zipfile.ZipFile(archive) as z:source=z.read("assets/fighter/naruto.swf")
    digest,actor,*_=W["SOURCE"]["naruto"];check(sha(source)==digest,"wrong form")
    root=W["load_timeline"](source);outer=V["CONFIG"]["naruto"]["outer"]
    check(W["frame_states"](root,2)[1][1]=={1:(actor,outer,"mc")},"wrong root")
    get=lambda k,i:W["definition"](root,k,i)
    rows=list(W["tags"](get(39,actor),4));states=W["tracked_frames"](rows,set(range(1228,1249)))
    f=1
    for k,p in rows:
        if k==1:f+=1
        elif 1228<=f<=1248:check(k not in (15,89),"unexpected loser sound")
    order=[];bounds={};inner=(65536,0,0,65536,-313,-613)
    for f,(label,slots) in states.items():
        shape=698+2*((f-1228)//2)
        check(label==("失败" if f==1228 else None) and set(slots)=={1,23} and slots[1][0]==10 and slots[1][2]=="AImain" and slots[23]==(shape,inner,None,W["COLOR_IDENTITY"]),"wrong source loss frame")
        order.append(shape);bounds[shape]=W["rect"](get(2,shape),2)[0]
    with tempfile.TemporaryDirectory() as tmp:
        folder=Path(tmp);swf=folder/"naruto.swf";swf.write_bytes(source)
        images=V["render_shapes"](jar,swf,bounds,folder/"png","png");clips={}
        for i in sorted(images):
            x,xx,y,yy=bounds[i];im=Image.open(images[i]).convert("RGBA")
            check(im.size==((xx-x)//20,(yy-y)//20) and all(v%20==0 for v in (x,xx,y,yy)),"shape bounds")
            clips[i]=(*im.size,im.tobytes(),i,(x,y))
    png,w,h,cells=W["build_atlas"](clips)
    frames=[]
    for i in order:
        x,_,y,_=bounds[i];frames.append(dict(shape=i,src=cells[i],x=(outer[4]+inner[4]+x)/20,y=(outer[5]+outer[3]*(inner[5]+y)/65536)/20,height=cells[i][3]*outer[3]/65536,rgba=sha(clips[i][2])))
    m=dict(schema="bvn33-continue-naruto/v1",source=digest,actor=737,start=1228,stop=1248,frames=frames,image=dict(file="lose.png",bytes=len(png),sha256=sha(png),width=w,height=h))
    out.mkdir(exist_ok=True,parents=True);(out/"lose.png").write_bytes(png);b=(json.dumps(m,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(b);print(sha(b))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for key in ("archive","jar","output"):p.add_argument(key,type=Path)
    a=p.parse_args();export(a.archive,a.jar,a.output)
