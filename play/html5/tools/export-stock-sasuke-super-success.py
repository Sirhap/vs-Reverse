#!/usr/bin/env python3
"""F684–753: render the original depth-23 display list, retaining both PlaceObject3 filters."""
import argparse, io, json, runpy, struct, subprocess, wave
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
A=runpy.run_path(str(Path(__file__).with_name("verify-stock-sasuke-super-branch.py")))
S,W=A["S"],A["W"]
ART={332,333,335,337,339,341,343,345,347,349,351,353,355,357,359,361,363,365,367,370,403,405}
def tag(kind,b):
    return (struct.pack("<H",kind<<6|len(b)) if len(b)<63 else struct.pack("<HI",kind<<6|63,len(b)))+b
def stage_rect(*v):
    n=max(abs(i).bit_length()+1 for i in v)
    bits=f"{n:05b}"+"".join(format(i%(2**n),f"0{n}b") for i in v)
    bits+="0"*(-len(bits)%8);return int(bits,2).to_bytes(len(bits)//8,"big")
def render(jar,p,defs,sequence,folder):
    # 512x512 transparent registration sheet; stage origin = [256,256].
    head=stage_rect(-5120,5120,-5120,5120)+struct.pack("<HH",30*256, len([k for k,d in sequence if k==1]))
    swf=head+defs+b"".join(tag(k,d) for k,d in sequence)+tag(0,b"")
    source=p/(folder+".swf");source.write_bytes(b"FWS"+bytes([10])+struct.pack("<I",8+len(swf))+swf)
    subprocess.run(["java","-Duser.home="+str(p),"-jar",str(jar.resolve()),"-format","frame:png","-export","frame",str(p/folder),str(source)],check=True,capture_output=True)
def write_sound(out,root,sid,count,key,saved,envelope=False):
    b=W["definition"](root,14,sid);flag=b[2];rawCount,seek=struct.unpack_from("<Ih",b,3);assert flag in (47,42) and 0<count<=rawCount
    ch,rate=(2,44100) if flag==47 else (1,22050)
    raw=subprocess.run(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","pipe:1"],input=b[9:],capture_output=True,check=True).stdout
    assert len(raw)>=(seek+count)*ch*2;pcm=raw[seek*ch*2:(seek+count)*ch*2]
    if envelope:
        assert sid==118 and ch==1
        pcm=b"".join(struct.pack("<hh",*(abs(v)*level//32768*(1 if v>=0 else -1) for level in (20369,20665))) for v, in struct.iter_unpack("<h",pcm));ch=2
    data=io.BytesIO()
    with wave.open(data,"wb") as w:w.setparams((ch,2,rate,0,"NONE","not compressed"));w.writeframes(pcm)
    wav=data.getvalue()
    if saved:assert (out/saved).read_bytes()==wav
    else:saved=key+".wav";(out/saved).write_bytes(wav)
    return dict(path=saved,rate=rate,count=count,channels=ch,sha256=W["sha"](wav))
def export_shadow(out):
    # ShadowEffectView offsets RGB on unassociated source bytes. Runtime GPU
    # canvases lose information in translucent filtered #333 pixels.
    src=Image.open(out/"actor.png").convert("RGBA")
    r,g,b,a=src.split()
    sh=Image.merge("RGBA",tuple(c.point(lambda v,off=n:min(255,v+off)) for c,n in zip((r,g,b),(28,99,207)))+(a,))
    sh.paste((0,0,0,0),mask=a.point(lambda v:0 if v else 255))
    sh.save(out/"shadow.png",compress_level=9)
def export(source,jar,out):
    aud=A["audit"](source);raw=source.read_bytes();root=W["load_timeline"](raw);assert W["sha"](jar.read_bytes())==S["T"]["FFDEC_SHA"]
    defs=b"".join(tag(k,d) for k,d in root if k==36 or k in (2,39) and int.from_bytes(d[:2],"little") in ART)
    seq=[];n=1
    for k,d in W["tags"](W["definition"](root,39,548),4):
        if 684<=n<=753:
            if k==1:seq.append((k,d))
            elif k in (26,28,70):
                off={26:1,28:0,70:2}[k]
                if struct.unpack_from("<H",d,off)[0]==23:seq.append((k,d))
        if k==1:n+=1
    assert seq[1]==(70,bytes.fromhex(aud["filters"][684]))
    out.mkdir(parents=True,exist_ok=True);clips={};stamps={};frames=[]
    with TemporaryDirectory() as tmp:
        p=Path(tmp);render(jar,p,defs,seq,"actor")
        # Compare native filtered export to the very same placement without its filter.
        d=bytes.fromhex(aud["filters"][684]);render(jar,p,defs,[(26,d[:1]+d[2:-11]),(1,b"")],"no-filter")
        for f in range(684,754):
            im=Image.open(p/"actor"/f"{f-683}.png").convert("RGBA");bounds=im.getbbox()
            if f in (686,687):assert bounds is None;frames.append(None);continue
            assert bounds and all(0<v<512 for v in bounds)
            if f==684:
                ref=Image.open(p/"no-filter"/"1.png").convert("RGBA");rb=ref.getbbox()
                assert rb and bounds[0]<rb[0] and bounds[2]>rb[2] and im.tobytes()!=ref.tobytes(),(bounds,rb)
            clip=im.crop(bounds);px=clip.tobytes();key=(bounds,W["sha"](px));fid=stamps.setdefault(key,f)
            if fid==f:clips[f]=(*clip.size,px,None,(bounds[0]-256,bounds[1]-256))
            frames.append(fid)
    assert len(frames)==70 and frames[:5]==[684,684,None,None,684] and frames[5]!=frames[6]
    png,w,h,crops=W["build_atlas"](clips);(out/"actor.png").write_bytes(png);export_shadow(out)
    cells={f:dict(crop=crops[f],x=x,y=y,alpha=W["sha"](px[3::4])) for f,(sw,sh,px,_,(x,y)) in clips.items()}
    snd={}
    for sid,count,key,saved,env in [(155,19584,"155","../stock-sasuke-up-j/sound-155.wav",False),(50,11520,"50","../stock-sasuke-first-j/sound-50.wav",False),(115,23040,"115","../stock-sasuke-up-j/sound-115.wav",False),(118,8261,"118-env","../stock-sasuke-third-j/sound-118.wav",True),(118,8261,"118",None,False),(368,50840,"368",None,False)]:
        snd[key]=write_sound(out,root,sid,count,key,saved,env)
    m=dict(schema="bvn33-sasuke-super-success/v1",source=S["SHA"],actor=548,start=684,stageOuter=S["OUT"],frames=frames,cells=cells,markers={f:[name,mt] for f,name,mt in aud["attacks"]},body=S["BODY"],child=aud["child"],filters=aud["filters"],atlas=dict(path="actor.png",w=w,h=h,sha256=W["sha"](png)),sounds=snd,cues={690:["155","118-env"],700:["50","118-env"],708:["155","118"],718:["50","118"],725:["115","118-env"],738:["368"],739:["118-env"]})
    data=(json.dumps(m,ensure_ascii=False,separators=(",",":"))+"\n").encode();(out/"manifest.json").write_bytes(data);print(W["sha"](data),w,h,len(cells))
if __name__=="__main__":
    a=argparse.ArgumentParser(description=__doc__)
    for k in ("source","jar","out"):a.add_argument(k,type=Path)
    opts=a.parse_args();export(opts.source,opts.jar,opts.out)
