#!/usr/bin/env python3
"""Export F2/642 Ichigo's true 失败 animation, not KO or victory cells."""
import argparse,json,runpy,tempfile,zipfile
from io import BytesIO
from pathlib import Path
from PIL import Image
T=Path(__file__).parent
V=runpy.run_path(str(T/"export-stock-winner-actors.py"));W=V["_j"];F=runpy.run_path(str(T/"export-stock-update-font.py"))
sha,check=W["sha"],W["require"]

def export(main,jar,out):
    raw=main.read_bytes();check(sha(raw)==F["MAIN_SHA"] and sha(jar.read_bytes())==V["FFDEC_SHA"],"main or FFDec")
    with zipfile.ZipFile(BytesIO(raw[F["ZIP_OFFSET"]:F["ZIP_OFFSET"]+F["ZIP_SIZE"]])) as z:source=z.read("assets/fighter/ichigo.swf")
    digest,actor,*_=W["SOURCE"]["ichigo"];check(sha(source)==digest,"wrong form")
    root=W["load_timeline"](source);outer=V["CONFIG"]["ichigo"]["outer"]
    check(W["frame_states"](root,2)[1][1]=={1:(actor,outer,"mc")},"wrong root")
    get=lambda k,i:W["definition"](root,k,i)
    rows=list(W["tags"](get(39,actor),4));states=W["tracked_frames"](rows,set(range(971,992)))
    f=1
    for k,p in rows:
        if k==1:f+=1
        elif 971<=f<=991:check(k not in (15,89),"unexpected loser sound")
    order=[];bounds={};inner=(65536,0,0,65536,-1279,-986)
    for f,(label,slots) in states.items():
        shape=594 if f==991 else 578+2*((f-971)//2)
        check(label==("失败" if f==971 else None) and set(slots)=={1,23} and slots[1][0]==17 and slots[1][2]=="AImain" and
              slots[23]==(shape,inner,None,W["COLOR_IDENTITY"]),"wrong registered loss frame")
        order.append(shape);bounds[shape]=W["rect"](get(2,shape),2)[0]
    with tempfile.TemporaryDirectory() as tmp:
        folder=Path(tmp);swf=folder/"ichigo.swf";swf.write_bytes(source)
        images=V["render_shapes"](jar,swf,bounds,folder/"png","png");clips={}
        for i in sorted(images):
            x,xx,y,yy=bounds[i];im=Image.open(images[i]).convert("RGBA")
            check(im.size==((xx-x)//20,(yy-y)//20) and all(v%20==0 for v in (x,xx,y,yy)),"shape bounds")
            clips[i]=(*im.size,im.tobytes(),i,(x,y))
    png,w,h,cells=W["build_atlas"](clips)
    frames=[]
    for i in order:
        x,_,y,_=bounds[i];frames.append(dict(shape=i,src=cells[i],x=(outer[4]+inner[4]+x)/20,y=(outer[5]+inner[5]+y)/20,rgba=sha(clips[i][2])))
    m=dict(schema="bvn33-continue-ichigo/v1",source=digest,actor=642,start=971,stop=991,frames=frames,
           image=dict(file="lose.png",bytes=len(png),sha256=sha(png),width=w,height=h))
    out.mkdir(exist_ok=True,parents=True);(out/"lose.png").write_bytes(png)
    b=(json.dumps(m,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(b);print(sha(b))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for key in ("main","jar","output"):p.add_argument(key,type=Path)
    a=p.parse_args();export(a.main,a.jar,a.output)
