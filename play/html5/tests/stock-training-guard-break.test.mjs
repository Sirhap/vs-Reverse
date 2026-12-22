import assert from "node:assert/strict";
import test from "node:test";
import {createUnverifiedStockTrainingSimulation,stepStockTrainingWorld} from "../core/stock-training-world.mjs";

test("repeated grounded J1s spend Naruto's guard, break it on the thirteenth strike and release the surviving defender",()=>{
  let {state}=createUnverifiedStockTrainingSimulation({allowNarutoGuard:true});
  const step=(p1,p2)=>{const n=stepStockTrainingWorld(state,[p1,p2]);state=n.state;return n.receipt;};
  const contacts=[];
  for(let wall=0;wall<450&&contacts.length<13;wall++){
    const a=state.battle.p1,b=state.battle.p2,gap=b.x-a.x;
    const r=step({right:wall<32||gap>42,attack:wall>60&&gap<=42&&a.active==="move"},
      wall<32?{left:true}:{down:true});
    if(r.worldRan)contacts.push(...r.contacts);
  }
  assert.equal(contacts.length,13);
  assert.deepEqual(contacts.slice(0,12).map(c=>c.energyBefore),Array.from({length:12},(_,i)=>100-8*i));
  const c=contacts[12];
  assert.deepEqual([c.kind,c.energyBefore,c.energyAfter,c.hpBefore-c.hpAfter,c.sourceFrame,c.guardFx.soundId,c.breakFx?.soundId],
    ["break",4,0,6,131,14,6]);
  assert.deepEqual([state.battle.p2.frame,state.battle.p2.alive,state.battle.freeze],[1033,true,30]);
  let animations=0;
  for(let wall=0;wall<135&&state.battle.p2.active==="hurt";wall++){
    const r=step({}, {attack:true,jump:true,left:true});
    if(r.worldRan&&state.battle.animation)animations++;
    assert.notEqual(state.battle.p2.active,"attack");
    assert(!state.battle.p2.inAir);
  }
  assert.equal(animations,43);
  assert.deepEqual([state.battle.p2.active,state.battle.p2.frame,state.battle.p2.alive],["move",1,true]);
  step({}, {attack:true});assert.equal(state.battle.p2.active,"attack");
});
