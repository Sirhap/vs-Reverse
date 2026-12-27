#!/usr/bin/env python3
"""Audit #696's legacy label against its signed SWF and stock input/controller.
Usage: python tools/audit-stock-renji-upper-old.py <path/to/renji.swf>
Only normal first-form keyboard inputs are assessed, not external/debug seeks.
"""
import argparse
import hashlib
from pathlib import Path
import re
import runpy

def audit(source):
    tools=Path(__file__).resolve().parent
    r=runpy.run_path(str(tools/"export-stock-renji.py")); w=r["W"]
    raw=source.read_bytes()
    assert hashlib.sha256(raw).hexdigest()==r["SHA"]
    root=w["load_timeline"](raw)
    assert w["frame_states"](root,2)[1][1]=={1:(696,r["OUTER"],"mc")}
    labels={}; frame=1
    for kind,data in w["tags"](w["definition"](root,39,696),4):
        if kind==43: labels[data.rstrip(b"\0").decode()]=frame
        if kind==1: frame+=1
    assert [labels[k] for k in ("必杀","上必杀","上必杀old","超必杀")]==[475,603,707,798]
    # Complete original action label inventory before reaction/intro stances.
    # Missing 万解/空中必杀 must not be synthesized from common controller keys.
    assert [(k,v) for k,v in labels.items() if v<1017]==list(zip(
        "站立 走 瞬步 起跳 跳 跳中 落 落地 跳砍 跳招 砍1 砍2 砍3 砍技1 砍技2 招1 招2 招3 摔1 摔2 必杀 上必杀 上必杀old 超必杀".split(),
        (1,10,31,50,55,60,65,70,85,101,131,150,173,203,248,294,331,380,423,450,475,603,707,798)))
    assert not {"万解","万解W","万解S","空中必杀"}&labels.keys()

    root=tools.parents[2]/"decompiled"
    script=(root/"fighters/renji/scripts/renji_fla/一护全动作_1.as").read_text()
    ctr=root/"main/scripts/net/play5d/game/bvn/fighter/ctrler"
    engine=(ctr/"FighterMcCtrler.as").read_text()
    keys=(ctr/"FighterKeyCtrl.as").read_text()
    guard=engine.split('private function setDefenseAction(',1)[1].split('private function doDefense()',1)[0]
    assert re.findall(r'\b(set\w+)\(\);',guard)==['setSkill1','setZhao2','setBishaSUPER','setJumpDown']
    recover=engine.split('private function renderDefenseAnimate()',1)[1].split('private function setDefenseAction',1)[0]
    assert '_action.isDefensing = false;' in recover and 'clearAction' not in recover and '"call":idle' in recover and '"delay":1' in recover
    floor=engine.split('private function renderFloorAction()',1)[1].split('private function renderWanKaiCtrl()',1)[0]
    order=[floor.index('_action.'+n+' &&') for n in ('bishaSUPER','skill1','zhao2','jumpDown')]
    assert order==sorted(order)
    for n,button in (('skill1','attack'),('zhao2','skill'),('jumpDown','jump'),('bishaSUPER','superSkill')):
        action=keys.split('function '+n+'()',1)[1].split('}',1)[0]
        assert 'GameInputer.'+button+'(inputType,_justDown)' in action
        assert 'GameInputer.down(inputType,0)' in action and 'GameInputer.up' not in action
    # Check which exact timeline functions grant an upper bisha and their
    # arguments. No substring-only test: setBishaSUPER cannot count here.
    funcs=re.findall(r'internal function frame(\d+)\(\)\s*:\s*\*\s*\{([^{}]*)\}',script)
    grants=[(int(frame),args.strip()) for frame,body in funcs
            for args in re.findall(r'\$mc_ctrler\.setBishaUP\((.*?)\);',body)]
    assert grants==[(32,""),(267,""),(355,"")]
    timeline=dict(funcs)
    assert timeline["692"].strip()=="parent.$mc_ctrler.idle();"
    assert timeline["785"].strip()=="parent.$mc_ctrler.idle();"
    assert not re.search(r'\b(?:gotoAndPlay|gotoAndStop|goFrame)\s*\(',script)
    assert 'function bishaUP() : Boolean' in keys and 'return GameInputer.superSkill(inputType,_justDown) && GameInputer.up(inputType,0);' in keys
    assert 'function setBishaUP(param1:String = "上必杀", param2:int = 100)' in engine
    assert re.findall(r'(?<!function )\bsetBishaUP\(([^)]*)\)',engine)==["",""]
    assert re.findall(r'_action\.bishaUP\s*=\s*([^;]+);',engine)==["param1"]
    assert engine.count('doBisha(_action.bishaUP,_action.bishaUPQi);')==2
    bankai=engine.split("public function setWankai()",1)[1].split("public function",1)[0]
    assert re.findall(r'if\(_mc\.checkFrame\("([^"]+)"\)\)',bankai)==["万解","万解W","万解S"]
    invoke=engine.split("private function doWaiKaiAction(",1)[1].split("private function",1)[0]
    assert invoke.index("if(!_mc.checkFrame(param1))")<invoke.index("if(!_fighter.useQi(300))")
    air=engine.split("public function setBishaAIR(",1)[1].split("public function",1)[0]
    assert 'param1:String = "空中必杀"' in air and air.index("if(!_mc.checkFrame(param1))")<air.index("_action.bishaAIR = param1")
    assert "setBishaAIR(" not in script

    assert 'private function doBisha(' in engine and 'doAction(param1);' in engine.split('private function doBisha(',1)[1].split('private function',1)[0]
    assert 'function idle(param1:String = "站立")' in engine and '_mc.goFrame(param1,_loc2_);' in engine
    assert all('上必杀old' not in p.read_text() for d in (root/'fighters/renji/scripts',root/'main/scripts') for p in d.rglob('*.as'))
    return f"#696: W+I -> 上必杀 F603; F692 idle; 上必杀old F707 is an authored, unbound label; native grants {grants}"
if __name__=="__main__":
    cli=argparse.ArgumentParser(description=__doc__);cli.add_argument("swf",type=Path)
    print(audit(cli.parse_args().swf))
