"""Extract original first-form ground dash timelines, body markers and tinted shadow cells."""
import json, math, runpy, sys
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
T=runpy.run_path(str(Path(__file__).with_name("export-stock-title-menu.py")))
J=T["_SPRITES"];W=runpy.run_path(str(Path(__file__).with_name("export-stock-walk.py")))
cfg={"uryuu":("1224472145049519f8ac333304a8189fc440eb53ef2c78b5cc142dd1e4c2db2e",387,30,31,38,43,(0,150,255),9,8,(65536,0,0,65582,-10,-469)),
     "orochimaru":("91cf49183fc1b4f93506f8c9921d41f9e7050f04453c1d03b54cb83bf851bcf5",559,27,30,37,42,None,8,7,(58248,0,0,58289,-10,-429)),
     "naruto_xianren":("906766771c17e67a497080469317e3dcd2a50c606b1b7aaa662156d14c98b532",539,30,31,38,42,None,7,6,(65536,0,0,65544,0,-480)),
     "juggo":("bdbffffea888385bc7c62966a9a9d2ea08f187b92eb72cd0b55daf0f653fd327",505,26,27,36,40,(100,40,0),5,4,(65536,0,0,65582,-13,-478)),
     "sasuke_xz":("3ef0a63e67b47b1ed8bfe469c06ecd6959fab589795fc7a99a7d53d502cebb94",602,20,23,28,30,None,5,4,(65536,0,0,65582,-11,-454)),
     "sakura":("8e8c07a5ac4a2fb9ba2f516e792d4993456cd0f66cb52361498da8c8c8a22099",629,28,29,40,43,(150,0,150),14,13,(65536,0,0,65582,-11,-464)),
     "sasuke":("381e2c4555b64aba45d3b3bfe2074e3f6799ec984c4eba0a9ac6144f5d23a105",548,32,33,44,47,(28,99,207),6,5,(65536,0,0,65582,-11,-454)),
     "lee":("0eb3cf57729b22d77e52e674e1889c631d992b2e702bf0d33276445e95a2b443",472,27,28,35,38,(0,200,0),42,41,(57943,0,0,56692,18,-401)),
     "gaara":("135efe01dae37992def9ced356a3c5154cfeb7c01d638e13a0adffd0e20133c1",500,25,28,35,40,None,5,4,(65536,0,0,65582,-10,-455)),
     "temari":("bdc18e6e522835aae97bd7e226caa76bf46d1dcac8b4460803e61fa976c9d5a5",505,26,32,38,43,None,4,3,(65536,0,0,65536,-51,-464)),
     "killerbee":("5add5e0ff9dfe09b4a03452d98203e8b9f612475ab636a31be438ec3e1785f02",759,20,24,27,35,None,4,3,(58982,0,0,59023,-73,-428)),
     "kakashi":("b99c838c6544afaa4edee34c50f8b27036f3cdd683ec6932fc43a8a8c5b8f958",642,28,29,36,39,(50,50,255),5,4,(65536,0,0,65536,-11,-464))}
