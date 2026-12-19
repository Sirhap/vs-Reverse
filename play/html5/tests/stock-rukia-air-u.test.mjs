import assert from "node:assert/strict";
import test from "node:test";
import {createStockRukiaJump,stepStockRukiaJump} from "../core/stock-rukia-jump.mjs";
import {stepStockJumpPhysics} from "../core/stock-jump.mjs";
import {enterStockRukiaAirU,stepStockRukiaAirU,isStockRukiaAirUState,isStockRukiaAirUReceipt} from "../core/stock-rukia-air-u.mjs";

function jumpUntil(predicate,facing=1){
  let k=createStockRukiaJump({facing});
  for(let i=0;i<180;i++){
    k=stepStockRukiaJump(k,{jump:i===0},{animation:i%2===0}).state;
    if(predicate(k))return k;
  }
  throw new Error("Missing actual K state");
}

for(const facing of [-1,1])test(`actual K → neutral Air U cues, cyan shine, F133 fall and true F68, facing ${facing}`,()=>{
  const k=jumpUntil(s=>s.inAir&&s.phase==="midair",facing),physics=stepStockJumpPhysics(k);
  let {state,receipt}=enterStockRukiaAirU(k,{skill:true},{qi:20});
  assert.deepEqual([state.frame,state.x,state.y,state.vecX,state.vecY,state.gravity,state.actionState],
    [111,physics.x,physics.y,0,0,physics.gravity,11]);
  assert.deepEqual([state.airHitTimes,state.jumpTimes],[0,0]);
  assert(isStockRukiaAirUState(state));assert(isStockRukiaAirUReceipt(receipt));
  assert(!isStockRukiaAirUReceipt({...receipt}));
  assert.deepEqual(stepStockRukiaAirU(state,{worldRan:false}),{state,receipt:null});
  const rows=[receipt];
  for(let i=0;i<180&&state.phase!=="idle";i++){
    ({state,receipt}=stepStockRukiaAirU(state,{animation:i%2===0}));
    rows.push(receipt);
  }
  const fx=rows.flatMap(row=>row.events);
  assert.deepEqual(fx.filter(e=>e.type==="qi").map(e=>[e.frame,e.before,e.after]),[[112,20,25]]);
  assert.deepEqual(fx.filter(e=>e.type==="swing").map(e=>[e.frame,e.soundId]),[[114,77],[116,82]]);
  assert.deepEqual(fx.filter(e=>e.type==="air-u-shine").map(e=>[e.frame,e.color,e.alpha]),[[116,0x28e0f8,.2]]);
  const kick=rows.findIndex(r=>r.sourceFrame===116);
  assert.deepEqual([rows[kick].vecX,rows[kick].vecY],[facing*-5,-7]);
  assert.deepEqual([rows[kick+1].x-rows[kick].x,rows[kick+1].y-rows[kick].y],[facing*-2.5,-3.5]);
  assert(!rows.some(r=>r.sourceFrame===133));
  assert.deepEqual(fx.filter(e=>e.type==="air-u-fall"||e.type==="land"||e.type==="idle").map(e=>[e.type,e.frame]),
    [["air-u-fall",63],["land",68],["idle",1]]);
  assert.deepEqual([state.frame,state.phase,state.y,state.qi,state.jumpTimes,state.airHitTimes],[1,"idle",570,25,2,1]);
});

test("cold / early-released / Air J combination denied; old downward physics can reach floor before U exits",()=>{
  const launch=jumpUntil(s=>s.frame===53);
  assert.equal(enterStockRukiaAirU(launch,{skill:true}),null);
  const mid=jumpUntil(s=>s.inAir&&s.phase==="midair");
  assert.equal(enterStockRukiaAirU(mid,{skill:false}),null);
  assert.equal(enterStockRukiaAirU(mid,{skill:true,attack:true}),null);
  assert.equal(enterStockRukiaAirU({...mid},{skill:true}),null);
  const late=jumpUntil(s=>s.inAir&&!stepStockJumpPhysics(s).inAir);
  assert.equal(enterStockRukiaAirU(late,{skill:true}),null);
  const low=jumpUntil(s=>s.inAir&&s.phase==="descent"&&s.y>550&&stepStockJumpPhysics(s).inAir);
  let {state}=enterStockRukiaAirU(low,{skill:true});
  let floorDuring=false;
  for(let i=0;i<80&&state.phase==="air-u";i++){
    const next=stepStockRukiaAirU(state,{animation:i%2===0});
    state=next.state;
    if(!state.inAir&&state.phase==="air-u")floorDuring=true;
    if(state.phase==="air-u")assert(!next.receipt.events.some(e=>e.type==="land"));
  }
  assert(floorDuring);
  assert.equal(state.frame,63);
});
