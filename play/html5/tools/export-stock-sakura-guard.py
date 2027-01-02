#!/usr/bin/env python3
"""Export exact original ordinary Sakura #629 guard from user's ZIP, via bitmap maps."""
import argparse,json,runpy,zipfile
from pathlib import Path
S=runpy.run_path(str(Path(__file__).with_name("export-stock-sakura-base.py")))
A=runpy.run_path(str(Path(__file__).with_name("export-sakura-arcade-actor.py")))
W,J=S["W"],S["J"]
def export(source,out):
    raw=source.read_bytes()
    assert W["sha"](raw)=="ed421440f20cbe3761758ed301fafb8c6f9c5103484bfb1be8e6a85c6c8f5d14"
    with zipfile.ZipFile(source) as z: fighter=z.read("assets/fighter/sakura.swf")
    assert W["sha"](fighter)==S["SOURCE"]
    root=W["load_timeline"](fighter); get=lambda k,i:W["definition"](root,k,i)
    assert W["frame_states"](root,2)[1][1]=={1:(629,S["STAGE"],"mc")}
    records=list(W["tags"](get(39,629),4))
    states=A["source_frames"](records,set(range(908,932)))
    frames=[]
    for f,(label,slots) in states.items():
        assert label=={908:"防御",915:"防御恢复"}.get(f)
        sid=534 if f in (908,909,915,916) else 536
        assert set(slots)=={1,23,27}
        assert slots[1]==(5,(65536,0,0,65536,10,9),"AImain",J["COLOR_IDENTITY"])
        assert slots[23]==(sid,(65536,0,0,65536,-283,-473),None,J["COLOR_IDENTITY"])
        assert slots[27]==(14,S["MARKER"],"bdmn",J["COLOR_IDENTITY"])
        frames.append(sid)
    assert len(frames)==24
    clips={i:S["cut"](root,i) for i in (534,536)}
    assert [c[:2]+c[3:] for c in clips.values()]==[(28,48,533,(0,0)),(28,48,535,(0,0))]
    assert W["rect"](get(32,13),2)[0]==(0,1319,0,810)
    png,w,h,crops=W["build_atlas"](clips);out.mkdir(parents=True,exist_ok=True);(out/"guard.png").write_bytes(png)
    cells={}
    for sid,(sw,sh,px,bid,off) in clips.items():
        cells[sid]={"crop":crops[sid],"bitmap":bid,"bitmapOffset":off,"rgba":W["sha"](px),"dest":S["stage_rect"](S["bounds"]((65536,0,0,65536,-283,-473),*off,sw,sh))}
    manifest=dict(schema="bvn33-stock-sakura-guard/v1",source=S["SOURCE"],actor=629,start=908,hold=911,recovery=915,end=931,frames=frames,outer=S["STAGE"],body=S["MARKER"],cells=cells,atlas={"path":"guard.png","bytes":len(png),"sha256":W["sha"](png),"width":w,"height":h})
    data=(json.dumps(manifest,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(data);print(W["sha"](data),w,h,len(png))
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("source",type=Path);p.add_argument("output",type=Path);a=p.parse_args();export(a.source,a.output)
