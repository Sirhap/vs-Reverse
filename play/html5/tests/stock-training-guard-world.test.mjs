import assert from "node:assert/strict";
import test from "node:test";
import {createStockTrainingWorld,createUnverifiedStockTrainingSimulation,stepStockTrainingWorld}
  from "../core/stock-training-world.mjs";
import {localStockDrawable} from "../core/local-duel-actors.mjs";

function fixture(allowNarutoGuard=true){
  let {state}=createUnverifiedStockTrainingSimulation({allowNarutoGuard});
  return {get state(){return state;},step(p1={},p2={},opts){
    const result=stepStockTrainingWorld(state,[p1,p2],opts);
    state=result.state;
    return result.receipt;
  }};
}
function walkTogether(f){
  for(let i=0;i<31;i++)f.step({right:true},{left:true});
  f.step();
  assert(f.state.battle.p2.x-f.state.battle.p1.x<49);
}

test("Mode40 guard opt-in requires signed Naruto guard assets and does not change other slices",()=>{
  assert.equal(createStockTrainingWorld({allowNarutoGuard:true,resources:{mode:40}}),null);
  for(const option of ["allowGarra","allowSequentialAssists"])
    assert.throws(()=>createUnverifiedStockTrainingSimulation({allowNarutoGuard:true,[option]:true}),TypeError);
  const off=fixture(false);
  for(let i=0;i<12;i++)off.step({}, {down:true});
  assert(!off.state.capabilities.p2.includes("guard"));
  assert.equal(off.state.battle.p2.frame,1);
  const on=fixture();
  assert(on.state.capabilities.p2.includes("guard"));
  assert(!on.state.capabilities.p1.includes("guard"));
  for(let i=0;i<12;i++)on.step({down:true},{});
  assert.equal(on.state.battle.p1.frame,1);
  assert.equal(on.state.battle.p2.frame,1);
});

test("physical hold enters warm #737 F1018, source block spends 8 then release permits real -40",()=>{
  const f=fixture();
  walkTogether(f);
  for(let i=0;i<9;i++)f.step({}, {down:true});
  const planted=f.state.battle.p2;
  assert.deepEqual([planted.frame,planted.cachedBodyFrame,planted.actionState,planted.energy,planted.defenseActive],
    [1018,1018,20,100,true]);
  assert.equal(localStockDrawable(planted).timeline,"guard");
  f.step({attack:true},{down:true});
  let hit;
  for(let i=0;i<25&&!hit;i++){
    const r=f.step({}, {down:true});
    if(r.contacts.length)hit=r;
  }
  assert(hit);
  const [block]=hit.contacts;
  assert.deepEqual([block.kind,block.sourceFrame,block.hpBefore,block.hpAfter,block.energyBefore,block.energyAfter,
    block.guardFx.symbolId,block.guardFx.soundId],["block",131,1000,998,100,92,571,14]);
  assert.deepEqual([f.state.battle.p2.energyCooldown,f.state.battle.freeze,f.state.restore.p2.hp],[24,3,120]);
  const firstHeld=f.step(),secondHeld=f.step();
  assert(!firstHeld.worldRan&&!secondHeld.worldRan);
  assert.equal(f.state.battle.p2.energyCooldown,24);
  assert.equal(f.state.restore.p2.hp,120);
  const contacts=[];
  let releaseFrame=false;
  for(let i=0;i<43;i++){
    const r=f.step();
    contacts.push(...r.contacts);
    releaseFrame||=f.state.battle.p2.frame===1021;
  }
  assert(releaseFrame,"physical release ran the original F1021 recovery");
  assert.equal(f.state.battle.p2.frame,1);
  assert.equal(f.state.battle.p2.defenseActive,false);
  assert.equal(f.state.battle.p2.hp,998,"no reset or fabricated between-contact healing");
  assert(f.state.battle.p2.energyCooldown>0&&f.state.battle.p2.energyCooldown<24);
  assert.deepEqual(contacts,[]);
  f.step({attack:true});
  let ordinary;
  for(let i=0;i<26&&!ordinary;i++)ordinary=f.step().contacts[0];
  assert(ordinary);
  assert.deepEqual([ordinary.kind,ordinary.sourceFrame,ordinary.hpBefore,ordinary.hpAfter],["hit",131,998,958]);
  assert.equal(f.state.battle.p2.actionState,21);
  assert.equal(f.state.restore.p2.hp,60);
  assert.deepEqual([f.state.battle.p1.qi,f.state.battle.p2.qi,f.state.battle.p2.fzqi],[300,300,100]);
});

test("guard chip timer and energy cooldown advance on their own admitted cadences",()=>{
  const f=fixture();
  walkTogether(f);
  for(let i=0;i<9;i++)f.step({}, {down:true});
  f.step({attack:true},{down:true});
  let contact;
  for(let i=0;i<20&&!contact;i++)contact=f.step({}, {down:true}).contacts[0];
  assert.equal(contact?.kind,"block");
  const start=f.state.battle.tick;
  let animations=0,heal;
  for(let i=0;i<180&&!heal;i++){
    const r=f.step();
    const b=f.state.battle;
    if(r.worldRan&&b.animation)animations++;
    if(animations<=24){
      assert.equal(b.p2.energyCooldown,24-animations);
      assert.equal(b.p2.energy,92);
    }
    if(animations===25)assert.equal(b.p2.energy,94);
    if(r.restore.patches.length)heal=r;
  }
  assert(heal);
  assert.deepEqual(heal.restore.patches.map(p=>[p.seat,p.key,p.delta]),[["p2","hp",2]]);
  assert.equal(f.state.battle.tick-start,120);
  assert.equal(f.state.battle.p2.energy,100);
});

test("guard + previously authorized Kon lane still admits and resolves ordinary source guard",()=>{
 let {state}=createUnverifiedStockTrainingSimulation({allowKon:true,allowNarutoGuard:true});
 const go=(p1={},p2={})=>{const q=stepStockTrainingWorld(state,[p1,p2]);state=q.state;return q.receipt;};
 for(let i=0;i<31;i++)go({right:true},{left:true});go();
 for(let i=0;i<9;i++)go({},{down:true});
 assert.equal(state.battle.p2.frame,1018);assert.equal(state.battle.p2.energy,100);assert(state.kon);
 go({attack:true},{down:true});let hit=null;for(let i=0;i<24&&!hit;i++)hit=go({},{down:true}).contacts[0];
 assert.deepEqual([hit?.kind,hit?.hpAfter,hit?.energyAfter],["block",998,92]);assert(state.kon);
});
