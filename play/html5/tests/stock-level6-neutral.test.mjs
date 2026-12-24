import test from "node:test";
import assert from "node:assert/strict";
import {traceStockLevel6Neutral} from "../core/stock-level6-neutral.mjs";

const cpu={pose:"idle",state:0,alive:true,inAir:false,x:600,y:570,facing:-1,energy:100,qi:0};
const target={pose:"idle",state:0,alive:true,inAir:false,x:420,y:570,facing:1};
const keys=["attack","skill1","skill2","zhao1","zhao2","zhao3"];
const fixture={level:6,otherTargets:0,defenseWasHeld:false,targetCanBeHit:true,exactAuthoredGeometry:true,
  inRange:Object.fromEntries(keys.map(k=>[k,false])),breaksDefense:Object.fromEntries(keys.map(k=>[k,false]))};
const tape=n=>Array(n).fill(.8);
const trace=(m,length,overrides={})=>traceStockLevel6Neutral({cpu,target,moveFrame:m,fixture,tape:tape(length),...overrides});

test("original Level 6 neutral takes 14 or 15 ordered random draws before a pursuit decision",()=>{
  const d=trace(0,14);
  assert.deepEqual(d.draws.map(x=>x.id),
    ["dash","attack","skill1","skill2","zhao1","zhao2","zhao3","catch1","catch2","assist","jump","jumpDown","downJump","defense"]);
  assert.deepEqual(d.commands,{left:true,right:false,attack:false});
  assert.equal(d.nextMoveFrame,1);
  const saturated=trace(60,15);
  assert.deepEqual(saturated.draws[10],{id:"move",threshold:10,value:.8,passed:true});
  assert.equal(saturated.nextMoveFrame,0);
  assert.equal(trace(60,14),null);
});

test("walk drops two grants, and Level 6 considers 40 exactly close enough",()=>{
  const near={...cpu,pose:"walk",x:460};
  const d=trace(14,12,{cpu:near});
  assert(!d.draws.some(x=>x.id==="skill1"||x.id==="zhao2"));
  assert.deepEqual(d.commands,{left:false,right:false,attack:false});
  assert.equal(d.nextMoveFrame,60);
  assert.deepEqual(trace(14,12,{cpu:{...near,x:460.00001}}).commands,{left:true,right:false,attack:false});
});

test("a real standing attack range is usable, but a competing dash or catch fails closed",()=>{
  const d=trace(0,14,{fixture:{...fixture,inRange:{...fixture.inRange,attack:true}}});
  assert.equal(d.commands.attack,true);
  const dash=trace(0,14,{cpu:{...cpu,x:630}});
  assert.equal(dash.boundary,"dash");
  assert.equal(dash.commands,null);
  const roll=tape(14);roll[7]=0;roll[8]=.099;
  const catcher=trace(0,14,{cpu:{...cpu,x:465},tape:roll});
  assert.equal(catcher.boundary,"catch1");
  assert.equal(catcher.commands,null);
  const attack=trace(0,14,{cpu:{...cpu,x:465},tape:roll,fixture:{...fixture,inRange:{...fixture.inRange,attack:true}}});
  assert.equal(attack.boundary,null);
  assert.equal(attack.commands.attack,true);
  assert.equal(trace(0,14,{target:{...target,state:20}}),null);
});

test("Level6 Garra request: state20 .5/10 exact boundary, no neutral or other target promotion",()=>{
  const guarded={...target,state:20,pose:"guard"};
  const f={...fixture,ordinaryGuardTarget:true,ordinaryAssist:true};
  const r=tape(14);r[9]=.04999;
  const accepted=trace(0,14,{target:guarded,fixture:f,tape:r});
  assert.deepEqual(accepted.draws[9],{id:"assist",threshold:.5,value:r[9],passed:true});
  assert.equal(accepted.commands.assist,true);
  r[9]=.05;
  const rejected=trace(0,14,{target:guarded,fixture:f,tape:r});
  assert.equal(rejected.draws[9].passed,false);assert(!rejected.commands.assist);
  r[9]=0;
  assert(!trace(0,14,{fixture:f,tape:r}).commands.assist);
  assert.equal(trace(0,14,{target:guarded,fixture:{...f,otherTargets:1},tape:r}),null);
  r[7]=0;
  const competing=trace(0,14,{target:guarded,fixture:f,tape:r});
  assert.equal(competing.boundary,"assist-followup:catch1");assert.deepEqual(competing.commands,{left:false,right:false,attack:false,assist:true});
});

test("original Level6 ordinary grounded dash: gap>200, energy>=40, 9/10; competing action stays boundary",()=>{
  const f={...fixture,ordinaryGroundDash:true};
  const far={...cpu,x:620.01};
  const r=tape(14);r[0]=.8999;
  const yes=trace(0,14,{cpu:far,fixture:f,tape:r});
  assert.equal(yes.draws[0].threshold,9);assert.equal(yes.commands.dash,true);
  for(const actor of [{...far,x:620},{...far,energy:39.99}]){
    const no=trace(0,14,{cpu:actor,fixture:f,tape:r});assert.equal(no.draws[0].threshold,0);assert(!no.commands.dash);
  }
  r[0]=.9;assert(!trace(0,14,{cpu:far,fixture:f,tape:r}).commands.dash);
  r[0]=.01;
  const competing=trace(0,14,{cpu:far,fixture:{...f,inRange:{...f.inRange,attack:true}},tape:r});
  assert.equal(competing.boundary,"dash");assert.equal(competing.commands,null);
});
