#!/usr/bin/env python3
"""Export the original #642 F405–422 first ground throw from canonical ichigo.swf."""
import argparse,json,runpy,struct,subprocess,tempfile,wave,zlib
from pathlib import Path

R=runpy.run_path(str(Path(__file__).with_name("rukia_ground_skill_art.py")))
A,W,T=R["AIR"],R["W"],R["TITLE"];J=A["J"]
need,sha,tag=W["require"],W["sha"],T["tag"]
SOURCE="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"
RAW={405:"0717003e011bc72b7a80",410:"07170006011701a508"}
CELS={405:(318,-910,-2315),410:(262,-1018,-863)}
FRAMES=range(405,423)
SOUNDS={84:(15868,"7f3b0025e3414c37255052ce803cfc301478061dc5707b916d93dda5749c0b14"),
        319:(8261,"af08a0aa1dd77821b4d0b649ee1206e6600126d1be6be565236a729fb1dde4c3")}
def export(source,jar,out):
    need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),"private output required")
    raw=source.read_bytes();need(sha(raw)==SOURCE and sha(jar.read_bytes())==T["FFDEC_SHA"],"source signature")
    root=W["load_timeline"](raw);need(W["frame_states"](root,2)[1][1]=={1:(642,(65536,0,0,65536,20,-479),"mc")},"wrong form")
    records=list(W["tags"](W["definition"](root,39,642),4));states=J["tracked_frames"](records,set(FRAMES))
    rawPaint={};snd=[];f=1
    for k,d in records:
        if k==26 and f in FRAMES and W["u16"](d,1)==23:rawPaint[f]=d.hex()
        if k==15 and f in FRAMES:snd.append([f,d.hex()])
        if k==1:f+=1
    need(rawPaint==RAW and snd==[[410,"540003d00700006c6b0000"],[410,"3f01080100000000914fb950"]],"source visible or audio delta")
    body=(19817,0,0,72356,-231,-406)
    markers={406:("sh1atm",(17339,0,0,67478,25,-367)),407:("sh1atm",(17339,0,0,67478,25,-367)),411:("sh12atm",(20036,0,0,67478,1,-367)),412:("sh12atm",(20036,0,0,67478,1,-367))}
    for f,(label,layers) in states.items():
        sym,x,y=CELS[405 if f<410 else 410]
        visible=[(depth,s) for depth,s in layers.items() if s[2] is None]
        need(label==("摔1" if f==405 else None) and visible==[(23,(sym,(65536,0,0,65536,x,y),None,J["COLOR_IDENTITY"]))],"source visual placement")
        need(layers[28][:3]==(16,body,"bdmn") and layers[1][:3]==(17,(65536,0,0,65536,10,9),"AImain"),"source bodies")
        need((layers[24][2],layers[24][1])==markers[f] if f in markers else 24 not in layers,"source hit marker")
    # Isolate two immutable original placements. Render the same direct raw timeline
    # through a second FFDec film, comparing ordered source pixels and registration.
    p=[bytes.fromhex(d) for d in RAW.values()]
    bank=[(39,A["sprite"](64001+i,[bytes([6])+d[1:]])) for i,d in enumerate(p)]
    direct=tag(26,bytes([6])+p[0][1:])+tag(1)+tag(26,p[1])+tag(1)+tag(0)
    bank.extend([(39,R["film"](65200,[64001,64002])),(39,struct.pack("<HH",65201,2)+direct)])
    bodybuf=zlib.decompress(raw[8:]);start=W["rect"](bodybuf)[1]+4
    data=bodybuf[:start]+b"".join(tag(k,d) for k,d in W["tags"](bodybuf,start) if k)+b"".join(tag(k,d) for k,d in bank)+tag(0)
    with tempfile.TemporaryDirectory() as tmp:
        td=Path(tmp);swf=td/"source.swf";swf.write_bytes(raw[:4]+struct.pack("<I",len(data)+8)+zlib.compress(data))
        sample=R["raster"](jar,swf,td/"bank",65200,2)
        actual=R["raster"](jar,swf,td/"direct",65201,2)
        need(all(o==p and a.size==b.size and a.tobytes()==b.tobytes() for (o,a),(p,b) in zip(sample,actual)),"direct pixels differ")
    png,w,h,crops=W["build_atlas"]({i:(im.width,im.height,im.tobytes(),None,(0,0)) for i,(_,im) in enumerate(sample)})
    cells=[]
    for i,((ox,oy),im) in enumerate(sample):
        x,y,sw,sh=crops[i]
        cells.append(dict(sx=x,sy=y,sw=sw,sh=sh,x=round(1-ox,8),y=round(-23.95-oy,8),width=sw,height=sh,rgbaSha256=sha(im.tobytes())))
    out.mkdir();(out/"ichigo.png").write_bytes(png)
    cues=[]
    for ident,(frames,digest) in SOUNDS.items():
        d=W["definition"](root,14,ident)
        need(d[2]==0x2a and struct.unpack_from("<Ih",d,3)==(frames,1633) and sha(d[9:])==digest,"Source MP3 integrity")
        buf=subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","pipe:0","-f","s16le","-c:a","pcm_s16le","pipe:1"],input=d[9:],capture_output=True,check=True,timeout=20).stdout
        startAt=1000 if ident==84 else 0 # StartSound inPoint is 2000 at 44.1k for #84, no inPoint for #319
        endAt=13750 if ident==84 else frames # #84 source outPoint44=27500.
        pcm=buf[2*(1633+startAt):2*(1633+endAt)];need(len(pcm)==2*(endAt-startAt),"wrong PCM extent")
        channels=1 if ident==84 else 2
        # Authored #319 single envelope at Pos44=0 independently scales L/R.
        level=(20369,20665) if ident==319 else None
        if level:pcm=b"".join(struct.pack("<hh",*(round(v*g/32768) for g in level)) for (v,) in struct.iter_unpack("<h",pcm))
        file=f"throw-{ident}.wav"
        with wave.open(str(out/file),"wb") as wav:
            wav.setparams((channels,2,22050,0,"NONE","not compressed"));wav.writeframes(pcm)
        cues.append(dict(id=ident,file=file,rate=22050,channels=channels,pcmFrames=endAt-startAt,inPoint44=2*startAt,outPoint44=27500 if ident==84 else None,envelope=level,sha256=sha((out/file).read_bytes()),sourceMp3Sha256=digest))
    m=dict(schema="bvn33-stock-ichigo-throw/v1",source=SOURCE,actor=642,span=[405,422],idle=423,frames=[0]*5+[1]*13,cells=cells,
           art=dict(file="ichigo.png",width=w,height=h,sha256=sha(png)),body=[19817,72356,-231,-406],markers=markers,cues=cues)
    manifest=(json.dumps(m,ensure_ascii=False,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(manifest)
    print(sha(manifest),m["art"],m["cues"])
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ("source","jar","out"):p.add_argument(arg,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.out)
