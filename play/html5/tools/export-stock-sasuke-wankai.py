#!/usr/bin/env python3
"""Original #548 transform F1031–1171 exact layered geometry/tint. No target form substitution."""
import argparse,json,runpy,math,struct,subprocess,wave
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
S=runpy.run_path(str(Path(__file__).with_name("export-stock-sasuke-movement.py")));W,T,J=S["W"],S["T"],S["J"]
CUES={1059:"73000280430000",1062:"05020622d800000400"}
BODY=[508,529,541,543,545,547];FX=[510,512,514,516,519,521,523,525,527,531,533,535,537,539];TINT=((0,256,0,230),(0,102,255,0))
def export(source,jar,out):
    raw=source.read_bytes();assert W["sha"](raw)==S["SHA"] and W["sha"](jar.read_bytes())==T["FFDEC_SHA"]
    r=W["load_timeline"](raw);get=lambda k,i:W["definition"](r,k,i)
    assert W["frame_states"](r,3)[1][1]=={1:(548,S["OUT"],"mc")} and W["frame_states"](r,3)[2][1][1][0]==966
    tags=list(W["tags"](get(39,548),4))
    # These two prior super-attack filtered placements are outside transform.
    # Retain their exact common fields to follow depths through their removal.
    def common(k,d):
        if k!=70:return k,d
        assert d.hex() in ("1e0117004d011999d79aa43863678000ab020101000005000000000008","1e0117004d011999d79aa43863678000af020101000005000000000008")
        _,off=W["matrix"](d,6);_,off=J["color_transform"](d,off)
        return 26,bytes([d[0]])+d[2:off+2]
    fr=J["tracked_frames"]([common(k,d) for k,d in tags],set(range(1031,1172)))
    n=1;cues={};frames=[];clips={}
    for k,d in tags:
        if k==1:n+=1
        if 1031<=n<=1171 and k in(15,89):assert k==15 and n not in cues;cues[n]=d.hex()
    assert cues==CUES
    for f,(label,z) in fr.items():
        assert label==("万解" if f==1031 else None)
        assert set(z) == ({1,23,24} if 1059<=f<=1171 and 24 in z else {1,23})
        entries=[]
        for depth in sorted(z):
            if depth==1:continue
            sid,mt,name,col=z[depth];assert name is None
            assert (depth==23 and sid in BODY and col==J["COLOR_IDENTITY"] and mt[:4]==(53719,0,0,53719) or depth==24 and sid in FX and col==TINT and mt[:4] in ((65536,0,0,65536),(76851,0,0,76851)))
            entries.append([sid,list(mt)])
        frames.append(entries)
    out.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as tmp:
        p=Path(tmp);sel=",".join(map(str,sorted(BODY+FX)))
        for fmt in ("png","svg"):T["ffdec"](jar,source,p/fmt,None,sel,"shape",fmt)
        for sid in sorted(BODY+FX):
            l,right,t,b=W["rect"](get(2,sid),2)[0]
            assert T["translated_origin"](next((p/"svg").rglob(f"{sid}.svg")))==(-l/20,-t/20)
            im=Image.open(next((p/"png").rglob(f"{sid}.png"))).convert("RGBA");assert im.size==(math.ceil((right-l)/20),math.ceil((b-t)/20))
            if sid in FX:
                a=bytearray(im.tobytes())
                for i in range(0,len(a),4):
                    if a[i+3]:a[i],a[i+1],a[i+2],a[i+3]=0,min(255,a[i+1]+102),255,(a[i+3]*230+128)//256
                im=Image.frombytes("RGBA",im.size,bytes(a))
            clips[sid]=(*im.size,im.tobytes(),None,(l,t))
    png,w,h,rects=W["build_atlas"](clips);(out/"actor.png").write_bytes(png)
    cells={sid:dict(crop=rects[sid],left=l,top=t,width=sw,height=sh,alpha=W["sha"](px[3::4])) for sid,(sw,sh,px,_,(l,t)) in clips.items()}
    snd={}
    for sid,flag,count,rate,ch,seek,sha,play,loops in [(115,47,23040,44100,2,0,"2cdae8f1f5924c22bde17e9721ceb47f3cbaceeb94e9e72aa33a3c02e1215a38",17280,1),(517,42,27665,22050,1,1633,"79f02b515f7a04ffa0d8518e920642687313e668c1c7df6b4693999ae6113f4f",27665,4)]:
        d=get(14,sid);assert (d[2],*struct.unpack_from("<Ih",d,3))==(flag,count,seek) and W["sha"](d[9:])==sha
        pcm=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=d[9:],capture_output=True,check=True).stdout
        assert len(pcm)>=(seek+count)*ch*2;pcm=pcm[seek*ch*2:(seek+play)*ch*2]
        path=out/f"sound-{sid}.wav"
        with wave.open(str(path),"wb") as f:f.setparams((ch,2,rate,0,"NONE","not compressed"));f.writeframes(pcm)
        snd[sid]=dict(path=path.name,rate=rate,count=play,channels=ch,loops=loops,sha256=W["sha"](path.read_bytes()))
    m=dict(schema="bvn33-sasuke-wankai/v1",source=S["SHA"],actor=548,form=966,outer=S["OUT"],start=1031,frames=frames,cells=cells,cues=CUES,tint=TINT,atlas=dict(path="actor.png",width=w,height=h,sha256=W["sha"](png)),sounds=snd)
    doc=(json.dumps(m,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(doc);print(W["sha"](doc),w,h)
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for n in ("source","jar","out"):p.add_argument(n,type=Path)
    a=p.parse_args();export(a.source,a.jar,a.out)
