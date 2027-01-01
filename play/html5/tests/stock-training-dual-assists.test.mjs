import assert from "node:assert/strict";
import test from "node:test";
import {createUnverifiedStockTrainingSimulation,stepStockTrainingWorld} from "../core/stock-training-world.mjs";

const on={assist:true};
function setup(){
  let {state}=createUnverifiedStockTrainingSimulation({allowIndependentAssists:true,allowNarutoGuard:true});
  return (inputs=[],options={})=>{
    const next=stepStockTrainingWorld(state,inputs,options);
    state=next.state;
    return {...next.receipt,animation:state.battle.animation,p1:state.battle.p1,p2:state.battle.p2};
  };
}
test("simultaneous Kon and Garra have separate attackers, owners, resources and removal",()=>{
  const step=setup();
  for(let n=0;n<41;n++)step([{}, {left:true}]);
  step();
  const start=step([on,on]);
  assert(start.kon?.spawned&&start.garra?.spawned);
  const rows=Array.from({length:360},()=>step());
  assert.deepEqual(rows.flatMap(r=>r.contacts.map(c=>[c.attacker,c.target,c.sourceFrame,c.hpAfter])),
    [["garra","p1",7,950],["kon","p2",63,990]]);
  assert(rows.some(r=>r.garra.frame===84&&!r.garra.visible&&r.kon.visible));
  assert(rows.some(r=>r.kon.frame===101&&!r.kon.visible));
  assert.equal(rows.at(-1).p1.fzqi,100);
  assert.equal(rows.at(-1).p2.fzqi,100);
});
test("overlapping cinematics release the world only after the last assist",()=>{
  const step=setup();step();step();
  let r=step([{},on]);
  for(let n=0;n<4&&r.garra?.frame!==3;n++)r=step();
  assert.equal(r.garra?.frame,3);
  assert(step([on,{}]).kon.spawned);
  const rows=Array.from({length:96},()=>step());
  assert(rows.some(r=>r.kon.cinematic&&r.garra.cinematic));
  const tail=rows.filter(r=>!r.kon.cinematic&&r.garra.cinematic);
  assert(tail.length>0&&tail.every(r=>!r.worldRan&&r.kon.frame===30));
  assert(rows.some(r=>r.garra.frame>=38&&r.worldRan));
});
test("a guarding owner can summon and holding assist retries only when the gauge recovers",()=>{
  const step=setup();
  let r;
  for(let n=0;n<10;n++)r=step([{}, {down:true}]);
  assert.equal(r.p2.actionState,20);
  r=step([{}, {down:true,assist:true}]);
  assert(r.garra.spawned);
  let ready=false;
  for(let n=0;n<340;n++){
    r=step([{},on]);
    if(r.garra.spawned){assert(ready);assert.equal(r.p2.fzqi,r.animation ? .2 : 0);return;}
    if(r.p2.fzqi===100)ready=true;
  }
  assert.fail("held assist never retried after recovery");
});
test("close range accepts the first genuine Kon hit before F63 exactly once",()=>{
  const step=setup();
  for(let n=0;n<52;n++)step([{}, {left:true}]);
  step();step([on,{}]);
  const hits=Array.from({length:265},()=>step()).flatMap(r=>r.contacts);
  assert.equal(hits.length,1);
  assert(hits[0].attacker==="kon"&&hits[0].sourceFrame>=37&&hits[0].sourceFrame<63);
});
