import assert from "node:assert/strict";
import test from "node:test";
import {createUnverifiedStockTrainingSimulation,createStockTrainingWorld,stepStockTrainingWorld} from "../core/stock-training-world.mjs";

test("normal Naruto signed-route air dash composes with guard and Kon without enabling ground dash",()=>{
 let {state}=createUnverifiedStockTrainingSimulation({allowKon:true,allowNarutoGuard:true,groundDashSeat:2,airDashOnly:true});
 const step=(p2={},p1={})=>{const n=stepStockTrainingWorld(state,[p1,p2]);state=n.state;return n;};
 assert(state.kon);assert(state.capabilities.p2.includes("guard"));
 step({dash:true});assert.equal(state.battle.p2.frame,1);assert.equal(state.battle.p2.energy,100);
 for(let i=0;i<10;i++)step({down:true});
 assert.deepEqual([state.battle.p2.frame,state.battle.p2.defenseActive],[1018,true]);
 for(let i=0;i<22;i++)step();
 assert.equal(state.battle.p2.frame,1);
 step({jump:true});
 for(let i=0;i<40&&state.battle.p2.y>=545;i++)step();
 const y=state.battle.p2.y;assert(y<545);
 const denied=step({dash:true,down:true});assert(!denied.receipt.dash.events.some(e=>e.type==="dash-enter"));
 const entry=step({dash:true});assert(entry.receipt.dash.events.some(e=>e.type==="dash-enter"&&e.airborne));
 assert.equal(state.battle.p2.energy,70);assert(state.battle.p2.y<=y);
 const altitude=state.battle.p2.y,events=[...entry.receipt.dash.events];
 let speed,launched=events.some(e=>e.type==="dash-launch"),partnerX=state.battle.p1.x,partnerMoved=false;
 for(let i=0;i<130;i++){
  const prev=state.battle.p2.x;
  const n=step({dash:true},i===4||i===5?{left:true}:{});
  events.push(...n.receipt.dash.events);
  if(launched&&speed===undefined)speed=state.battle.p2.x-prev;
  launched||=n.receipt.dash.events.some(e=>e.type==="dash-launch");
  if(state.battle.p2.active==="dash")assert.equal(state.battle.p2.y,altitude);
  partnerMoved||=state.battle.p1.x<partnerX;
  if(state.battle.p2.frame===1&&state.battle.p2.y===570)break;
 }
 assert(partnerMoved,"signed training must not swallow real P1 movement during Naruto air dash");
 assert.equal(speed,-10);
 assert.deepEqual(events.map(e=>e.type),["dash-enter","dash-launch","dash-stop","dash-idle"]);
 assert.equal(state.battle.p2.frame,1);
 assert.equal(state.battle.p2.y,570);
});
test("default air-only scope cannot mint a live owner or replace other dash seats",()=>{
 assert.equal(createStockTrainingWorld({airDashOnly:true,groundDashSeat:2,allowNarutoGuard:true}),null);
 for(const o of [{groundDashSeat:1,allowNarutoGuard:true},{groundDashSeat:2,allowNarutoGuard:false},{groundDashSeat:2,allowNarutoGuard:true,allowGroundDashCross:true}]){
  assert.throws(()=>createUnverifiedStockTrainingSimulation({...o,airDashOnly:true}),TypeError);
 }
});
