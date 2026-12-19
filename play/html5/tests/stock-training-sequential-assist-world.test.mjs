import test from "node:test";
import assert from "node:assert/strict";
import {
  createStockTrainingWorld,createUnverifiedStockTrainingSimulation,stepStockTrainingWorld,
  isStockTrainingKonReceipt,isStockTrainingGarraReceipt,
} from "../core/stock-training-world.mjs";

const policy="sequential-drained-experiment";
function setup(){
  let samples=0;
  const start=createUnverifiedStockTrainingSimulation({allowSequentialAssists:true,effectRandom:()=>{samples++;return .375;}});
  let current=start.state;
  function step(inputs,options){
    const next=stepStockTrainingWorld(current,inputs,options);
    current=next.state;
    return next.receipt;
  }
  return {start,step,get state(){return current;},get samples(){return samples;}};
}
const press=(seat)=>seat===1?[{assist:true},{}]:[{}, {assist:true}];
function drive(f,condition,{inputs,limit=750}={}){
  for(let n=0;n<limit;n++){
    const receipt=f.step(inputs);
    if(condition(receipt,f.state))return receipt;
  }
  assert.fail("sequential native condition did not resolve");
}
function approach(f){
  for(let n=0;n<41;n++)f.step([{}, {left:true}]);
  f.step();
  assert.equal(f.state.battle.p2.x-f.state.battle.p1.x,99);
}
function drained(f,seat){
  if(seat===1)return !f.state.kon.actor.active&&f.state.kon.buff?.finished===true&&
    f.state.kon.visualEffects.length===0&&f.state.kon.powerEffects.length===0;
  return !f.state.garra.actor.active&&!f.state.garra.child.active&&f.state.garra.visualEffects.length===0&&
    f.state.garra.shines.length===0&&f.state.garra.shake===null;
}

test("experiment is exclusive and does not mint verified audio/painter evidence from simulated assets",()=>{
  assert.equal(createStockTrainingWorld({allowSequentialAssists:true,allowKon:true}),null);
  assert.throws(()=>createUnverifiedStockTrainingSimulation({allowSequentialAssists:true,allowGarra:true}),TypeError);
  const {start}=setup();
  assert.equal(start.state.assistPolicy,policy);
  assert.deepEqual(start.receipt.assistAdmission,{policy,availability:[1,2],reservationSeat:null,deniedSeats:[]});
  assert(!isStockTrainingKonReceipt(start.receipt.kon));
  assert(!isStockTrainingGarraReceipt(start.receipt.garra));
});

test("actual P1 success wins simultaneous requests; an ineligible moving P1 does not steal P2",()=>{
  const tie=setup();
  tie.step();
  const both=tie.step([{assist:true},{assist:true}]);
  assert(both.kon.spawned&&!both.garra.spawned);
  assert.equal(both.assistAdmission.reservationSeat,1);
  assert.deepEqual(both.assistAdmission.deniedSeats,[2]);
  assert.equal(tie.state.battle.p2.fzqi,100);

  const source=setup();
  source.step();
  const onlyP2=source.step([{assist:true,left:true},{assist:true}]);
  assert(!onlyP2.kon.spawned&&onlyP2.garra.spawned);
  assert.equal(onlyP2.assistAdmission.reservationSeat,2);
  assert.deepEqual(onlyP2.assistAdmission.deniedSeats,[]);
  assert.equal(source.state.battle.p1.fzqi,100);
});

test("same battle Kon→Garra: terminal buff wall stays reserved and denied hold never replays",()=>{
  const f=setup();
  approach(f);
  const called=f.step(press(1));
  assert(called.kon.spawned);
  const first=drive(f,r=>!!r.kon.contact);
  assert.deepEqual(first.contacts.map(c=>[c.attacker,c.hpAfter]),[["kon",990]]);
  const pending=drive(f,(_,s)=>s.kon.buff?.remaining===1);
  assert.equal(pending.assistAdmission.reservationSeat,1);
  assert.equal(f.state.battle.p2.hp,1000);
  const terminal=f.step(press(2));
  assert(terminal.kon.buff.finished);
  assert.equal(terminal.assistAdmission.reservationSeat,1);
  assert.deepEqual(terminal.assistAdmission.deniedSeats,[2]);
  assert(!terminal.garra.spawned);
  for(let i=0;i<5;i++){
    const held=f.step(press(2));
    assert(!held.garra.spawned);
    assert.equal(held.assistAdmission.reservationSeat,null);
    assert.equal(f.state.battle.p2.fzqi,100);
  }
  const before=f.state.battle.tick;
  f.step();
  const accepted=f.step(press(2));
  assert(accepted.garra.spawned&&!accepted.kon.spawned);
  assert.equal(f.state.battle.tick,before+2);
  assert.equal(accepted.assistAdmission.reservationSeat,2);
  assert.equal(f.state.battle.p1.fzqi,100);
  const next=drive(f,r=>!!r.garra.contact);
  assert.deepEqual(next.contacts.map(c=>[c.attacker,c.hpAfter]),[["garra",950]]);
  assert.equal(f.samples,1);
  assert(next.restore.worldRan);
  assert.equal(f.state.battle.freeze,24);
});

test("same battle reverse order drains child/tails; a denied fresh press stays consumed",()=>{
  const f=setup();
  f.step();
  assert(f.step(press(2)).garra.spawned);
  const hit=drive(f,r=>!!r.garra.contact);
  assert.deepEqual(hit.contacts.map(c=>[c.attacker,c.hpAfter]),[["garra",950]]);
  const blocked=f.step(press(1));
  assert(!blocked.kon.spawned);
  assert.deepEqual(blocked.assistAdmission.deniedSeats,[1]);
  assert.equal(f.state.battle.p1.fzqi,100);
  drive(f,(_,s)=>drained(f,2)&&s.battle.p1.hp===1000,{inputs:press(1)});
  const held=f.step(press(1));
  assert(!held.kon.spawned);
  assert.equal(held.assistAdmission.reservationSeat,null);
  approach(f);
  const before=f.state.battle.clock.snapshot();
  assert(f.step(press(1)).kon.spawned);
  const result=drive(f,r=>!!r.kon.contact);
  assert.deepEqual(result.contacts.map(c=>[c.attacker,c.hpAfter]),[["kon",990]]);
  assert.equal(f.samples,1,"Kon did not consume a second Garra-angle draw");
  assert.equal(before.displayTime,null);
  assert.equal(f.state.battle.clock.snapshot().displayTime,null);
  assert.equal(f.state.battle.tick,f.state.restore.world);
});
