#!/usr/bin/env python3
"""Export original BVN 3.3 garra assist and detached atmmc visual timelines."""
import argparse
import io
import json
from pathlib import Path
import runpy
import struct
from xml.etree import ElementTree as ET
from zipfile import ZipFile
import zlib

from PIL import Image

HERE = Path(__file__).resolve()
kon = runpy.run_path(str(HERE.with_name("export-stock-kon-actor.py")))
swf, select = kon["swf"], kon["select"]
require, digest = kon["require"], kon["sha"]
SCHEMA = "bvn33-stock-garra-assist/v1"
HASH = "505853112b576cfb3d13c0d49018d4c4ecceb197fda268151adb2ebfc047d3df"
ASSIST_XML_SHA = "1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51"
MEMBER = "assets/fighter/fz/gaara.swf"
ACTOR = (2, 83, 84, 85)
ATTACKER = (1, 29, 30, 31)
CHAR = "garra"
DISPLAY = "我爱罗"
ACTOR_MATRIX = swf["IDENTITY"][:4] + (-373, -1240)
PLACEMENT_MATRIX = swf["IDENTITY"][:4] + (2877, -1783)
MARKER_MATRIX = (83410, 0, 0, 139972, -798, 175)
COLOR = swf["COLOR_IDENTITY"]
FIRST_ACTOR_CHANGE = {
    2: 2, 18: 4, 20: 6, 22: 8, 24: 10, 28: 12, 30: 14, 32: 16, 34: 18, 36: 20,
    38: 22, 40: 24, 42: 26, 44: 29, 46: 52, 48: 55, 50: 57, 52: 59, 54: 61,
    56: 63, 58: 65, 60: 63, 62: 65, 64: 63, 66: 65, 68: 63, 70: 65, 72: 67,
    74: 69, 76: 71, 78: 73, 80: 75, 82: 77,
}
FIRST_ATTACKER_CHANGE = {
    1: 31, 3: 33, 5: 35, 7: 37, 9: 41, 11: 43, 13: 37, 15: 41, 17: 43,
    19: 37, 21: 41, 23: 43, 25: 45, 27: 47, 29: 49,
}


def source_file(raw):
    if digest(raw) == select["MAIN_SHA"]:
        block = raw[526923:526923+65699574]
        require(digest(block) == kon["ARCHIVE"], "unexpected canonical archive")
        with ZipFile(io.BytesIO(block)) as archive:
            config = archive.read("assets/config/assist.xml")
            require(digest(config) == ASSIST_XML_SHA, "unexpected canonical assist XML")
            entries = [r for r in ET.fromstring(config) if r.get("id") == CHAR]
            require(len(entries) == 1 and entries[0].attrib == {"id":CHAR,"name":DISPLAY,"comic_type":"1"} and
                    entries[0].find("file").get("url") == MEMBER, "unexpected garra assist resource registration")
            require(archive.getinfo(MEMBER).file_size == 44138, "unexpected garra member size")
            raw = archive.read(MEMBER)
    require(raw[:4] == b"CWS\x0f" and len(raw)==44138 and digest(raw)==HASH, "unverified assist identity")
    return raw


def parse(raw):
    root = swf["load_timeline"](raw)
    dimensions, at = swf["rect"](zlib.decompress(raw[8:]), 0)
    require(dimensions == (0,20,0,20) and
            struct.unpack_from("<HH",zlib.decompress(raw[8:]),at)==(30*256,ACTOR[3]),
            "unexpected garra root size or cadence")
    require(select["symbol_class"](root)=={"gaara_fla.MainTimeline":0},"unexpected garra document class")
    root_frames=swf["tracked_frames"](root,tuple(range(1,86)))
    require(root_frames[1]==(None,{}) and root_frames[84]==root_frames[85]==
            (None,{1:(79,ACTOR_MATRIX,None,COLOR)}),"unexpected original actor bootstrap/dispose frames")
    actor={}
    for f in range(ACTOR[0],ACTOR[1]+1):
        label,layers=root_frames[f]
        spec_shape=FIRST_ACTOR_CHANGE[max(i for i in FIRST_ACTOR_CHANGE if i<=f)]
        require(label is None and layers.get(1)==(spec_shape,ACTOR_MATRIX,None,COLOR) and
                set(layers)==({1,2} if 44<=f<=47 else {1}),f"unexpected original actor frame {f}")
        if 44<=f<=47:
            require(layers[2]==(50,PLACEMENT_MATRIX,"atmmc",COLOR),"unexpected atmmc source attachment")
        actor[f]=layers[1]
    child=swf["definition"](root,39,50)
    require(digest(child)=="7937fd1ec5b11f5c268ff1129c1704d9b4564ebaca14aa3848d3711a44aea2b8" and
            swf["u16"](child,2)==ATTACKER[3],"unexpected detached child clip identity")
    child_frames=swf["tracked_frames"](swf["tags"](child,4),tuple(range(1,32)))
    require(child_frames[30]==(None,{1:(49,swf["IDENTITY"],None,COLOR)}) and
            child_frames[31]==(None,{}),"unexpected child terminal frames")
    attacker={}
    for f in range(ATTACKER[0],ATTACKER[1]+1):
        label,layers=child_frames[f]
        shape=FIRST_ATTACKER_CHANGE[max(i for i in FIRST_ATTACKER_CHANGE if i<=f)]
        require(label is None and layers.get(1)==(shape,swf["IDENTITY"],None,COLOR) and
                set(layers)==({1,2} if 7<=f<=9 else {1}),f"unexpected attacker frame {f}")
        if 7<=f<=9:
            require(layers[2]==(39,MARKER_MATRIX,"atm1",COLOR),"unexpected original atmmc hit marker")
        attacker[f]=layers[1]
    marker=swf["definition"](root,32,38)
    rect,at=swf["rect"](marker,2)
    require(rect==(0,1319,0,810) and marker[at:at+7]==bytes.fromhex("01000101010000") and
            select["frames"](root,39)[1]==(None,{1:select["placement"](38)}),
            "source marker must use transparent fill, never actor pixels")
    return root,actor,attacker


