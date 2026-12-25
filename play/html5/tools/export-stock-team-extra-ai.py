#!/usr/bin/env python3
"""Export original neutral ground AI markers for legal non-Arcade roster forms.
Uses only the canonical user-provided fighter SWFs and pinned FFDec. No music or
other media is copied into the output. The original root form and named
AImain marker, the actual actor's action labels, and its own frame script
define each range and break-defense flag.
"""
import argparse, json, re, runpy, subprocess, tempfile
from pathlib import Path

W=runpy.run_path(str(Path(__file__).with_name("export-stock-walk.py")))
FF="3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3"
# SWF name, original SHA, root frame, actor, AImain, marker, shape.
ROLES={
 "ichigo":("ichigo","8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2",2,642,17,16,15),
 "rukia":("rukia","2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a",2,499,6,5,4),
 "rukia_shijie":("rukia","2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a",3,952,500,5,4),
 "didala":("didala","3af9755efc048c4d68229105d9faf77080d98df4e7abd94d87d1e3c796ef78c7",2,524,6,5,4),
 "grimmjow":("grimmjow","b8700d6077f980ba5c26f0b5b47708ebc77d5616fb75b7fadc45a54f07b78596",2,515,11,10,9),
 "ichigo_neixu":("ichigo_zero","1da57adae151a84a3f3bfc839c4944a5e1f02e505e0c61b480076ce9a1bfb0e9",3,729,271,15,14),
 "ichigo_xuhua_half":("ichigo","8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2",4,1855,1170,1169,15),
 "kakashi_sw":("kakashi_sw","5bacc721a35a99fb99109698f4d442e711c76085a6aa81d50bc761e9ab4a9584",2,551,6,5,4),
 "kenshin":("kenshin","2dbcc860bc70c17b208eb560abbc0de9d83c2cff954e9110e592d1e87ef4a899",2,618,3,2,1),
 "naruto_yw":("naruto","73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad",3,1302,738,9,8),
 "obito":("obito","02992a2e2d47dd3e7032c0b03ada091c08f5c603340fd3bb104a0148aec2ad10",2,449,6,5,4),
 "orihime":("orihime","27db356b8519575b82edc97dab59073e8bb81e347a825d24f7730546fedd834e",2,503,8,7,6),
 "sasuke_zy":("sasuke","381e2c4555b64aba45d3b3bfe2074e3f6799ec984c4eba0a9ac6144f5d23a105",3,966,549,6,5),
 "soifon":("soifon","fffea7ee02030ef4b31462aa3a426ac23a2d8f969757f0b5df8aed65d48b3fdb",2,492,9,8,7)
}
SKILLS={"attack":("砍1","kanmian","k1"),"skill1":("砍技1","kj1mian","kj1"),
        "skill2":("砍技2","kj2mian","kj2"),"zhao1":("招1","zh1mian","zh1"),
        "zhao2":("招2","zh2mian","zh2"),"zhao3":("招3","zh3mian","zh3")}
def export(directory,jar):
    assert W["sha"](jar.read_bytes())==FF
    output={}
    for id,(name,pin,rootframe,actor,ai,marker,shape) in ROLES.items():
        path=directory/(name+".swf");raw=path.read_bytes();assert W["sha"](raw)==pin
        root=W["load_timeline"](raw);get=lambda n:W["definition"](root,39,n)
        frame=lambda n,count:W["frame_states"](W["tags"](get(n),4),count)
        sid,outer,slot=W["frame_states"](root,rootframe)[rootframe-1][1][1]
        assert (sid,slot)==(actor,"mc"),(id,sid,slot)
        sid,inner,slot=frame(actor,1)[0][1][1]
        assert (sid,slot)==(ai,"AImain") and W["u16"](get(ai),2)==2
        assert frame(marker,1)[0][1]=={1:(shape,W["IDENTITY"],None)}
        assert W["rect"](W["definition"](root,32,shape),2)[0]==(0,1319,0,810)
        # Air/super names can be duplicated or absent in the original. This
        # export admits only the six unique ground markers used by Level6.
        slots=frame(ai,2)[1][1].values()
        matrices={}
        for _,name_,_ in SKILLS.values():
            found=[mx for sid,mx,key in slots if sid==marker and key==name_]
            assert len(found)==1,(id,name_,found)
            matrices[name_]=found[0]
        labels={};num=1
        for kind,b in W["tags"](get(actor),4):
            if kind==1:num+=1
            if kind==43:labels[b.rstrip(b"\0").decode()]=num
        with tempfile.TemporaryDirectory() as td:
            subprocess.run(["java","-jar",str(jar),"-selectclass",name+"_fla.MainTimeline","-export","script",td,str(path.resolve())],
                           check=True,capture_output=True)
            script=(Path(td)/"scripts"/(name+"_fla")/"MainTimeline.as").read_text()
        action_source=re.search(rf"internal function frame{rootframe}\(\)(.*?)(?=\n\s*internal function frame\d+\(|\Z)",script,re.S).group(1)
        hits={key:re.search(r'"isBreakDef":(true|false)',body).group(1)=="true"
              for key,body in re.findall(r'this\.(?:\$fighter_ctrler\.)?defineAction\("([^"]+)",\{(.*?)\}\);',action_source,re.S)}
        assert all(any(action==prefix or action.startswith(prefix) and action[len(prefix):].isdigit() for action in hits) for _,_,prefix in SKILLS.values()),(id,hits)
        output[id]=dict(actor=actor,outer=outer,inner=inner,skills={
          key:dict(frame=labels[label],matrix=matrices[name_],
                   breaks=any(v for action,v in hits.items()
                              if action==prefix or action.startswith(prefix) and action[len(prefix):].isdigit()))
          for key,(label,name_,prefix) in SKILLS.items()})
    return "// Generated from original signed roster root form/AImain F2 and matching MainTimeline action frame.\nconst freeze=o=>{if(o&&typeof o===\"object\"){Object.values(o).forEach(freeze);Object.freeze(o);}return o;};\nexport const source=freeze("+json.dumps(output,separators=(",",":"))+");\n"

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    for key in ("directory","jar","output"):p.add_argument(key,type=Path)
    a=p.parse_args();data=export(a.directory,a.jar);a.output.write_text(data);print(W["sha"](data.encode()))
