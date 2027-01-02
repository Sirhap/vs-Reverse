#!/usr/bin/env python3
"""Reproduce first-form village or forest AI ranges and skill-specific break flags.
Arguments: canonical extracted assets/fighter, pinned FFDec jar, output MJS.
No SWF or external process is needed by the released game.
"""
import argparse, hashlib, json, re, runpy, subprocess, tempfile
from pathlib import Path

W=runpy.run_path(str(Path(__file__).with_name("export-stock-walk.py")))
FF="3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3"
roles={"sakura":("8e8c07a5ac4a2fb9ba2f516e792d4993456cd0f66cb52361498da8c8c8a22099",629,5,4,3),
       "sasuke":("381e2c4555b64aba45d3b3bfe2074e3f6799ec984c4eba0a9ac6144f5d23a105",548,7,6,5)}
forest_roles={"kakashi":("b99c838c6544afaa4edee34c50f8b27036f3cdd683ec6932fc43a8a8c5b8f958",642,6,5,4),
             "lee":("0eb3cf57729b22d77e52e674e1889c631d992b2e702bf0d33276445e95a2b443",472,31,30,29),
             "neji":("50712038ac587694436def8c60e9be2bb44c0661b708f9af93be22538583efe9",539,12,11,10)}
third_roles={"gaara":("135efe01dae37992def9ced356a3c5154cfeb7c01d638e13a0adffd0e20133c1",500,6,5,4),
             "temari":("bdc18e6e522835aae97bd7e226caa76bf46d1dcac8b4460803e61fa976c9d5a5",505,5,4,3),
             "killerbee":("5add5e0ff9dfe09b4a03452d98203e8b9f612475ab636a31be438ec3e1785f02",759,5,4,3)}
fourth_roles={"sasuke_xz":("3ef0a63e67b47b1ed8bfe469c06ecd6959fab589795fc7a99a7d53d502cebb94",602,6,5,4),
              "karin":("42fbba0adc86430fff9eaae7cfb021ecc99ce2aadb4c33bc2812c87bab54c088",425,5,4,3),
              "juggo":("bdbffffea888385bc7c62966a9a9d2ea08f187b92eb72cd0b55daf0f653fd327",505,6,5,4)}
fifth_roles={"itachi":("c172af9baefd97a3b98f8f84c0a786618cec0a369f6de79e89053f8a5264d49f",566,8,7,6)}
sixth_roles={"naruto_xianren":("906766771c17e67a497080469317e3dcd2a50c606b1b7aaa662156d14c98b532",539,8,7,6),
             "jiraiya":("143b5c8d337e29fd94bfdb2155fdb15aa8332b26a70659f97b962f101ae925f1",371,6,5,4),
             "orochimaru":("91cf49183fc1b4f93506f8c9921d41f9e7050f04453c1d03b54cb83bf851bcf5",559,9,8,7)}
seventh_roles={"pain":("1568f350579ef845c1df143c9118fb3c98253feec99dc544703e51c4b35a4ee9",622,7,6,5),
               "konan":("93c7551e3250e96333417a4916ab6c5fcbe635cc75af118e19ce429c7c7dc468",561,6,5,4)}
bleach_first_roles={"uryuu":("1224472145049519f8ac333304a8189fc440eb53ef2c78b5cc142dd1e4c2db2e",387,10,9,8),
                    "chad":("3c3657e1784f322ad5bb0c1eb44781b034c4f8da925e466c99fb8ddea210e50a",541,5,4,3),
                    "ichigo_zero":("1da57adae151a84a3f3bfc839c4944a5e1f02e505e0c61b480076ce9a1bfb0e9",270,16,15,14)}
eighth_roles={"madara":("7f0d543386657aa5a36939b13f06b7e80fc213998994a5d74f641fc1b14dad4d",906,8,7,6)}
# Naruto's public roster ID and its actual original F2 SWF/class are different.
source_names={"naruto_xianren":"naruto_xr"}
skills={"attack":("砍1","kanmian","k1"),"skill1":("砍技1","kj1mian","kj1"),
        "skill2":("砍技2","kj2mian","kj2"),"zhao1":("招1","zh1mian","zh1"),
        "zhao2":("招2","zh2mian","zh2"),"zhao3":("招3","zh3mian","zh3"),
        "bisha":("必杀","bsmian","bs"),"bishaUp":("上必杀","sbsmian","sbs"),"bishaSuper":("超必杀","cbsmian","cbs")}