def decode(root,sid):
    shape=swf["definition"](root,2,sid)
    bounds,p=swf["rect"](shape,2)
    count=shape[p]
    p+=1
    flat=(20*65536,0,0,20*65536)
    if count==2:
        require(shape[p:p+3]==bytes.fromhex("41ffff"),"unknown source placeholder fill")
        mat,p=swf["matrix"](shape,p+3)
        require(mat==flat+(0,0),"unexpected transparent placeholder origin")
    else:
        require(count==1 and sid==29,"unexpected single-fill source shape")
    require(shape[p]==0x41,"unexpected actor source bitmap placement type")
    bitmap=swf["u16"](shape,p+1)
    require(bitmap==sid-1,"unexpected source bitmap ID")
    mat,p=swf["matrix"](shape,p+3)
    require(mat[:4]==flat and shape[p]==0,"unexpected bitmap stretch/stroke")
    x0,y0=mat[4:]
    cell=swf["definition"](root,36,bitmap)
    w,h=struct.unpack_from("<HH",cell,3)
    require(cell[2]==5 and 0<w<=256 and 0<h<=256 and bounds==(x0,x0+w*20,y0,y0+h*20),
            "unexpected garra lossless bitmap encoding or complete shape bounds")
    source=swf["_walk"]["_idle"]["inflate"](cell[7:],w*h*4)
    rgba=bytearray(w*h*4)
    for i in range(0,len(source),4):
        a,r,g,b=source[i:i+4]
        require(a==255 or a==r==g==b==0,"unexpected non-binary source alpha")
        rgba[i:i+4]=bytes((r,g,b,a))
    require(any(rgba[3::4]),"unexpected blank authored active cel")
    return w,h,bytes(rgba),bitmap,(x0,y0)


def pack(logical,cels,base):
    chosen={i:cels[i] for i in dict.fromkeys(row[0] for row in logical.values())}
    png,width,height,locations=swf["build_atlas"](chosen)
    with Image.open(io.BytesIO(png)) as native:
        atlas=native.convert("RGBA")
    frames=[]
    for f,(shape,mat,*_) in logical.items():
        sx,sy,w,h=locations[shape]
        _,_,rgba,bitmap,(lx,ly)=chosen[shape]
        require(atlas.crop((sx,sy,sx+w,sy+h)).tobytes()==rgba,"atlas changed true visual bytes")
        frames.append({"frame":f,"sx":sx,"sy":sy,"sw":w,"sh":h,"x":(mat[4]+lx)/20,"y":(mat[5]+ly)/20,
                       "shapeId":shape,"bitmapId":bitmap,"rgbaSha256":digest(rgba)})
    return png,{"asset":{"path":base+".png","sha256":digest(png),"width":width,"height":height},"frames":frames}


def export(source,ffdec,out,java="java"):
    out=out.resolve()
    require(not out.is_relative_to(HERE.parents[3]) and not out.exists(),
            "use a new private asset output directory outside the checkout")
    raw=source_file(source.read_bytes())
    root,actor,attacker=parse(raw)
    used={row[0] for row in (*actor.values(),*attacker.values())}
    require(len(used)==36,"expected exact actor+child leaf coverage")
    cels={i:decode(root,i) for i in sorted(used)}
    # Direct binary ARGB decoding and authentic FFDec shape rasterization
    # overlap here as independent checks; exported shapes contain no surrogate.
    kon["verify_ffdec"](raw,ffdec,cels,java)
    actorPng,actorDesc=pack(actor,cels,"actor")
    attackerPng,attackerDesc=pack(attacker,cels,"attacker")
    actorDesc.update({"clipId":0,"first":2,"last":83,"remove":84,"total":85,"rawBlankFrames":[1],
                      "rootPlacementTwips":list(ACTOR_MATRIX)})
    attackerDesc.update({"clipId":50,"name":"atmmc","first":1,"last":29,"remove":30,"total":31,
                         "rawBlankFrames":[31],"detachedOnActorFrame":44,
                         "originalAttachment":{"first":44,"last":47,"matrixTwips":list(PLACEMENT_MATRIX)},
                         "marker":{"clipId":39,"shapeId":38,"name":"atm1","childFrames":[7,8,9],
                                   "matrixTwips":list(MARKER_MATRIX),"leafBoundsTwips":[0,1319,0,810]}})
    manifest={"schema":SCHEMA,"source":{"game":"BVN 3.3","id":CHAR,"display":DISPLAY,"sha256":HASH,"member":MEMBER,
                                        "assistXmlSha256":ASSIST_XML_SHA,"documentClass":"gaara_fla.MainTimeline",
                                        "fps":30,"facing":"right","ffdecJarSha256":select["FFDEC_SHA"]},
              "actor":actorDesc,"attacker":attackerDesc}
    data=(json.dumps(manifest,indent=2,ensure_ascii=False)+"\n").encode()
    out.mkdir(mode=0o700)
    (out/"actor.png").write_bytes(actorPng)
    (out/"attacker.png").write_bytes(attackerPng)
    (out/"manifest.json").write_bytes(data)
    return digest(data)


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source",type=Path)
    parser.add_argument("ffdec",type=Path)
    parser.add_argument("output",type=Path)
    parser.add_argument("--java",default="java")
    t=parser.parse_args()
    print(export(t.source,t.ffdec,t.output,t.java))
