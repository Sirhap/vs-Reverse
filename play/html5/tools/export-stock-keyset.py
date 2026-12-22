#!/usr/bin/env python3
"""Extract keyset_mc/key_set_dialog_mc and original bitmap font. Never executes game code."""
import argparse
from io import BytesIO
import json
from pathlib import Path
import runpy
import subprocess
import tempfile
import xml.etree.ElementTree as ET
import zipfile

from PIL import Image

TOOLS = Path(__file__).parent
BASE = runpy.run_path(str(TOOLS / "export-stock-settings.py"))
FONT = runpy.run_path(str(TOOLS / "export-stock-update-font.py"))
TITLE, ROOT = BASE["_TITLE"], BASE["_ROOT"]
check, sha = BASE["check"], BASE["sha"]
ACTIONS = ("UP", "DOWN", "LEFT", "RIGHT", "ATTACK", "JUMP", "DASH", "SKILL", "SUPER SKILL", "SPECIAL")
IDS = ("up", "down", "left", "right", "attack", "jump", "dash", "skill", "superKill", "beckons")
BUTTONS = ("SET ALL", "SET DEFAULT", "APPLY", "CANCEL")
# KyoKeyCode._keyArray includes N0 -> letter O; SPACE is declared but absent.
CODES = {48: "O", **{48+i: str(i) for i in range(1, 10)}, **{96+i: f"NUM{i}" for i in range(10)},
         **{i: chr(i) for i in range(65, 91)}, 38:"UP", 40:"DOWN", 37:"LEFT", 39:"RIGHT",
         46:"DELETE", 35:"END", 34:"PAGEDOWN", 33:"PAGEUP", 45:"INSERT", 36:"HOME"}

def image_row(path, image, **props):
    image.save(path, compress_level=9)
    return {"file": path.name, "bytes": path.stat().st_size, "sha256": sha(path.read_bytes()),
            "rgbaSha256": sha(image.tobytes()), "width": image.width, "height": image.height, **props}

def placements(tags, sprite):
    clip=tags.find(f"item[@spriteId='{sprite}']")
    result={}
    for child in clip.find("subTags"):
        if child.get("name"):
            m=child.find("matrix")
            check(m.get("hasScale")=="false" and m.get("hasRotate")=="false", "not an original translation")
            result[child.get("name")]=tuple(int(m.get(k)) for k in ("translateX", "translateY"))
    return result