air_skills={"attackAIR":("跳砍","tkanmian","tk"),"skillAIR":("跳招","tzmian","tz"),"bishaAIR":("空中必杀","kbsmian","kbs")}
def export(directory,jar,group="village"):
    assert W["sha"](jar.read_bytes())==FF
    outputs={}
    for id,(pin,actor,ai,marker,shape) in {"forest":forest_roles,"village":roles,"third":third_roles,"fourth":fourth_roles,"fifth":fifth_roles,"sixth":sixth_roles,"seventh":seventh_roles,"eighth":eighth_roles,"bleach-first":bleach_first_roles}[group].items():
        name=source_names.get(id,id);path=directory/(name+".swf");raw=path.read_bytes();assert W["sha"](raw)==pin
        root=W["load_timeline"](raw);get=lambda n:W["definition"](root,39,n)
        frame=lambda n,count:W["frame_states"](W["tags"](get(n),4),count)
        if id=="uryuu":
            # #387 has a root PlaceObject3 with the original screen blend and
            # matrix. Read this exact placement, not a replacement #737 rect.
            frame_no=1;slots=[]
            for kind,tag in root:
                if kind==1:frame_no+=1
                if frame_no>2:break
                if kind==70 and frame_no==2:slots.append(tag)
            assert len(slots)==1
            tag=slots[0];assert tag[:4]==bytes.fromhex("36010100") and W["u16"](tag,4)==387
            sid=W["u16"](tag,4);outer,at=W["matrix"](tag,6);at+=2;slot=tag[at:tag.index(0,at)].decode()
        else:sid,outer,slot=W["frame_states"](root,2)[1][1][1]
        assert (sid,slot)==(actor,"mc")
        sid,inner,slot=frame(actor,1)[0][1][1]
        assert (sid,slot)==(ai,"AImain") and W["u16"](get(ai),2)==2
        assert frame(marker,1)[0][1]=={1:(shape,W["IDENTITY"],None)}
        bounds=W["rect"](W["definition"](root,32,shape),2)[0];assert bounds==(0,1319,0,810)
        nameToMx={name:mx for sid,mx,name in frame(ai,2)[1][1].values() if sid==marker}
        labels={};num=1
        for kind,b in W["tags"](get(actor),4):
            if kind==1:num+=1
            if kind==43:labels[b.rstrip(b"\0").decode()]=num
        with tempfile.TemporaryDirectory() as td:
            subprocess.run(["java","-jar",str(jar),"-selectclass",name+"_fla.MainTimeline","-export","script",td,str(path.resolve())],
                           check=True,capture_output=True)
            script=(Path(td)/"scripts"/(name+"_fla")/"MainTimeline.as").read_text()
        frame2=script.split("internal function frame2()",1)[1].split("internal function frame3()",1)[0]
        hits={k:re.search(r'"isBreakDef":(true|false)',b).group(1)=="true"
              for k,b in re.findall(r'this.defineAction\("([^"]+)",\{(.*?)\}\);',frame2,re.S)}
        assert len(hits)==17 if id=="ichigo_zero" else len(hits)>=20
        assert {m for _,m,_ in skills.values() if m not in nameToMx}==({"sbsmian"} if id in ("sakura","lee") else {"bsmian"} if id=="uryuu" else set())
        if id in ("sakura","uryuu"):assert "absmian" in nameToMx  # author's actual name; do not alias to original sbsmian lookup
        if id=="lee":assert "kbsmian" in nameToMx and "上必杀" not in labels
        outputs[id]=dict(actor=actor,outer=outer,inner=inner,
                         skills={k:dict(frame=labels[label],matrix=nameToMx.get(m),breaks=any(v for name,v in hits.items() if name==prefix or name.startswith(prefix) and name[len(prefix):].isdigit()) if group=="bleach-first" else any(v for name,v in hits.items() if prefix in name))
                                 for k,(label,m,prefix) in ({**skills,**air_skills} if id=="sakura" or group in ("fourth","fifth","sixth","seventh","eighth","bleach-first") else skills).items() if label in labels})
    return "// Generated from original first-form AImain F2 / MainTimeline F2. Private runtime data.\nconst freeze=o=>{if(o&&typeof o===\"object\"){Object.values(o).forEach(freeze);Object.freeze(o);}return o;};\nexport const source=freeze("+json.dumps(outputs,separators=(",",":"))+");\n"

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for key in ("directory","jar","output"):p.add_argument(key,type=Path)
    p.add_argument("--group",choices=("village","forest","third","fourth","fifth","sixth","seventh","eighth","bleach-first"),default="village")
    a=p.parse_args();data=export(a.directory,a.jar,a.group);a.output.write_text(data);print(hashlib.sha256(data.encode()).hexdigest())
