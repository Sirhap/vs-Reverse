import assert from "node:assert/strict";
import test from "node:test";
import {createUnverifiedStockTrainingSimulation,stepStockTrainingWorld} from "../core/stock-training-world.mjs";

for(const [seat,stepX,brake] of [[1,7.5,46],[2,-10,44]])test(`seat ${seat}: K then airborne L consumes the spare jump, suspends gravity and falls before returning to idle`,()=>{
  let {state}=createUnverifiedStockTrainingSimulation({groundDashSeat:seat});
  const row=(input={})=>{
    const next=stepStockTrainingWorld(state,seat===1?[input,{}]:[{},input]);
    state=next.state;return {a:state.battle[`p${seat}`],d:next.receipt.dash};
  };
  row();row({jump:true});
  let r=row();for(let i=0;i<60&&!(r.a.inAir&&r.a.y<545);i++)r=row();
  assert(r.a.inAir&&r.a.move.jumpState.jumpTimes===1);
  const previous=r.a;
  r=row({dash:true,left:seat===1,right:seat===2}); // air uses existing facing, not ground turn.
  assert(r.d.events.some(e=>e.type==="dash-enter"&&e.airborne));assert.equal(r.a.energy,70);
  assert.equal(r.a.vecY,0);assert(r.a.y<previous.y);
  const altitude=r.a.y,rows=[r];
  for(let i=0;i<160;i++){
    r=row({dash:true});rows.push(r);
    if(r.a.frame===1&&!r.a.inAir&&r.a.move.jumpState===null)break;
  }
  const launch=rows.findIndex(r=>r.d.events.some(e=>e.type==="dash-launch"&&e.airborne));
  assert(launch>=0);assert.equal(rows[launch+1].a.x-rows[launch].a.x,stepX);
  assert(rows.filter(r=>r.a.active==="dash").every(r=>r.a.y===altitude&&r.a.vecY===0));
  assert(rows.some(r=>r.a.frame===brake&&!r.a.isCross));
  const end=rows.find(r=>r.d.events.some(e=>e.type==="dash-idle"));
  assert.deepEqual([end.a.frame,end.a.grounded,end.a.move.jumpState.jumpTimes],[69,false,0]);
  assert(rows.some(r=>r.a.frame===74));
  assert.equal(rows.filter(r=>r.d.events.some(e=>e.type==="dash-enter")).length,1);
  assert.deepEqual([r.a.frame,r.a.y,r.a.move.jumpState],[1,570,null]);
});
