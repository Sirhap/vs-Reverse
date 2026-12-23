#!/usr/bin/env python3
"""Rebuild signed Continue/Game Over layers, font cells, and event media without executing Flash."""
import argparse
from io import BytesIO
import json
from pathlib import Path
import runpy
import struct
import subprocess
import tempfile
import wave
import zipfile
from xml.etree import ElementTree as ET
from PIL import Image

T=Path(__file__).parent
W=runpy.run_path(str(T/"export-stock-first-j.py"));R=runpy.run_path(str(T/"export-round-opening-audio.py"))
V=runpy.run_path(str(T/"export-stock-winner-actors.py"));F=runpy.run_path(str(T/"export-stock-update-font.py"))
check,sha=W["require"],W["sha"]
UI="ea65d6483d9ec625313c61688631b0a178ae29aea95597af6c72fb112a2ab517"
LEAVES={2:2,6:5,7:None,9:9,10:10,12:12,15:14,19:18,21:21,24:23,26:26,27:27,29:29,32:31,35:35,38:37}
ARROW_PIN="f9975002c21f4b41897334fda05d16e8440cc1a3460156f1fe212ab984b8e890"

def export(main,jar,out):
    original=main.read_bytes();check(sha(original)==R["MAIN_SHA"] and sha(jar.read_bytes())==V["FFDEC_SHA"],"wrong input")
    body=original[8:];tags=list(R["tags"](body,R["root_tag_start"](body)));main_def=lambda k,i:W["definition"](tags,k,i)
    ui=main_def(87,227)[6:];check(sha(ui)==UI,"wrong gameover library")
    root=W["load_timeline"](ui);get=lambda k,i:W["definition"](root,k,i)
    actor=get(39,39);check(W["u16"](actor,2)==242,"wrong root length")
    stream=list(W["tags"](actor,4));frames=W["tracked_frames"](stream,set(range(1,243)))
    labels={f:label for f,(label,_) in frames.items() if label}
    check(labels=={5:"continue",55:"continue_no",92:"continue_yes",132:"gameover"},"unexpected root labels")
    events=[];f=1
    for k,d in stream:
        if k==1:f+=1
        if k in (15,89):events.append((f,k,d))
    check(events==[(20,15,b'\x10\0\0'),(181,15,b'\x21\0\0')],"unexpected frame sound")
    for obj,shape in LEAVES.items():
        if obj==shape:continue
        child=get(39,obj);check(W["u16"](child,2)==1,"animated child")
        slots=W["tracked_frames"](W["tags"](child,4),{1})[1][1]
        check(list(slots.values())==([] if shape is None else [(shape,W["IDENTITY"],None,W["COLOR_IDENTITY"])]),"unknown child layer")
    reg={};cells={};pics={};audio={};seq={};rows=[];indices={}
    def add_sound(key,file,data,rate,channels,frames):
        (out/file).write_bytes(data);audio[key]=dict(file=file,sha256=sha(data),bytes=len(data),rate=rate,channels=channels,frames=frames)
    out.mkdir(parents=True,exist_ok=True)
    for f,(label,slots) in frames.items():
        if not (5<=f<=50 or 55<=f<=85 or 92<=f<=124 or 132<=f<=238):continue
        order=[]
        for depth,(obj,m,name,color) in sorted(slots.items()):
            check(obj in LEAVES and m[1]==m[2]==0 and color[1]==(0,0,0,0) and color[0][0]==color[0][1]==color[0][2],"unsupported registration")
            key=(LEAVES[obj],name,m[0],m[3],m[4],m[5],color[0][0],color[0][3])
            if key not in indices:indices[key]=len(rows);rows.append(key)
            order.append(indices[key])
        seq[f]=order
    with tempfile.TemporaryDirectory() as tmp:
        folder=Path(tmp);swf=folder/"gameover.swf";swf.write_bytes(ui)
        bounds={i:W["rect"](next(d for k,d in root if k in (2,22,32,83) and W["u16"](d)==i),2)[0]
                for i in sorted(set(LEAVES.values())-{None})}
        pngs=V["render_shapes"](jar,swf,bounds,folder/"png","png")
        for i,p in sorted(pngs.items()):
            with Image.open(p) as b:pics[str(i)]=b.convert("RGBA")
            x,xx,y,yy=bounds[i];reg[str(i)]=[x/20,y/20,(xx-x)/20,(yy-y)/20]
            check(pics[str(i)].size==((xx-x+19)//20,(yy-y+19)//20),"raster bounds")
    with zipfile.ZipFile(BytesIO(original[F["ZIP_OFFSET"]:F["ZIP_OFFSET"]+F["ZIP_SIZE"]])) as z:
        font=z.read("assets/font/font1.png");xml=z.read("assets/font/font1.xml");music=z.read("assets/bgm/continue.mp3")
    check(sha(font)==F["PNG_SHA"] and sha(xml)==F["XML_SHA"] and sha(music)=="744693eec63c780f17233848b775c7e0a716affb715c45c0214abc90306140bb","wrong sibling assets")
    glyphs={int(e.get("id")):{k:int(v) for k,v in e.attrib.items()} for e in ET.fromstring(xml).findall("chars/char")}
    with Image.open(BytesIO(font)) as font:
        for c in "SCORE0123456789":
            pics["font"+c]=F["compose"](font.convert("RGBA"),glyphs,c,44,10)
    arrowDir=T.parent/"assets"/"stock-update-arrow";raw=(arrowDir/"manifest.json").read_bytes();check(sha(raw)==ARROW_PIN,"arrow data")
    arrow=json.loads(raw)
    for row in arrow["frames"]:
        file=(arrowDir/row["name"]).read_bytes();check(sha(file)==row["sha256"],"arrow bitmap")
        with Image.open(BytesIO(file)) as b:pics["arrow"+str(row["frame"])]=b.convert("RGBA")
    # Two columns keep atlas sizes far below WebGL/Canvas dimension ceilings.
    width=1668;xx=yy=line=0;placements=[]
    for k,im in pics.items():
        if xx+im.width+1>width:xx=0;yy+=line+2;line=0
        cells[k]=[xx+1,yy+1,im.width,im.height];placements.append((im,(xx+1,yy+1)))
        xx+=im.width+2;line=max(line,im.height)
    atlas=Image.new("RGBA",(width,yy+line+2))
    for im,pos in placements:atlas.paste(im,pos)
    atlas.save(out/"chrome.png",compress_level=9)
    add_sound("continue","continue.mp3",music,22050,2,359424)
    for key,i,tag,rate,ch,samples,seek in [("f20",16,get(14,16),11025,1,8976,1661),("f181",33,get(14,33),11025,1,14288,1661),
                                           ("gameover",2212,main_def(14,2212),44100,2,434304,0)]:
        check(W["u16"](tag)==i and struct.unpack_from('<Ih',tag,3)==(samples,seek),"DefineSound count")
        payload=tag[9:]
        if key=="gameover":
            # The first all-silent MPEG frame carries Info/LAME metadata. SWF signals
            # zero seek and includes that frame; browser MP3 decoders skip/trim it.
            # Ignore only that ancillary Info identifier, never the audio bits.
            check(sha(payload)=="a75f98e8f49e976d225bc96d480ba99605801b5d3edb77d46b41a3f32723f44d" and
                  payload[4:36]==bytes(32) and payload[36:40]==b"Info","unexpected MPEG header")
            payload=payload[:36]+bytes(4)+payload[40:]
        pcm=subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=payload,capture_output=True,check=True).stdout
        clipped=pcm[seek*ch*2:(seek+samples)*ch*2];check(len(clipped)==samples*ch*2,"short source PCM")
        b=BytesIO()
        with wave.open(b,"wb") as w:w.setparams((ch,2,rate,0,"NONE","NONE"));w.writeframes(clipped)
        add_sound(key,key+".wav",b.getvalue(),rate,ch,samples)
    mg=(T.parent/"assets/selection-audio/selection-audio.json").read_bytes()
    for cue in json.loads(mg)["cues"]:
        snd=(T.parent/"assets/selection-audio"/cue["file"]).read_bytes();check(sha(snd)==cue["sha256"],"menu cue")
        audio[cue["key"]]=dict(file="../selection-audio/"+cue["file"],sha256=sha(snd),bytes=len(snd),rate=cue["rate"],channels=cue["channels"],frames=cue["pcmFrames"])
    png=(out/"chrome.png").read_bytes()
    manifest=dict(schema="bvn33-arcade-continue/v1",source=UI,binary=227,symbol=39,labels=labels,stops=[50,85,124,238],
        reg=reg,cells=cells,rows=rows,seq=seq,audio=audio,image=dict(file="chrome.png",bytes=len(png),sha256=sha(png),width=atlas.width,height=atlas.height))
    data=(json.dumps(manifest,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(data);print(sha(data))

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for name in ("main","jar","output"):p.add_argument(name,type=Path)
    a=p.parse_args();export(a.main,a.jar,a.output)
