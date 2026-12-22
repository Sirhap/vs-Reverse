import assert from "node:assert/strict";
import test from "node:test";
import {createUnverifiedStockTrainingSimulation,stepStockTrainingWorld} from "../core/stock-training-world.mjs";

function combat(walkWorlds){
  let {state}=createUnverifiedStockTrainingSimulation({groundDashSeat:2,allowGroundDashCross:true});
  const step=(p1={},p2={})=>{
    const next=stepStockTrainingWorld(state,[p1,p2]);
    state=next.state;
    return {p1:state.battle.p1,p2:state.battle.p2,...next.receipt};
  };
  step();
  for(let i=0;i<walkWorlds;i++)step({right:true});
  for(let i=0;i<4;i++)step();
  const birth=state.battle.p2.x;
  let row=step({},{dash:true}),sent=false;
  assert.equal(birth,637.1);
  assert(row.dash.events.some(e=>e.type==="dash-enter"),"A real stationary partner must not be restricted to the previous demo coordinate");
  const trace=[row];
  for(let i=0;i<70;i++){
    const attack=!sent&&row.dash.frame===39;
    row=step({attack});sent||=attack;trace.push(row);
  }
  return trace;
}
test("one real Ichigo J overlaps the last cross wall, lands at Naruto's brake, interrupts dash and never synthesizes F49",()=>{
  const trace=combat(24);
  const before=trace.find(r=>r.dash.frame===43&&r.p1.frame===131);
  assert(before,"J first active wall should coincide with the last protected dash frame");
  assert(before.dash.bodyPair.cross&&!before.dash.bodyPair.pushed&&before.p2.hp===1000&&!before.contacts.length);
  const hit=trace.find(r=>r.contacts.length);
  assert(hit,"Brake must be hittable");
  assert.deepEqual([hit.dash.frame,hit.dash.bodyPair.cross,hit.dash.bodyPair.pushed,hit.p1.frame,hit.p2.frame,hit.p2.hp],
    [44,false,true,132,1033,960]);
  assert(hit.contacts[0].hitRect.width>0&&hit.contacts[0].hitRect.height>0);
  assert.equal(hit.dash.events.filter(e=>e.type==="dash-hurt").length,1);
  assert(!trace.some(r=>r.dash.events.some(e=>e.type==="dash-idle")));
});
test("the same brake and J timing with no overlap never produces a hit",()=>{
  const trace=combat(3);
  assert(trace.some(r=>r.p1.frame===132&&r.dash.frame===44));
  assert(trace.every(r=>!r.contacts.length&&r.p2.hp===1000));
  assert(trace.some(r=>r.dash.events.some(e=>e.type==="dash-idle")));
});
