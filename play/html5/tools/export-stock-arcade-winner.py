#!/usr/bin/env python3
"""Extract WinnerState's actual #70 SINGLE layout, native layers, first-form face & event sounds."""
import argparse
from io import BytesIO
import json
from pathlib import Path
import runpy
import struct
import tempfile
from xml.etree import ElementTree as ET
import zipfile
import zlib
from PIL import Image

T=Path(__file__).parent
W=runpy.run_path(str(T/"export-stock-first-j.py"));L=runpy.run_path(str(T/"export-stock-loading-motion.py"))
F=runpy.run_path(str(T/"export-stock-update-font.py"));V=runpy.run_path(str(T/"export-stock-winner-actors.py"))
TITLE=runpy.run_path(str(T/"export-stock-title-menu.py"))
sha,check,tag=W["sha"],W["require"],L["tag"]
SOURCE=L["load"]["SOURCE"]
BUTTONS={56:"more",61:"exit",67:"continue"}

def export(main,jar,out):
    raw=main.read_bytes();check(sha(raw)==F["MAIN_SHA"] and sha(jar.read_bytes())==V["FFDEC_SHA"],"wrong archive/tool")
    ui=L["load_source"](raw);items=L["verify"](ui);get=lambda k,i:W["definition"](items,k,i)
    check(L["load"]["_sel"]["symbol_class"](items)["winner_stg_mc"]==70,"wrong winner binding")
    def timeline(i):
        body=get(39,i)
        return W["tracked_frames"](W["tags"](body,4),set(range(1,W["u16"](body,2)+1)))
    fs=timeline(70);check(len(fs)==93 and not fs[93][1],"wrong winner timeline")
    def row(slot):
        sid,m,n,c=slot
        check(m[1]==m[2]==0 and c[0]==(256,256,256,256) and c[1][0]==c[1][1]==c[1][2] and c[1][3]==0,"unexpected tween")
        return (sid,m[0],m[3],m[4],m[5],c[1][0])
    idx={};rows=[];seq=[]
    for f in range(1,93):
        order=[]
        for d,s in sorted(fs[f][1].items()):
            if d in (6,8):continue  # WinnerState hides f1/f2 in SINGLE; they are not silhouettes.
            check((d,s[0])in ((1,36),(4,39),(10,42),(12,47),(13,45),(15,68)),"unexpected root slot")
            q=row(s)
            if q not in idx:idx[q]=len(rows);rows.append(q)
            order.append(idx[q])
        seq.append(order)
    quote=[row(q[1])for _,q in timeline(45).values()]
    btns=[(BUTTONS[s[0]],s[1][4]/20,s[1][5]/20) for k,s in sorted(timeline(68)[1][1].items())]
    blink=[bool(s) for _,s in timeline(64).values()]
    check(blink==[True]*19+[False]*10,"unexpected Continue blink")
    reg={};pics={};out.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(BytesIO(raw[F["ZIP_OFFSET"]:F["ZIP_OFFSET"]+F["ZIP_SIZE"]])) as z:
        fighter=ET.fromstring(z.read("assets/config/fighter.xml")).find("fighter[@id='ichigo']")
        face=z.read(fighter.find("face").get("win_url"));check(sha(face)=="4ea647d66c07972da790ae49cbc0f5633a2419bd42fa03cb062f5f7bf7db46b9","wrong face")
        quotes=[e.text for e in fighter.findall("says/say_item")]
        audio={}
        for key,samples in (("win",107712),("winloop",459072)):
            data=z.read("assets/bgm/"+key+".mp3");name=key+".mp3";(out/name).write_bytes(data)
            audio[key]={"file":name,"bytes":len(data),"sha256":sha(data),"rate":16000,"channels":2,"frames":samples}
        font=z.read("assets/font/font1.png");xml=z.read("assets/font/font1.xml")
        check(sha(font)==F["PNG_SHA"] and sha(xml)==F["XML_SHA"],"font assets")
        glyphs={int(e.get("id")):{k:int(v) for k,v in e.attrib.items()}for e in ET.fromstring(xml).findall("chars/char")}
        for c in "SCORE0123456789":pics["font"+c]=F["compose"](Image.open(BytesIO(font)).convert("RGBA"),glyphs,c,44,10)
    with tempfile.TemporaryDirectory() as tmp:
        p=Path(tmp);swf=p/"winner.swf";swf.write_bytes(ui)
        ffd=L["load"]["ffdec_export"]
        bounds={i:W["rect"](next(d for k,d in items if k in (2,22,32,83) and W["u16"](d)==i),2)[0]for i in (41,44,47)}
        for i,file in sorted(V["render_shapes"](jar,swf,bounds,p/"shapes","png").items(),reverse=True):
            pics[str(i)]=Image.open(file).convert("RGBA");r=bounds[i];reg[str(i)]=[r[0]/20,r[2]/20]
        # Native #42 frame border is above the dynamic bitmap at index zero.
        x,y=reg.pop("41");border=pics.pop("41");faceLayer=Image.new("RGBA",border.size)
        faceLayer.alpha_composite(Image.open(BytesIO(face)).convert("RGBA"),(-int(x),-int(y)))
        faceLayer.alpha_composite(border);pics["42"]=faceLayer;reg["42"]=[x,y]
        for fmt in ("png","svg"):ffd(jar,swf,p/fmt,"button",fmt,BUTTONS,"java")
        for i,key in BUTTONS.items():
            for fname in ("1_up","2_over","3_down","4_hittest"):
                stem="b"+key+fname[0];folder="DefineButton2_"+str(i)
                pics[stem]=Image.open(p/"png"/folder/(fname+".png")).convert("RGBA")
                x,y=TITLE["translated_origin"](p/"svg"/folder/(fname+".svg"));reg[stem]=[-x,-y]
        # Freeze each original #35 pose inside #36; retain exactly Winner root depth 1.
        # Loading's #103 has the same placement plus #102. Omit that unrelated overlay.
        head=get(39,103);display=list(W["tags"](head,4))
        check([k for k,d in display]==[26,26,1,0] and display[1][1]==bytes.fromhex("060500660000"),"loading-only ornament")
        body=zlib.decompress(ui[8:]);offset=L["load"]["_root"]["root_tag_start"](body)
        stripped=[(k,head[:4]+b"".join(tag(kk,d) for kk,d in display[:1]+display[2:]) if k==39 and d==head else d) for k,d in items]
        clones=[]
        for n,leaf in enumerate(range(6,35,2)):
            i=200+3*n
            clones.extend((L["sprite"](i,[bytes.fromhex("060100")+struct.pack("<H",leaf)+bytes(1)]),
                          L["remap_child"](items,36,i+1,35,i),L["remap_child"](stripped,103,i+2,36,i+1)))
        expanded=body[:offset]+b"".join(tag(k,d)for k,d in items[:-1])+b"".join(clones)+tag(0)
        swf.write_bytes(b"FWS"+ui[3:4]+struct.pack("<I",8+len(expanded))+expanded)
        ffd(jar,swf,p/"bg","sprite","png",L["BG_SYMBOLS"],"java")
        bg=Image.new("RGBA",(3*800,5*600))
        for n,i in enumerate(L["BG_SYMBOLS"]):
            im=Image.open(p/"bg"/("DefineSprite_"+str(i))/"1.png").convert("RGBA")
            check(im.size==(1400,1050),"background framing");bg.paste(im.crop((316,208,1116,808)),((n%3)*800,(n//3)*600))
    cells={};atlas=Image.new("RGBA",(1024,1200));x=y=h=0
    for k,im in pics.items():
        if x+im.width+2>atlas.width:x=0;y+=h+2;h=0
        cells[k]=[x+1,y+1,im.width,im.height];atlas.paste(im,(x+1,y+1));x+=im.width+2;h=max(im.height,h)
    check(y+h+2<=atlas.height,"atlas overflow")
    images={}
    for key,im in (("background",bg),("layers",atlas.crop((0,0,atlas.width,y+h+2)))):
        name=key+".png";im.save(out/name,compress_level=9);data=(out/name).read_bytes()
        images[key]={"file":name,"bytes":len(data),"sha256":sha(data),"width":im.width,"height":im.height}
    m=dict(schema="bvn33-arcade-winner/v1",source=SOURCE,binary=229,symbol=70,rows=rows,seq=seq,txt=quote,
           buttons=btns,buttonFirst=76,blink=blink,quotes=quotes,cells=cells,reg=reg,images=images,audio=audio)
    data=(json.dumps(m,ensure_ascii=False,separators=(",",":"))+"\n").encode()
    (out/"manifest.json").write_bytes(data);print(sha(data))

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for k in ("main","jar","output"):p.add_argument(k,type=Path)
    a=p.parse_args();export(a.main,a.jar,a.output)
