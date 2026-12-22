import test from "node:test";
import assert from "node:assert/strict";
import {createUnverifiedStockTrainingSimulation,isStockTrainingKonReceipt,stepStockTrainingWorld}
  from "../core/stock-training-world.mjs";

function fixture(allowKon=true){
  let {state}=createUnverifiedStockTrainingSimulation({allowKon});
  return {get state(){return state;},step(input,options){
    const next=stepStockTrainingWorld(state,input,options);
    state=next.state;
    return {b:state.battle,recovery:next.receipt.restore,k:next.receipt.kon,worldRan:next.receipt.worldRan};
  }};
}
const has=(t,type)=>t.k.events.some(e=>e.type===type);
const almost=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} should match ${b}`);

for(const lead of [0,1])test(`physical gap99 Kon: real F63 hit, source FZ expiry and independent buff, parity ${lead}`,()=>{
  const f=fixture();
  for(let i=0;i<41;i++)f.step([{}, {left:true}]);
  for(let i=0;i<=lead;i++)f.step();
  assert.equal(f.state.battle.p2.x-f.state.battle.p1.x,99);
  const opened=f.step([{assist:true},{}]);
  assert(has(opened,"kon-summon"));
  assert.equal(opened.k.frame,lead?3:2);
  assert.equal(opened.k.x,f.state.battle.p1.x-30);
  assert.equal(opened.k.visualEffects[0].kind,"portal");
  assert.equal(opened.k.visualEffects[0].age,0);
  assert(!isStockTrainingKonReceipt(opened.k),"test simulation cannot mint render/audio authority");
  assert.equal(opened.b.p1.fzqi,lead?.2:0);
  assert.equal(opened.b.p2.fzqi,100);
  assert.equal(f.state.restore.p1.fzqi,120);
  let film,release,hit,grant,charge,remove,healed;
  const contacts=[],events=[];
  for(let i=0;i<275;i++){
    const t=f.step();
    events.push(...t.k.events.map(e=>e.type));
    if(has(t,"kon-cinematic-start")){
      film=t;
      assert(t.worldRan);
      assert(t.k.black);
      assert.equal(t.k.frame,15);
      assert.equal(t.k.visualEffects.find(e=>e.kind==="flash").age,0);
    }
    if(film&&!release&&t.b.outerTick>film.b.outerTick&&t.k.frame<30){
      assert.equal(t.b.tick,film.b.tick);
      assert.equal(t.b.p1.fzqi,film.b.p1.fzqi);
      assert(!t.worldRan);
    }
    if(has(t,"kon-scene-restore")){
      release=t;
      assert.equal(t.k.frame,30);
      assert(t.worldRan&&!t.k.black);
      assert.equal(t.b.tick,film.b.tick+1);
    }
    if(t.k.contact){
      hit=t;
      contacts.push(t.k.contact);
      assert.equal(t.b.p2.actionState,21);
      assert.equal(t.b.freeze,3);
      assert(t.worldRan);
      assert.strictEqual(t.k.contact,t.b.contacts[0]);
      assert.equal(f.state.restore.p2.hp,60);
    }
    if(has(t,"kon-owner-power")){
      grant=t;
      assert.deepEqual([t.k.buff.remaining,t.k.buff.attackRate],[300,1.3]);
      assert.deepEqual(t.k.powerEffects.map(e=>[e.kind,e.age,e.x,e.direct]),
        [["grant",0,t.b.p1.x,1],["sustain",0,t.b.p1.x,t.b.p1.facing]]);
    }
    if(t.recovery.patches.some(p=>p.seat==="p1"&&p.key==="fzqi"))charge=t;
    if(has(t,"kon-remove"))remove=t;
    if(t.recovery.patches.some(p=>p.seat==="p2"&&p.key==="hp"))healed=t;
  }
  assert(film&&release&&hit&&grant&&charge&&remove&&healed);
  assert.equal(contacts.length,1);
  assert.deepEqual([hit.k.contact.attacker,hit.k.contact.sourceFrame,hit.k.contact.hpAfter],["kon",63,990]);
  assert.equal(charge.b.tick-opened.b.tick,120);
  almost(charge.recovery.patches[0].before,lead?12.2:12);
  assert.equal(charge.b.p1.fzqi,100);
  assert(charge.k.visible&&charge.k.frame<101,"training FZ can be full with Kon still present");
  assert.equal(remove.k.frame,101);
  assert(!remove.k.visible);
  assert.equal(healed.b.p2.hp,1000);
  assert.equal(events.filter(e=>e==="kon-summon").length,0,"no queued or autonomous call after input release");
  assert.deepEqual([f.state.battle.p1.qi,f.state.battle.p2.qi,f.state.battle.p2.fzqi],[300,300,100]);
});

test("Kon is P1 only; held mode-0 input recalls the same visible member only after full FZ",()=>{
  const off=fixture(false);
  off.step();assert.equal(off.step([{assist:true},{}]).k,null);
  assert.equal(off.state.battle.p1.fzqi,100);
  const f=fixture();
  f.step();
  const other=f.step([{}, {assist:true}]);
  assert(!other.k.spawned);assert.equal(other.b.p2.fzqi,100);
  const a=f.step([{assist:true},{}]);
  assert(a.k.spawned);
  const paused=f.step([{assist:true},{}],{paused:true,effectAnimation:true});
  assert.equal(paused.k.frame,a.k.frame);
  assert.equal(paused.k.visualEffects[0].age,a.k.visualEffects[0].age);
  assert.equal(paused.b.p1.fzqi,a.b.p1.fzqi);
  let refill;
  for(let i=0;i<210&&!refill;i++){
    const row=f.step([{assist:true},{}]);
    assert(!row.k.spawned,"Insufficient FZ must not restart or spend");
    if(row.recovery.patches.some(p=>p.seat==="p1"&&p.key==="fzqi"))refill=row;
  }
  assert(refill?.k.visible&&refill.k.frame<101);
  assert.equal(refill.b.tick-a.b.tick,120);
  const recall=f.step([{assist:true},{}]);
  assert.deepEqual(recall.k.events.filter(e=>e.type==="kon-summon").map(e=>[e.fzqiBefore,e.fzqiAfter]),[[100,0]]);
  assert(recall.k.frame===2||recall.k.frame===3);
  assert.equal(recall.k.x,recall.b.p1.x-30*recall.b.p1.facing);
  assert(!f.step([{},{}]).k.spawned);
});

test("F69 buff is attached only to P1 J's source contact and expires after 300 live owner renders",()=>{
  const f=fixture();
  for(let i=0;i<41;i++)f.step([{}, {left:true}]);
  f.step();f.step([{assist:true},{}]);
  let grant,heal;
  for(let i=0;i<240&&!heal;i++){
    const t=f.step();
    if(has(t,"kon-owner-power"))grant=t;
    if(t.recovery.patches.some(p=>p.seat==="p2"&&p.key==="hp"))heal=t;
  }
  assert(grant&&heal);
  const gap=()=>f.state.battle.p2.x-f.state.battle.p1.x;
  for(let i=0;i<33&&gap()>47;i++)f.step([{right:true},{}]);
  f.step();
  assert(gap()<47);
  f.step([{attack:true},{}]);
  let hit;
  for(let i=0;i<16&&!hit;i++)hit=f.step().b.contacts[0];
  assert(hit);
  assert.deepEqual([hit.attacker,hit.sourceFrame,hit.hitVO.power,hit.ownerAttackRate,hit.hpAfter],["p1",131,40,1.3,948]);
  let prev,done;
  for(let i=0;i<310&&!done;i++){
    prev=f.state.kon.buff;
    const t=f.step();
    if(t.k.buff.finished)done=t;
  }
  assert(done);
  assert.equal(prev.remaining,1);
  assert.equal(done.b.tick-grant.b.tick,300);
  assert.equal(done.k.buff.attackRate,1);
  assert.equal(done.k.powerEffects.length,0);
});
