#!/usr/bin/env python3
"""Verify original F2 Ichigo airborne BDMN and native fly/down no-marker interval."""
import argparse,runpy
from pathlib import Path
S=runpy.run_path(str(Path(__file__).with_name("export-stock-sasuke-movement.py")));W,J=S["W"],S["J"]
def verify(source):
    raw=source.read_bytes()
    assert W["sha"](raw)=="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"
    root=W["load_timeline"](raw)
    assert W["frame_states"](root,2)[1][1]=={1:(642,(65536,0,0,65536,20,-479),"mc")}
    get=lambda k,s:W["definition"](root,k,s)
    assert W["frame_states"](W["tags"](get(39,16),4),1)[0][1]=={1:(15,W["IDENTITY"],None)}
    assert W["rect"](get(32,15),2)[0]==(0,1319,0,810)
    states=J["tracked_frames"](list(W["tags"](get(39,642),4)),set(range(54,79))|set(range(790,852))|{1})
    expected=(16,(19817,0,0,72356,-231,-406),"bdmn",J["COLOR_IDENTITY"])
    for f,(_,slots) in states.items():
        if 790<=f<=851:
            assert not any(v[2]=="bdmn" for v in slots.values()), f
        else:
            assert slots[28]==expected, f
    print("Original #642 F1 and F54–78 body placement identical; F790–851 have no BDMN")
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("source",type=Path)
    verify(p.parse_args().source)
