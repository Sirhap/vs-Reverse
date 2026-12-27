#!/usr/bin/env python3
"""Verify the source grants for both Rukia forms and shared controller order."""
import argparse, runpy, re
from pathlib import Path

def audit(path):
    tools=Path(__file__).resolve().parent
    W=runpy.run_path(str(tools/'rukia_ground_skill_art.py'))['W']
    raw=path.read_bytes()
    assert W['sha'](raw)=='2989b595111317dbbb08d9e7c587f9950f6d6a87be6988ca0ea6158fd39fcd0a'
    root=W['load_timeline'](raw)
    outer=W['frame_states'](root,3)
    assert outer[1][1][1][0]==499 and outer[2][1][1][0]==952
    wanted=['砍技1','招2','超必杀','落','防御','防御恢复']
    for symbol,expected in [(499,[251,385,726,63,830,836]),(952,[292,442,798,68,926,932])]:
        labels={};frame=1
        for k,d in W['tags'](W['definition'](root,39,symbol),4):
            if k==43:labels[d.rstrip(b'\0').decode()]=frame
            if k==1:frame+=1
        assert [labels[x] for x in wanted]==expected
        assert not {'万解W','万解S'}&labels.keys()
        assert labels.get('万解')==(1077 if symbol==499 else None)
    ctr=tools.parents[2]/'decompiled/main/scripts/net/play5d/game/bvn/fighter/ctrler'
    script=(ctr/'FighterMcCtrler.as').read_text()
    keys=(ctr/'FighterKeyCtrl.as').read_text()
    guard=script.split('private function setDefenseAction(',1)[1].split('private function doDefense()',1)[0]
    assert re.findall(r'\b(set\w+)\(\);',guard)==['setSkill1','setZhao2','setBishaSUPER','setJumpDown']
    floor=script.split('private function renderFloorAction()',1)[1].split('private function renderWanKaiCtrl()',1)[0]
    order=[floor.index('_action.'+n+' &&') for n in ('bishaSUPER','skill1','zhao2','jumpDown')]
    assert order==sorted(order)
    for name,button in [('skill1','attack'),('zhao2','skill'),('jumpDown','jump'),('bishaSUPER','superSkill')]:
        action=keys.split('function '+name+'()',1)[1].split('}',1)[0]
        assert 'GameInputer.down(inputType,0)' in action and 'GameInputer.up' not in action
        assert 'GameInputer.'+button+'(inputType,_justDown)' in action
    # Failed payment returns only from doBisha; floor processing continues.
    bisha=script.split('private function doBisha(',1)[1].split('private function doWaiKaiAction(',1)[0]
    assert 'if(!_fighter.useQi(param2))' in bisha and 'return;' in bisha
    # A nonexistent W/S transformation is not a guard-granted action.
    wankai=script.split('private function checkDoWankai(',1)[1].split('public function renderAnimate()',1)[0]
    assert 'if(param1)' in wankai and '_doingAction == "砍1"' in wankai and 'return false;' in wankai
    print('F2 #499 / F3 #952: guard super > skill1 > zhao2 > jumpDown; true vertical predicates and no W/S transformation.')

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('source',type=Path)
    audit(p.parse_args().source)
