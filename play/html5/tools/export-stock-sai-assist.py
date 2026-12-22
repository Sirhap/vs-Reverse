#!/usr/bin/env python3
"""Export Sai's assist, ink attacker, per-frame markers and embedded F33 sound."""
import argparse, io, json, runpy, struct, subprocess, tempfile, wave, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET
from PIL import Image
tools=runpy.run_path(str(Path(__file__).with_name("export-stock-garra-assist.py")))
swf,select,sha,need=tools["swf"],tools["select"],tools["digest"],tools["require"]
MEMBER="assets/fighter/fz/sai.swf"
PIN="6bac34145b55c487233cc4299aa779ddbe66c870fb1c59d59eeb7cbd0941d25c"
def export(main,jar,out):
    need(not out.exists() and not out.is_relative_to(Path(__file__).resolve().parents[3]),"use a new private export directory")
    data=main.read_bytes();need(sha(data)==select["MAIN_SHA"] and sha(jar.read_bytes())==select["FFDEC_SHA"],"unverified reference")
    chunk=data[526923:526923+65699574];need(sha(chunk)==tools["kon"]["ARCHIVE"],"unexpected archive")
    with zipfile.ZipFile(io.BytesIO(chunk)) as z:
        row=ET.fromstring(z.read("assets/config/assist.xml")).find("fighter[@id='sai']")
        need(row.get("name")=="佐井" and row.find("file").get("url")==MEMBER,"unregistered assist")
        raw=z.read(MEMBER);need(sha(raw)==PIN and len(raw)==43209,"unexpected Sai source")
    root=swf["load_timeline"](raw)
    need(select["symbol_class"](root)=={"sai_fla.MainTimeline":0},"unexpected action owner")
    sub=swf["definition"](root,39,29);need(swf["u16"](sub,2)==28,"unexpected ink clip length")
    actor=swf["tracked_frames"](root,range(1,72));ink=swf["tracked_frames"](swf["tags"](sub,4),range(1,29))
    need(not actor[1][1] and all(ink[f][1]=={} for f in range(23,29)),"unexpected blank frames")
    markerShape=swf["definition"](root,32,11); bounds=swf["rect"](markerShape,2)[0]
    need(bounds==(0,1319,0,810) and select["frames"](root,12)[1][1][1][0]==11,"unexpected ink hit area")
    ids=sorted({d[1][1][0] for d in [*list(actor.values())[1:53],*list(ink.values())[:22]]})
    atlas=Image.new("RGBA",(130*4,400*3));cells={}
    with tempfile.TemporaryDirectory() as temp:
        td=Path(temp);src=td/"sai.swf";src.write_bytes(raw);art=td/"leaves"
        select["ffdec_run"](jar.resolve(),src,art,"shape","png",",".join(map(str,ids)),"java")
        for i,id in enumerate(ids):
            shape=swf["definition"](root,2,id); x,right,y,bottom=swf["rect"](shape,2)[0]
            with Image.open(art/f"{id}.png") as original: im=original.convert("RGBA")
            need(im.width<=130 and im.height<=400 and im.getbbox(),"unexpected leaf bounds")
            # The first two 44x52 actor cells share one atlas slot.
            slot=max(0,i-1); sx,sy=130*(slot%4),400*(slot//4)+(64 if i==1 else 0)
            atlas.paste(im,(sx,sy));cells[id]={"rect":[sx,sy,im.width,im.height],"xy":[x/20,y/20],"rgba":sha(im.tobytes())}
    def frames(rows,first,last,actor=False):
        result=[]
        for f in range(first,last+1):
            layers=rows[f][1]
            if 1 not in layers:
                result.append(None);continue
            id,mat,_,color=layers[1];need(mat[:4]==swf["IDENTITY"][:4] and color==swf["COLOR_IDENTITY"],"unexpected root rendering")
            pose={"id":id,"xy":[mat[4]/20,mat[5]/20]}
            if 2 in layers:
                child,tm,name,_=layers[2]
                if actor:need((child,name,tm)==(29,"atmmc",(65536,0,0,65536,2220,100)) and 32<=f<=34,"unknown ink spawn")
                else:
                    need((child,name)==(12,"atm1") and 5<=f<=20 and tm[1:3]==(0,0),"unknown ink marker")
                    pose["marker"]=[tm[4]/20,tm[5]/20,1319*tm[0]/65536/20,810*tm[3]/65536/20]
            result.append(pose)
        return result
    receipt={"source":PIN,"member":MEMBER,"cells":cells,"actor":frames(actor,2,53,True),"ink":frames(ink,1,26)}
    tag=swf["definition"](root,14,30);need(tag[2]==0x26 and struct.unpack_from("<Ih",tag,3)==(16632,1661),"wrong sound")
    pcm=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=tag[9:],capture_output=True,check=True).stdout
    need(len(pcm)==18432*2,"wrong PCM window")
    out.mkdir()
    with wave.open(str(out/"ink.wav"),"wb") as w:
        w.setparams((1,2,11025,0,"NONE","not compressed"));w.writeframes(pcm[1661*2:(1661+16632)*2])
    atlas.save(out/"atlas.png")
    (out/"timeline.json").write_text(json.dumps(receipt,ensure_ascii=False,separators=(",",":"))+"\n")
if __name__=="__main__":
    a=argparse.ArgumentParser();a.add_argument("main",type=Path);a.add_argument("jar",type=Path);a.add_argument("out",type=Path)
    z=a.parse_args();export(z.main,z.jar,z.out.resolve())
