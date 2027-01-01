// Signed #737 neutral opponent draws (source oracle; this file does not simulate real input).
import test from 'node:test';
import assert from 'node:assert/strict';
import {traceStockLevel6Neutral} from '../core/stock-level6-neutral.mjs';

const cpu={id:'naruto',pose:'idle',state:0,alive:true,inAir:false,x:600,y:570,facing:-1,energy:100,qi:100};
const target={id:'ichigo',pose:'idle',state:0,alive:true,inAir:false,x:565,y:570,facing:1};
const keys=['attack','skill1','skill2','zhao1','zhao2','zhao3','bisha','bishaUp','bishaSuper'];
const inRange=Object.fromEntries(keys.map(k=>[k,true]));
const breaksDefense={skill1:true,skill2:false,zhao1:false,zhao2:false,zhao3:false,bisha:true,bishaUp:false,bishaSuper:true};
const fixture={level:6,otherTargets:0,defenseWasHeld:false,targetCanBeHit:true,exactAuthoredGeometry:true,ordinaryNarutoHighQi:true,inRange,breaksDefense};
function run({actor={},enemy={},flags={},rolls={}}={}){
  let cursor=0;
  return traceStockLevel6Neutral({cpu:{...cpu,...actor},target:{...target,...enemy},fixture:{...fixture,...flags},moveFrame:0,rng:()=>rolls[cursor++]??.95});
}
const specials=d=>d?.draws.filter(v=>v.id.startsWith('bisha')).map(v=>[v.id,v.threshold]);
test('#737 static/moving grants at Qi 99.99/100/299.99/300: extras sampled strictly between skills and catches',()=>{
  const pair=[['bisha',2],['bishaUp',0]];
  for(const [qi,pose,expected] of [[99.99,'idle',[]],[100,'idle',pair],[299.99,'idle',pair],[300,'idle',[...pair,['bishaSuper',2]]],[100,'walk',pair],[300,'walk',pair]]){
    const d=run({actor:{qi,pose}});
    assert.deepEqual(specials(d),expected);
    const ids=d.draws.map(v=>v.id), start=ids.indexOf('zhao3')+1;
    assert.deepEqual(ids.slice(start,ids.indexOf('catch1')),expected.map(([key])=>key));
    assert.equal(d.commands.attack,true);
  }
});
test('#737 missed/out-of-range specials do not veto J; an actual selected special is never turned into J',()=>{
  // Idle grants: dash, attack, five skills, bs, sbs, [cbs], catches.
  assert.equal(run({rolls:{7:.2,8:0}})?.commands?.attack,true,'strict <2/10; sbs has 0/10 against ordinary neutral');
  assert.equal(run({rolls:{7:0},flags:{inRange:{...inRange,bisha:false}}})?.commands?.attack,true);
  const selected=run({rolls:{7:.19999}});
  assert.equal(selected?.boundary,'bisha');assert.equal(selected.commands,null);
  const strongest=run({actor:{qi:300},rolls:{7:0,8:0,9:0,10:0}});
  assert.equal(strongest.boundary,'bishaSuper','J removes the sampled catch, then SUPER precedes normal bisha');
  assert.equal(strongest.commands,null);
  const liveCatch=run({actor:{qi:300},rolls:{7:0,9:0,10:0},flags:{inRange:{...inRange,attack:false}}});
  assert.equal(liveCatch.boundary,'catch1','surviving catch precedes SUPER');
  assert.equal(liveCatch.commands,null);
});
test('high-Qi exception rejects unverified actor/target, pose, cohort, resource limits and forged break profile',()=>{
  for(const sample of [{actor:{id:'ichigo'}},{enemy:{id:'rukia'}},{actor:{qi:300.01}},{flags:{ordinaryNarutoHighQi:false}},
    {enemy:{pose:'guard',state:20},flags:{ordinaryGuardTarget:true}},{enemy:{inAir:true,pose:'jump',state:14},flags:{ordinaryJumpTarget:true}},
    {enemy:{facing:-1},flags:{ordinarySameFacingTarget:true}},{flags:{otherTargets:1}},{flags:{level:5}},
    {flags:{breaksDefense:{...breaksDefense,bishaUp:true}}},{flags:{inRange:{...inRange,bishaUp:null}}}]){
    assert.equal(run(sample),null,JSON.stringify(sample));
  }
});

test("a source winning signed ground Bisha consumes only its own decision, not catch/stronger super/guard",()=>{
 const flags={ordinaryGroundBisha:true};
 const yes=run({flags,rolls:{7:.19999}});
 assert.equal(yes.commands.bisha,true);assert.equal(yes.boundary,null);
 assert.equal(run({flags,rolls:{7:.2}}).commands.bisha,undefined);
 assert.equal(run({flags,actor:{qi:99.99},rolls:{7:0}}).commands.bisha,undefined);
 assert.equal(run({flags,actor:{qi:300},rolls:{7:0,9:0}}).boundary,"bishaSuper");
 assert.equal(run({flags:{...flags,inRange:{...inRange,attack:false}},rolls:{7:0,9:0}}).boundary,"catch1");
 const guard=run({actor:{x:700},flags:{...flags,ordinaryGuardTarget:true,ordinaryNarutoHighQiGuard:true},enemy:{state:20,pose:"guard"},rolls:{7:0}});
 assert.equal(guard.commands,null);assert.equal(guard.boundary,"bisha");
});
