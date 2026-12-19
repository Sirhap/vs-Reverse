#!/usr/bin/env python3
"""Export original battle HUD gauge art omitted by the signed base HUD pack."""
import argparse
import io
import json
from pathlib import Path
import runpy
import tempfile
from xml.etree import ElementTree
import zipfile

h = runpy.run_path(str(Path(__file__).with_name("export-battle-hud.py")))
fighter = runpy.run_path(str(Path(__file__).with_name("export-stock-winner-actors.py")))
require = fighter["require"]
SPRITES = {"assist-ready": (75, (1,)), "energy-bleach": (84, (1, 2)), "energy-naruto": (89, (1, 2))}
FACES = {
    "kon": ("kon", "0fdb2b2d1dc94e31f0e96f1b3bea128b5b8d6e3bcaae054e9fc9a8475d7ce7e1"),
    "garra": ("gaara", "f753311c52ca3e87bbf587eb7c96a64ed499c871c6aa59f8f278d094cec0e885"),
    "yoruichi": ("yoruichi", "22f72d0a704a7eb90f12952324c4cf03a621b6e41acad8089d9249d83e4ff3ed"),
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("source", "ffdec", "output"):
        parser.add_argument(name, type=Path)
    a = parser.parse_args()
    dest = a.output.resolve()
    require(not dest.exists() and not dest.is_relative_to(Path(__file__).resolve().parents[3]), "new private output only")
    require(h["digest"](a.ffdec.read_bytes()) == fighter["FFDEC_SHA"], "unexpected FFDec executable")
    hud, _ = h["read_sources"](a.source)
    r = fighter["_j"]
    root = r["load_timeline"](hud)
    for sym, frames in ((76,14),(44,7)):
        sprite = r["definition"](root,39,sym)
        states = r["tracked_frames"](r["tags"](sprite,4),set(range(1,r["u16"](sprite,2)+1)))
        require(all(bool(slots) == (frame <= frames) for frame, (_, slots) in states.items()), "unexpected flash loop")
    archive = a.source.read_bytes()[h["ZIP_OFFSET"]:h["ZIP_OFFSET"] + h["ZIP_LENGTH"]]
    faces = {}
    with zipfile.ZipFile(io.BytesIO(archive)) as z:
        xml = ElementTree.fromstring(z.read("assets/config/assist.xml"))
        for name, (filename, digest) in FACES.items():
            path = f"assets/face/{filename}.png"
            rows = [x for x in xml.iter("fighter") if x.get("id")==name]
            require(len(rows)==1 and rows[0].find("face").get("url")==path, "wrong assist face binding")
            data = z.read(path)
            require(h["digest"](data)==digest and h["png_size"](data)==(50,48), "wrong assist PNG")
            faces[name]=(path,data)
    layout = {
        "face": {"width":50,"height":50,"container":[0,0],"maskDepth":2,"portraitDepth":3,"edgeDepth":6},
        "ready": {"offset":{"x":18.1,"y":-2.9},"childFrames":20,"visibleThrough":14,"symbol":76},
        "energyCaptionChildOffsets": [{"x":0,"y":-6},{"x":-11,"y":-6}],
    }
    dest.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".stock-gauges-",dir=dest.parent) as tmp:
        work=Path(tmp)
        output=work/"pack"
        output.mkdir(mode=0o700)
        source=work/"fight-ui.swf"
        source.write_bytes(hud)
        ff=h["ffdec_rasters"]
        ff.__globals__.update(SPRITES=SPRITES,SHAPES={})
        raster,bounds=ff(a.ffdec.resolve(),"java",source,work)
        assets=[]
        for name,(sid,frames) in SPRITES.items():
            folder,=[p for p in (raster/"sprites").iterdir() if p.name.split("_")[1]==str(sid)]
            for frame in frames:
                key=name if len(frames)==1 else f"{name}-{frame}"
                assets.append(h["asset"](output,key,folder/f"{frame}.png",sid,frame,bounds[sid]))
        for name,(path,data) in faces.items():
            kid=f"assist-face-{name}"
            (output/f"{kid}.png").write_bytes(data)
            assets.append({"id":kid,"file":f"{kid}.png","member":path,"width":50,"height":48,"origin":{"x":0,"y":0},"sha256":h["digest"](data)})
        manifest={"schema":"bvn33-battle-gauge-companion/v1","fightUiSha256":h["HUD_SHA"],"layout":layout,"assets":assets}
        (output/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n")
        output.rename(dest)


if __name__=="__main__":
    main()
