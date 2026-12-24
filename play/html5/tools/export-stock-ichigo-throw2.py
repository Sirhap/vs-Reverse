#!/usr/bin/env python3
"""Export the source #642 F447–465 second ground throw from canonical ichigo.swf."""
import argparse,json,runpy,struct,subprocess,tempfile,wave,zlib
from pathlib import Path
R=runpy.run_path(str(Path(__file__).with_name("rukia_ground_skill_art.py")))
A,W,T=R["AIR"],R["W"],R["TITLE"];J=A["J"]
need,sha,tag=W["require"],W["sha"],T["tag"]
SOURCE="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"
RAW={447:"0717003e011bc72b7a80",452:"07170030011bbc8b7f80",453:"0317003201",455:"0317003401",457:"0317003601",459:"0317003801",461:"0317003a01",464:"0317003c01"}
KEYS=list(RAW)
CELS=[318,304,306,308,310,312,314,316]
FRAMES=range(447,466)
HIT={448:("sh2atm",(17339,0,0,67478,25,-367)),449:("sh2atm",(17339,0,0,67478,25,-367)),
     453:("sh22atm",(48851,0,0,121010,30,-1169)),454:("sh22atm",(48851,0,0,121010,30,-1169))}
def export(source,jar,out):
    need(not out.exists() and not out.resolve().is_relative_to(Path(__file__).resolve().parents[3]),"new private output required")
    raw=source.read_bytes();need(sha(raw)==SOURCE and sha(jar.read_bytes())==T["FFDEC_SHA"],"source signature")
    root=W["load_timeline"](raw);need(W["frame_states"](root,2)[1][1]=={1:(642,(65536,0,0,65536,20,-479),"mc")},"wrong form")
    records=list(W["tags"](W["definition"](root,39,642),4));states=J["tracked_frames"](records,set(FRAMES))
    rawPaint={};snd=[];f=1
    for k,d in records:
        if k==26 and f in FRAMES and W["u16"](d,1)==23:rawPaint[f]=d.hex()
        if k==15 and f in FRAMES:snd.append([f,d.hex()])
        if k==1:f+=1
    need(rawPaint==RAW and snd==[[451,"920002509c0000"],[451,"3f01080100000000914fb950"]],"source visible/audio delta")
    body=(22012,0,0,72356,-126,-416);indexes=[]
    for f,(label,layers) in states.items():
        i=max(i for i,k in enumerate(KEYS) if k<=f);indexes.append(i)
        xy=(-910,-2315) if i==0 else (-1080,-2305)
        visible=[(depth,s) for depth,s in layers.items() if s[2] is None]
        need(label==("摔2" if f==447 else None) and visible==[(23,(CELS[i],(65536,0,0,65536,*xy),None,J["COLOR_IDENTITY"]))],"source visual placement")
        need(layers[28][:3]==(16,body,"bdmn") and layers[1][:3]==(17,(65536,0,0,65536,10,9),"AImain"),"source bodies")
        need((layers[24][2],layers[24][1])==HIT[f] if f in HIT else 24 not in layers,"source hit marker")
    direct=[];placements=[];last=None
    for k in KEYS:
        d=bytes.fromhex(RAW[k])
        if last is None or d[0]==7:
            last=bytes([6])+d[1:]
        else:
            last=last[:3]+d[3:5]+last[5:]
        placements.append(last)
        direct.extend([tag(26,bytes([6])+d[1:] if k==447 else d),tag(1)])
    bank=[(39,A["sprite"](64001+i,[p])) for i,p in enumerate(placements)]
    bank.extend([(39,R["film"](65200,[64001+i for i in range(len(placements))])),(39,struct.pack("<HH",65201,len(KEYS))+b"".join(direct)+tag(0))])
    bb=zlib.decompress(raw[8:]);start=W["rect"](bb)[1]+4
    data=bb[:start]+b"".join(tag(k,d) for k,d in W["tags"](bb,start) if k)+b"".join(tag(k,d) for k,d in bank)+tag(0)
    with tempfile.TemporaryDirectory() as tmp:
        td=Path(tmp);swf=td/"source.swf";swf.write_bytes(raw[:4]+struct.pack("<I",len(data)+8)+zlib.compress(data))
        sample=R["raster"](jar,swf,td/"bank",65200,len(KEYS));actual=R["raster"](jar,swf,td/"direct",65201,len(KEYS))
        need(all(o==p and a.size==b.size and a.tobytes()==b.tobytes() for (o,a),(p,b) in zip(sample,actual)),"direct pixels differ")
    png,w,h,crops=W["build_atlas"]({i:(im.width,im.height,im.tobytes(),None,(0,0)) for i,(_,im) in enumerate(sample)})
    cells=[]
    for i,((ox,oy),im) in enumerate(sample):
        x,y,sw,sh=crops[i]
        cells.append(dict(sx=x,sy=y,sw=sw,sh=sh,x=round(1-ox,8),y=round(-23.95-oy,8),width=sw,height=sh,rgbaSha256=sha(im.tobytes())))
    d=W["definition"](root,14,146);digest="920390f8e0b217d84100d6152294f5f179fc2de22354a908bf8492a45f4ceb68"
    need(d[2]==0x2a and struct.unpack_from("<Ih",d,3)==(20008,1633) and sha(d[9:])==digest,"source #146 MP3")
    buf=subprocess.run(["ffmpeg","-v","error","-f","mp3","-i","pipe:0","-f","s16le","-c:a","pcm_s16le","pipe:1"],input=d[9:],capture_output=True,check=True,timeout=20).stdout
    pcm=buf[2*1633:2*(1633+20008)];need(len(pcm)==40016,"source PCM")
    out.mkdir();(out/"ichigo.png").write_bytes(png)
    file="throw-146.wav"
    with wave.open(str(out/file),"wb") as wav:
        wav.setparams((1,2,22050,0,"NONE","not compressed"));wav.writeframes(pcm)
    m=dict(schema="bvn33-stock-ichigo-throw2/v1",source=SOURCE,actor=642,span=[447,465],idle=466,frames=indexes,cells=cells,
           art=dict(file="ichigo.png",width=w,height=h,sha256=sha(png)),body=[22012,72356,-126,-416],markers=HIT,
           cue=dict(id=146,file=file,rate=22050,channels=1,pcmFrames=20008,outPoint44=40016,sha256=sha((out/file).read_bytes()),sourceMp3Sha256=digest),sharedSound=319)
    manifest=(json.dumps(m,ensure_ascii=False,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(manifest);print(sha(manifest),m["art"],m["cue"])
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for arg in ("source","jar","out"):p.add_argument(arg,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.out)
