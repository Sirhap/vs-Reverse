#!/usr/bin/env python3
"""Extract the canonical web credit screen's shared-domain cover, not the loading timeline."""
import argparse
from hashlib import sha256
from pathlib import Path
import runpy
import subprocess
import tempfile
from PIL import Image
m=runpy.run_path(str(Path(__file__).with_name("export-stock-loading-chrome.py")))
def export(main,jar,out):
    raw=m["read_source"](main.read_bytes())
    if m["digest"](jar.read_bytes())!=m["FFDEC"]:raise ValueError("Unverified FFDec")
    tags=m["_swf"]["load_timeline"](raw); ids=[]
    for kind,p in tags:
        if kind!=76:continue
        off=2
        for _ in range(int.from_bytes(p[:2],"little")):
            n=int.from_bytes(p[off:off+2],"little");end=p.index(0,off+2)
            if p[off+2:end]==b"cover_bgimg":ids.append(n)
            off=end+1
    images=[p for k,p in tags if k==35 and int.from_bytes(p[:2],"little")==105]
    if ids!=[105] or len(images)!=1 or m["digest"](images[0])!="6fed5b6e4b960429edd86cfbd34aead88fe620e07a8232e64ba07cc344d303ad":raise ValueError("Unexpected cover linkage/image")
    with tempfile.TemporaryDirectory() as td:
        t=Path(td);source=t/"loading.swf";source.write_bytes(raw)
        subprocess.run(["java","-jar",str(jar.resolve()),"-selectid","105","-format","image:png","-export","image",str(t/"out"),str(source)],check=True,stdout=subprocess.DEVNULL)
        png,=(t/"out").rglob("*.png")
        with Image.open(png) as im:
            if im.size!=(804,604):raise ValueError("Unexpected original cover bounds")
            if sha256(im.convert("RGBA").tobytes()).hexdigest()!="9a0aedd53edcebd94e261cd89269a4de355f74368b6775f999a148cd6433c714":raise ValueError("Unexpected cover pixels")
        data=png.read_bytes()
        if m["digest"](data)!="efa0821b7e4fefc5ddd2959409579fb4a67e1a12b41419ec42d593f3db9c00e0":raise ValueError("Unexpected output PNG")
        out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(data)
if __name__=="__main__":
    a=argparse.ArgumentParser();a.add_argument("main",type=Path);a.add_argument("ffdec",type=Path);a.add_argument("output",type=Path)
    args=a.parse_args();export(args.main,args.ffdec,args.output)