def run(raw,src,jar,id,dest):
    pin,actor,start,launch,brake,end,color,marker,shape,outer=cfg[id]
    assert W["sha"](raw)==pin and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
    root=W["load_timeline"](raw);get=lambda kind,s:W["definition"](root,kind,s)
    if id=="uryuu":
        # Original F2 PlaceObject3: exact zero-radius blur, one pass,
        # ratio/name; no additional raster footprint.
        assert [(k,b.hex()) for k,b in root if k in (26,70)]==[(70,"360101008301c90000400b8afda2b001006d63000101000000000000000008")]
        assert sum(k==1 for k,b in root)==2
    else:assert W["frame_states"](root,2)[1][1]=={1:(actor,outer,"mc")}
    states=J["tracked_frames"](W["tags"](get(39,actor),4),set(range(start,end)))
    keys=[];body=None;bm=[];bodies=[];children=[None]*(end-start) if id in ("naruto_xianren","orochimaru") else []
    for f,(label,layers) in states.items():
        assert label==("瞬步" if f==start else None)
        names=sorted(v[2] or "" for v in layers.values());assert all(n in ["","AImain","bdmn"] for n in names)
        vis=[v for v in layers.values() if v[2] is None];rect=[v for v in layers.values() if v[2]=="bdmn"]
        if id not in ("temari","killerbee","gaara","sasuke_xz","naruto_xianren","orochimaru"):assert names==["","AImain","bdmn"]
        assert len(vis)<=1 and len(rect)<=1
        bodies.append(bool(rect))
        if rect:
            bid,bmatrix,_,_=rect[0];assert bid==marker
            if body is None:body=bmatrix
            assert body==bmatrix
        if not vis:
            bm.append(None);continue
        sid,m,n,c=vis[0];assert c==J["COLOR_IDENTITY"] and m[1:3]==(0,0)
        if id=="juggo":
            assert sid==32
            sub=W["frame_states"](W["tags"](get(39,sid),4),4)
            assert [a[1][1] for a in sub]==[(29,W["IDENTITY"],None)]*2+[(31,W["IDENTITY"],None)]*2
            # goFrame("瞬步") renders the newly placed child from 1 to 2.
            # Each subsequent source root animation advances that retained MC.
            child=(f-start+1)%4+1;children.append(child);sid=sub[child-1][1][1][0]
        if id=="naruto_xianren":
            if f>=40:
                assert sid==17
                sub=W["frame_states"](W["tags"](get(39,sid),4),12)
                assert [a[1][1] for a in sub]==[(k,W["IDENTITY"],None) for k in (10,)*3+(12,)*3+(14,)*3+(16,)*3]
                # A newly placed MovieClip advances once on F40.
                child=f-40+2;children[f-start]=child;sid=sub[child-1][1][1][0]
            else:assert sid==33
        if id=="orochimaru":
            if f>=37:
                assert sid==18 and m==(58982,0,0,58982,-754,-405)
                sub=W["frame_states"](W["tags"](get(39,sid),4),12)
                assert [a[1][1] for a in sub]==[(k,W["IDENTITY"],None) for k in (11,)*3+(13,)*3+(15,)*3+(17,)*3]
                child=f-37+2;children[f-start]=child;sid=sub[child-1][1][1][0]
            elif f<30:assert sid==17 and m==(58982,0,0,58982,-754,-405)
            else:assert sid in (32,34) and m[:4]==W["IDENTITY"][:4]
        if id not in ("temari","gaara","orochimaru"):assert m[:4]==W["IDENTITY"][:4]
        key=(sid,m)
        if key not in keys:keys.append(key)
        bm.append(keys.index(key))
    if id=="orochimaru":
        assert [f for f,v in zip(range(start,end),bodies) if not v]==list(range(30,37))
        assert [f for f,v in zip(range(start,end),bm) if v is None]==[32,33,34]
    if id=="uryuu":
        assert all(bodies) and [keys[i][0] for i in bm]==[35,19]+[37]*6+[19]+[35]*4
        assert body==(20561,0,0,72356,-175,-416)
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
    if color is not None:
        sh,sw,shh,srs=W["build_atlas"]({s:(iw,ih,tint(p),index,off) for s,(iw,ih,p,index,off) in clips.items()})
        assert (sw,shh,srs)==(w,h,rs)
    def pos(m,l,t):
        return [(outer[4]+outer[0]/65536*(m[4]+l*m[0]/65536))/20,(outer[5]+outer[3]/65536*(m[5]+t*m[3]/65536))/20]
    rows=[]
    for sid,m in keys:
        iw,ih,px,i,(l,t)=clips[sid];rows.append(dict(shape=sid,src=rs[sid],dest=[*pos(m,l,t),iw if m[0]==65536 and outer[0]==65536 else iw*m[0]/65536*outer[0]/65536,ih*m[3]/65536*outer[3]/65536],pixels=W["sha"](px)))
    files={"dash.png":png};
    if color is not None:files["shadow.png"]=sh
    manifest=dict(schema="bvn33-ground-dash/1",id=id,source=pin,actor=actor,first=start,launch=launch,brake=brake,idle=end,offset=color,
        width=w,height=h,cells=rows,frames=bm,body=[*pos(body,0,0),1319*body[0]*outer[0]/65536**2/20,810*body[3]*outer[3]/65536**2/20],files={k:W["sha"](v) for k,v in files.items()})
    if not all(bodies):manifest["bodies"]=bodies
    if children:manifest["childFrames"]=children
    if id in ("temari","gaara"):manifest["cue"]={"temari":27,"gaara":26}[id]
    dest.mkdir(parents=True,exist_ok=True)
    for n,b in files.items():(dest/n).write_bytes(b)
    b=(json.dumps(manifest,separators=(",",":"))+"\n").encode();(dest/"manifest.json").write_bytes(b);print(id,W["sha"](b),len(bm),len(rows))
if __name__=="__main__":
    src,jar,dest=map(Path,sys.argv[1:])
    for id in cfg:
        p=src/("naruto_xr.swf" if id=="naruto_xianren" else id+".swf")
        run(p.read_bytes(),p,jar,id,dest/("naruto-xianren" if id=="naruto_xianren" else id))
