#!/usr/bin/env python3
"""Extract original #4 bsface1 for base Sasuke's upper and super bisha."""
import argparse,runpy,struct
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
S=runpy.run_path(str(Path(__file__).with_name("export-stock-sasuke-movement.py")));W,T=S["W"],S["T"]
def export(source,jar,out):
    raw=source.read_bytes();assert W["sha"](raw)==S["SHA"] and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
    r=W["load_timeline"](raw);assert any(k==76 and b"\x04\x00bsface1\0" in d for k,d in r)
    assert struct.unpack_from("<BHH",W["definition"](r,36,4),2)==(5,169,120)
    with TemporaryDirectory() as tmp:
        p=Path(tmp);T["ffdec"](jar,source,p,None,"4","image","png");f=next(p.rglob("*.png"));assert Image.open(f).size==(169,120)
        data=f.read_bytes();assert W["sha"](data)=="26b81cb348a713ec2f7131f2443a756e6acf6e30121eeba88d507dbca0fd3860"
        out.mkdir(parents=True,exist_ok=True);(out/"face.png").write_bytes(data)
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("source","jar","out"):p.add_argument(n,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.out)
