#!/usr/bin/env python3
"""Original Neji F26–39 ground dash. Only the first, last and held streak poses exist."""
import argparse,json,math,runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
N=runpy.run_path(str(Path(__file__).with_name("export-stock-neji.py")))
W,J,T,OUT=N["W"],N["J"],N["T"],N["OUT"]
def export(src,jar,out):
    raw=src.read_bytes();assert W["sha"](raw)==N["SHA"] and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
    root=W["load_timeline"](raw);get=lambda k,i:W["definition"](root,k,i)
    assert W["frame_states"](root,2)[1][1]=={1:(539,OUT,"mc")}
    ts=list(W["tags"](get(39,539),4));start,end=26,40;frames=J["tracked_frames"](ts,set(range(start,end)))
    assert W["u16"](get(39,539),2)==1217 and len(frames)==14
    assert W["frame_states"](W["tags"](get(39,11),4),1)[0][1]=={1:(10,W["IDENTITY"],None)}
    assert W["rect"](get(32,10),2)[0]==(0,1319,0,810)
    i=1
    for k,b in ts:
        if start<=i<end:assert k not in (15,89),"audio comes only from shared effect at F29"
        if k==1:i+=1
    child=W["frame_states"](W["tags"](get(39,25),4),18)
    cells=[];seq=[];bodies=[];body=None
    for f,(label,slots) in frames.items():
        assert label==("瞬步" if f==start else None) and all(r[2] in (None,"AImain","bdmn") for r in slots.values())
        rect=next((r for r in slots.values() if r[2]=="bdmn"),None);bodies.append(rect is not None)
        assert (rect is not None)==(f==26 or f>=35)
        if rect:
            assert rect[0]==11 and rect[1][1:3]==(0,0)
            body=body or rect[1];assert body==rect[1]
        visible=[r for r in slots.values() if r[2] is None]
        if 29<=f<=32:assert not visible;seq.append(None);continue
        assert len(visible)==1
        sid,m,_,col=visible[0];assert col==J["COLOR_IDENTITY"] and m[:4]==W["IDENTITY"][:4]
        if f>=37:
            # On its placement wall renderAnimate advances new child #25 from F1 to F2.
            assert sid==25
            leaf,mat,n=W["visual_slot"](child[f-37+1][1]);assert mat==W["IDENTITY"] and n is None
        else:leaf=sid;assert leaf==(39 if f in [26,35,36] else 41)
        key=(leaf,m)
        if key not in cells:cells.append(key)
        seq.append(cells.index(key))
    assert [r[0] for r in cells]==[39,41,14,16]
    ids=[r[0] for r in cells];clips={}
    with TemporaryDirectory() as temp:
        d=Path(temp)
        for fmt in ("png","svg"):T["ffdec"](jar,src,d/fmt,None,",".join(map(str,ids)),"shape",fmt)
        for i in ids:
            (l,r,t,b),_=W["rect"](get(2,i),2)
            assert T["translated_origin"](next((d/"svg").rglob(f"{i}.svg")))==(-l/20,-t/20)
            im=Image.open(next((d/"png").rglob(f"{i}.png"))).convert("RGBA")
            assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
            clips[i]=(*im.size,im.tobytes(),None,(l,t))
    png,w,h,rs=W["build_atlas"](clips)
    ax,ay=OUT[0]/65536,OUT[3]/65536
    def pos(m,l,t):return [(OUT[4]+ax*(m[4]+l))/20,(OUT[5]+ay*(m[5]+t))/20]
    rows=[]
    for sid,m in cells:
        iw,ih,px,_,(l,t)=clips[sid];rows.append(dict(shape=sid,src=rs[sid],dest=[*pos(m,l,t),iw*ax,ih*ay],pixels=W["sha"](px)))
    doc=dict(schema="bvn33-ground-dash/1",id="neji",actor=539,source=N["SHA"],first=start,launch=29,brake=33,idle=end,offset=None,
             files={"dash.png":W["sha"](png)},cells=rows,frames=seq,bodies=bodies,
             body=[*pos(body,0,0),ax*1319*body[0]/65536/20,ay*810*body[3]/65536/20],width=w,height=h)
    b=(json.dumps(doc,separators=(",",":"))+"\n").encode()
    out.mkdir(parents=True,exist_ok=True);(out/"dash.png").write_bytes(png);(out/"manifest.json").write_bytes(b);print(W["sha"](b))
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ["src","jar","out"]:p.add_argument(n,type=Path)
    a=p.parse_args();export(a.src,a.jar,a.out)