def export(main, jar, out):
    raw=FONT["pinned"](main.read_bytes(),TITLE["MAIN_SHA"],"main")
    FONT["pinned"](jar.read_bytes(),TITLE["FFDEC_SHA"],"FFDec")
    out.mkdir(parents=True,exist_ok=True)
    body=raw[8:]
    setting=ROOT["definition"](ROOT["tags"](body,ROOT["root_tag_start"](body)),87,2211)[6:]
    FONT["pinned"](setting,BASE["SETTING_SHA"],"setting")
    media={}
    with tempfile.TemporaryDirectory() as folder:
        d=Path(folder); swf=d/"setting.swf"; swf.write_bytes(setting)
        subprocess.run(["java","-jar",str(jar),"-swf2xml",str(swf),str(d/"setting.xml")],check=True,capture_output=True)
        tags=ET.parse(d/"setting.xml").getroot().find("tags")
        for fmt in ("png","svg"):
            TITLE["ffdec"](jar,swf,d/fmt,None,"38,44","sprite",fmt)
        for id,key,expected in ((38,"keyset",(0,213,800,387)),(44,"dialog",(0,0,800,600))):
            find=lambda fmt: next((d/fmt).glob(f"DefineSprite_{id}_*/1.{fmt}"))
            x,y=TITLE["translated_origin"](find("svg"))
            with Image.open(find("png")) as original:
                im=original.convert("RGBA")
            check((-x,-y,*im.size)==expected, "unexpected registration")
            media[key]=image_row(out/(key+".png"),im,x=int(-x),y=int(-y),symbol=id)
        parent=placements(tags,38)["keysmc"]; keys=placements(tags,37); dialog=placements(tags,44)
        anchors={"keys":[{"id":id,"x":(keys["k"+str(i)][0]+parent[0])/20,
                          "y":(keys["k"+str(i)][1]+parent[1])/20} for i,id in enumerate(IDS)],
                 "dialog":{k:{"x":v[0]/20,"y":v[1]/20} for k,v in dialog.items()}}
        # #9 contains the stationary 800x600 background plus #8. At F1 the
        # original #7 starts at x=808, completely outside that background.
        TITLE["ffdec"](jar,swf,d/"man",None,"7","shape","png")
        with Image.open(d/"man"/"7.png") as original: man=original.convert("RGBA")
        media["man"]=image_row(out/"man.png",man,symbol=7)
        shape=tags.find("item[@shapeId='7']/shapeBounds")
        ox,oy=placements(tags,9)["ichigo"]; ox+=int(shape.get("Xmin")); oy+=int(shape.get("Ymin"))
        timeline=tags.find("item[@spriteId='8']/subTags")
        positions=[]
        for n in timeline:
            if n.get("type")=="PlaceObject2Tag":
                matrix=n.find("matrix")
                check(matrix.get("hasRotate")=="false" and matrix.get("hasScale")=="false"
                      and n.find("colorTransform") is None,"unsupported character transform")
                positions.append({"x":(ox+int(matrix.get("translateX")))/20,
                                  "y":(oy+int(matrix.get("translateY")))/20})
        check(len(positions)==35 and [positions[k] for k in [0,14,24,34]]==
              [{"x":808,"y":96},{"x":168,"y":96},{"x":0,"y":6},{"x":168,"y":96}],"source man registration")
        anchors["man"]=positions
    with zipfile.ZipFile(BytesIO(raw[FONT["ZIP_OFFSET"]:FONT["ZIP_OFFSET"]+FONT["ZIP_SIZE"]])) as z:
        xml=FONT["pinned"](z.read("assets/font/font1.xml"),FONT["XML_SHA"],"font XML")
        png=FONT["pinned"](z.read("assets/font/font1.png"),FONT["PNG_SHA"],"font PNG")
    glyphs={int(x.get("id")):{k:int(v) for k,v in x.attrib.items()} for x in ET.fromstring(xml).findall("chars/char")}
    height=max(c["height"] for c in glyphs.values()); y0=min(c["yoffset"] for c in glyphs.values())
    glyphs[32]={"x":0,"y":0,"width":10-FONT["CHAR_GAP"],"height":0,"yoffset":y0}
    with Image.open(BytesIO(png)) as image: atlas=image.convert("RGBA")
    rows={}; tiles=[]; x=y=0
    for kind,words in (("words",[ *BUTTONS, *ACTIONS, "PUSH A KEY FOR"]),("keyNames",sorted(set(CODES.values())))):
        rows[kind]={}
        for name in words:
            tile=FONT["compose"](atlas,glyphs,name,height,y0)
            if kind=="keyNames":
                # fl.motion.ColorMatrix, saturation 0 and brightness -100.
                tile.putdata([(v,v,v,a) for r,g,b,a in tile.getdata()
                              for v in [max(0,(3086*r+6094*g+820*b+5000)//10000-100)]])
            if x+tile.width>1023:x=0;y+=height+2
            rows[kind][name]={"sx":x+1,"sy":y+1,"width":tile.width,"height":tile.height}
            tiles.append((tile,x+1,y+1));x+=tile.width+2
    sheet=Image.new("RGBA",(max(tx+tile.width+1 for tile,tx,ty in tiles),y+height+2))
    for tile,tx,ty in tiles: sheet.paste(tile,(tx,ty))
    media["font"]=image_row(out/"font.png",sheet)
    m={"schema":"bvn33-keyset/v1","source":{"main":TITLE["MAIN_SHA"],"setting":BASE["SETTING_SHA"],
       "ffdec":TITLE["FFDEC_SHA"],"fontXml":FONT["XML_SHA"],"fontPng":FONT["PNG_SHA"]},
       "media":media,"anchors":anchors,"codes":CODES,**rows}
    p=out/"manifest.json";p.write_text(json.dumps(m,sort_keys=True,separators=(",",":"))+"\n")
    print("manifest:",sha(p.read_bytes()))

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ("main","jar","out"):p.add_argument(arg,type=Path)
    a=p.parse_args();export(a.main,a.jar,a.out)
