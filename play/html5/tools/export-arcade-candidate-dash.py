"""Extract the two original first-form ground dash timelines, body markers and tinted shadow cells."""
import json, math, runpy, sys
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
T=runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
J=T["_SPRITES"];W=runpy.run_path(str(Path(__file__).with_name("export-stock-walk.py")))
cfg={"sakura":("8e8c07a5ac4a2fb9ba2f516e792d4993456cd0f66cb52361498da8c8c8a22099",629,28,29,40,43,(150,0,150),14,13,-464),
     "sasuke":("381e2c4555b64aba45d3b3bfe2074e3f6799ec984c4eba0a9ac6144f5d23a105",548,32,33,44,47,(28,99,207),6,5,-454)}
def run(raw,src,jar,id,dest):
    pin,actor,start,launch,brake,end,color,marker,shape,oy=cfg[id]
    assert W["sha"](raw)==pin and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
    root=W["load_timeline"](raw);get=lambda kind,s:W["definition"](root,kind,s)
    outer=(65536,0,0,65582,-11,oy)
    assert W["frame_states"](root,2)[1][1]=={1:(actor,outer,"mc")}
    states=J["tracked_frames"](W["tags"](get(39,actor),4),set(range(start,end)))
    keys=[];body=None;bm=[]
    for f,(label,layers) in states.items():
        assert label==("瞬步" if f==start else None)
        assert sorted(v[2] or "" for v in layers.values())==["","AImain","bdmn"]
        sid,m,n,c=next(v for v in layers.values() if v[2] is None)
        assert c==J["COLOR_IDENTITY"] and m[:4]==W["IDENTITY"][:4]
        bid,bmatrix,_,_=next(v for v in layers.values() if v[2]=="bdmn");assert bid==marker
        if body is None:body=bmatrix
        assert body==bmatrix
        key=(sid,m)
        if key not in keys:keys.append(key)
        bm.append(keys.index(key))
    assert W["frame_states"](W["tags"](get(39,marker),4),1)[0][1]=={1:(shape,W["IDENTITY"],None)} and W["rect"](get(32,shape),2)[0]==(0,1319,0,810)
    ids=sorted(set(s for s,m in keys));clips={}
    with TemporaryDirectory() as temp:
        d=Path(temp)
        for fmt in ["png","svg"]:T["ffdec"](jar,src,d/fmt,None,",".join(map(str,ids)),"shape",fmt)
        for sid in ids:
            (l,r,t,b),_=W["rect"](get(2,sid),2)
            assert T["translated_origin"](next((d/"svg").rglob(f"{sid}.svg")))==(-l/20,-t/20)
            im=Image.open(next((d/"png").rglob(f"{sid}.png"))).convert("RGBA")
            assert im.size==(math.ceil((r-l)/20),math.ceil((b-t)/20))
            clips[sid]=(*im.size,im.tobytes(),sid,(l,t))
    png,w,h,rs=W["build_atlas"](clips)
    def tint(px):
        c=bytearray(px)
        for i in range(0,len(c),4):
            if c[i+3]:
                for j,v in enumerate(color):c[i+j]=min(255,c[i+j]+v)
        return bytes(c)
    sh,sw,shh,srs=W["build_atlas"]({s:(iw,ih,tint(p),index,off) for s,(iw,ih,p,index,off) in clips.items()})
    assert (sw,shh,srs)==(w,h,rs)
    def pos(m,l,t):return [(outer[4]+m[4]+l)/20,(outer[5]+outer[3]/65536*(m[5]+t))/20]
    rows=[]
    for sid,m in keys:
        iw,ih,px,i,(l,t)=clips[sid];rows.append(dict(shape=sid,src=rs[sid],dest=[*pos(m,l,t),iw,ih*outer[3]/65536],pixels=W["sha"](px)))
    files={"dash.png":png,"shadow.png":sh}
    manifest=dict(schema="bvn33-ground-dash/1",id=id,source=pin,actor=actor,first=start,launch=launch,brake=brake,idle=end,offset=color,
        width=w,height=h,cells=rows,frames=bm,body=[*pos(body,0,0),1319*body[0]/65536/20,810*body[3]*outer[3]/65536**2/20],files={k:W["sha"](v) for k,v in files.items()})
    dest.mkdir(parents=True,exist_ok=True)
    for n,b in files.items():(dest/n).write_bytes(b)
    b=(json.dumps(manifest,separators=(",",":"))+"\n").encode();(dest/"manifest.json").write_bytes(b);print(id,W["sha"](b),len(bm),len(rows))
if __name__=="__main__":
    src,jar,dest=map(Path,sys.argv[1:])
    for id in cfg:p=src/(id+".swf");run(p.read_bytes(),p,jar,id,dest/id)
