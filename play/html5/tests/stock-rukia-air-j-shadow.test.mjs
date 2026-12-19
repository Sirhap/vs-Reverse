import assert from "node:assert/strict";
import test from "node:test";
import {createStockRukiaJump,stepStockRukiaJump} from "../core/stock-rukia-jump.mjs";
import {enterStockRukiaAirJ,stepStockRukiaAirJ} from "../core/stock-rukia-air-j.mjs";
import {createStockRukiaAirJShadowClock,advanceStockRukiaAirJShadowClock,
  beginStockRukiaAirJShadow,stopStockRukiaAirJShadow,readStockRukiaAirJShadow} from "../core/stock-rukia-air-j-shadow.mjs";

function authoredDive(){
  let k=createStockRukiaJump();
  for(let i=0;i<100;i++){
    k=stepStockRukiaJump(k,{jump:i===0},{animation:i%2===0}).state;
    if(k.inAir&&k.phase==="midair")break;
  }
  const first=enterStockRukiaAirJ(k,{attack:true},{animation:true});
  let action=first;
  for(let i=0;i<100;i++){
    const beforeLand=action.state;
    action=stepStockRukiaAirJ(beforeLand,{animation:i%2===1});
    if(action.receipt.events.some(e=>e.type==="land"))return {first,land:action,beforeLand};
  }
  throw new Error("Missing physical touchdown");
}
function runner(start){
  let state=start;
  const history=[];
  function outer(pose,opts={}){
    const result=advanceStockRukiaAirJShadowClock(state,{captureFrame:pose,...opts});
    state=result.state;history.push(result);return result;
  }
  return {outer,history,state:()=>state,set:value=>{state=value;}};
}

test("post-actor F87 registers without rephase; independent FX capture first on third callback",()=>{
  const {first}=authoredDive();
  const r=runner(createStockRukiaAirJShadowClock());
  r.outer(first.state); // one outer side already ran; no effect callback yet
  const initial=r.state();
  assert.equal(beginStockRukiaAirJShadow(initial,{...first.receipt}),initial);
  r.set(beginStockRukiaAirJShadow(initial,first.receipt));
  assert.equal(r.state().fxDividerCounter,1);
  r.outer(first.state);r.outer(first.state);r.outer(first.state);r.outer(first.state);
  assert.equal(readStockRukiaAirJShadow(r.state()).oldestFirst.length,0);
  const stopped=r.outer(first.state,{manuallyPaused:true});
  assert.equal(stopped.state,r.state());
  r.outer(first.state);
  const view=readStockRukiaAirJShadow(r.state());
  assert.equal(view.fxTick,3);
  assert.deepEqual(view.paintOrder.map(row=>[row.sourceFrame,row.childFrame,row.capturedAtFx]),[[87,2,3]]);
  assert(Math.abs(view.oldestFirst[0].alpha-.7)<1e-12);
  assert.equal(view.oldestFirst[0].x,first.state.x);
});

test("same snapshot is legal through hitstop, land stops new capture, exact splice skip and drain",()=>{
  const {first,land}=authoredDive();
  const r=runner(beginStockRukiaAirJShadow(createStockRukiaAirJShadowClock(),first.receipt));
  // Effect callbacks intentionally continue while repeatedly carrying the
  // same previous fighter state, as during the game's hitstop callback.
  for(let i=0;i<18;i++)r.outer(first.state);
  assert.deepEqual(readStockRukiaAirJShadow(r.state()).oldestFirst.map(row=>row.capturedAtFx),[3,6,9]);
  assert.deepEqual(readStockRukiaAirJShadow(r.state()).paintOrder.map(row=>row.id),[3,2,1]);
  r.set(stopStockRukiaAirJShadow(r.state(),land.receipt));
  assert.equal(r.state().active,false);
  for(let i=0;i<30;i++)r.outer(land.state);
  const events=r.history.flatMap(row=>row.events);
  assert.deepEqual(events.filter(e=>e.type==="shadow-capture").map(e=>e.fxTick),[3,6,9]);
  assert.deepEqual(events.filter(e=>e.type==="shadow-bitmap-remove").map(e=>[e.fxTick,e.id,e.skippedSuccessor]),
    [[11,1,2],[15,2,3],[18,3,null]]);
  assert.deepEqual(events.filter(e=>e.type==="shadow-view-remove").map(e=>e.fxTick),[19]);
  assert.equal(readStockRukiaAirJShadow(r.state()).retained,false);
  assert.equal(stopStockRukiaAirJShadow(r.state(),land.receipt),r.state());
});

test("cloned actor cannot become a captured shadow even at emitting cadence",()=>{
  const {first}=authoredDive();
  const r=runner(beginStockRukiaAirJShadow(createStockRukiaAirJShadowClock(),first.receipt));
  for(let i=0;i<6;i++)r.outer({...first.state});
  assert.equal(readStockRukiaAirJShadow(r.state()).oldestFirst.length,0);
  assert.equal(r.state().fxTick,3);
  assert.equal(r.state().addCounter,0);
});

test("due EffectCtrl capture before the physical F68 wall precedes the later stop",()=>{
  const {first,land,beforeLand}=authoredDive();
  const r=runner(beginStockRukiaAirJShadow(createStockRukiaAirJShadowClock(),first.receipt));
  for(let i=0;i<5;i++)r.outer(first.state);
  const due=r.outer(beforeLand);
  assert.equal(due.events[0].type,"shadow-capture");
  assert.equal(due.state.oldestFirst[0].sourceTick,beforeLand.tick);
  r.set(stopStockRukiaAirJShadow(due.state,land.receipt));
  for(let i=0;i<8;i++)r.outer(land.state);
  assert.equal(r.history.flatMap(row=>row.events).filter(e=>e.type==="shadow-capture").length,1);
});
