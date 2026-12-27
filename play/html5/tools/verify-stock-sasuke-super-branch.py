#!/usr/bin/env python3
"""Source-only audit of the successful S+I branch and #401 attachment; does not render the filter."""
import argparse,json,runpy,struct
from pathlib import Path
S=runpy.run_path(str(Path(__file__).with_name("export-stock-sasuke-movement.py")));W,J=S["W"],S["J"]
EXPECTED_FILTERS={684:"1e0117004d011999d79aa43863678000ab020101000005000000000008",688:"1e0117004d011999d79aa43863678000af020101000005000000000008"}
EXPECTED_CUES={690:["9b0000","7600080100000000914fb950"],700:["320000","7600080100000000914fb950"],708:["9b0000","760000"],718:["320000","760000"],725:["730000","7600080100000000914fb950"],738:["70010298c60000"],739:["7600080100000000914fb950"]}
def audit(source):
    raw=source.read_bytes();assert W["sha"](raw)==S["SHA"]
    r=W["load_timeline"](raw);get=lambda k,i:W["definition"](r,k,i);tags=list(W["tags"](get(39,548),4))
    n=1;filters={};cues={};common=[]
    for k,d in tags:
        if k==1:n+=1
        if 684<=n<=753 and k in(15,89):assert k==15;cues.setdefault(n,[]).append(d.hex())
        if k==70:
            assert n in EXPECTED_FILTERS;filters[n]=d.hex();flags,flag2=d[:2];assert (flags,flag2)==(30,1)
            _,off=W["matrix"](d,6);_,off=J["color_transform"](d,off)
            # retained ratio and exact blur bytes: one blur filter X=5 Y=0, pass1.
            assert d[off+2:]==bytes.fromhex("0101000005000000000008")
            common.append((26,bytes([flags])+d[2:off+2]))
        else: common.append((k,d))
    assert filters==EXPECTED_FILTERS and cues==EXPECTED_CUES
    fr=J["tracked_frames"](common,set(range(684,754)));attack=[];body=[];child=[]
    first=(0,-50508,137252,0,-636,189);second=(0,-76886,102062,0,-374,378);third=(0,-78340,113480,0,-406,509)
    for f,(label,z) in fr.items():
        assert label==("超必杀1" if f==684 else None)
        wanted=("cbs2atm",first) if 691<=f<=693 or 709<=f<=711 else ("cbs2atm",second) if 700<=f<=702 or 718<=f<=720 else ("cbs3atm",third) if 725<=f<=726 else None
        bodyOn=691<=f<=753;childOn=739<=f<=743;visible=f not in(686,687)
        assert set(z)=={1}|({23} if visible else set())|({27} if bodyOn else set())|({24} if wanted or childOn else set())
        if bodyOn:assert z[27]==(6,S["BODY"],"bdmn",J["COLOR_IDENTITY"]);body.append(f)
        if wanted:assert z[24]==(6,wanted[1],wanted[0],J["COLOR_IDENTITY"]);attack.append([f,*wanted])
        if childOn:assert z[24]==(401,(65536,0,0,65536,-33,-238),"huo",J["COLOR_IDENTITY"]);child.append(f)
    return dict(hash=S["SHA"],actor=548,filters=filters,cues=cues,attacks=attack,body=body,child=child,childFrames=struct.unpack_from("<H",get(39,401),2)[0])
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("source",type=Path);a=p.parse_args()
    print(json.dumps(audit(a.source),ensure_ascii=False,separators=(",",":")))
