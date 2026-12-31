#!/usr/bin/env python3
"""Check ordinary Itachi's unbound air super against the supplied fighter SWF and stock scripts."""
import argparse
from pathlib import Path
import re
import runpy

def audit(swf):
    here = Path(__file__).resolve().parent
    export = runpy.run_path(str(here / "export-stock-itachi.py"))
    raw = swf.read_bytes()
    w = export["W"]
    if w["sha"](raw) != export["SHA"]:
        raise ValueError("Expected original non-assist fighter/itachi.swf")
    root = w["load_timeline"](raw)
    assert w["frame_states"](root, 2)[1][1] == {1: (566, export["OUTER"], "mc")}
    classes = []
    for kind, data in root:
        if kind != 76:
            continue
        i = 2
        for _ in range(w["u16"](data, 0)):
            end = data.index(0, i + 2)
            if w["u16"](data, i) == 566:
                classes.append(data[i+2:end].decode())
            i = end + 1
    assert classes == ["itachi_fla.卡卡西_1"]
    labels = {}
    frame = 1
    for kind, data in w["tags"](w["definition"](root, 39, 566), 4):
        if kind == 43:
            name = data.split(b"\0")[0].decode()
            assert name not in labels
            labels[name] = frame
        if kind == 1:
            frame += 1
    assert (frame - 1, len(labels)) == (1214, 41)
    assert [labels[k] for k in ("跳砍", "跳招", "跳招2", "跳招3", "上必杀", "必杀", "超必杀")] == [80, 98, 108, 116, 565, 636, 741]
    assert "空中必杀" not in labels
    src = here.parents[2] / "decompiled"
    scripts = src / "fighters/itachi/scripts"
    role = (scripts / (classes[0].replace(".", "/") + ".as")).read_text()
    assert re.search(r'function frame91\(\)[^{]*\{\s*parent\.\$mc_ctrler\.setSkillAIR\(\);\s*\}', role)
    assert not any("setBishaAIR(" in f.read_text() for f in scripts.rglob("*.as"))
    engine = (src / "main/scripts/net/play5d/game/bvn/fighter/ctrler/FighterMcCtrler.as").read_text()
    grant = engine.split("public function setBishaAIR(", 1)[1].split("public function", 1)[0]
    assert 'param1:String = "空中必杀"' in grant
    assert re.search(r'if\(!_mc\.checkFrame\(param1\)\)\s*\{\s*return;\s*\}\s*_action\.bishaAIR = param1;', grant)
    assert re.findall(r'(?<!function )\bsetBishaAIR\(([^)]*)\)', engine) == [""]
    assert 'if(_action.bishaAIR && _actionCtrler.bishaAIR())' in engine
    return "#566 ordinary air super: no label or role alias; stock grant checks the label. Ground supers are present."

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("swf", type=Path)
    print(audit(parser.parse_args().swf))
