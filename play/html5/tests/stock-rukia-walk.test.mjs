import assert from "node:assert/strict";
import test from "node:test";
import {createStockRukiaWalk,stepStockRukiaWalk,isStockRukiaWalkReceipt,readStockRukiaWalkBody}
  from "../core/stock-rukia-walk.mjs";

test("Rukia spends old 3px vector, XOR turns, and returns to idle after residual movement",()=>{
  let state=createStockRukiaWalk({x:374.1,y:570,facing:1});
  const rows=[];
  for(const input of [{right:true},{right:true},{left:true},{left:true,right:true},{}]){
    const next=stepStockRukiaWalk(state,input);
    assert(isStockRukiaWalkReceipt(next.receipt));
    assert(!isStockRukiaWalkReceipt({...next.receipt}));
    state=next.state;rows.push([next.receipt.spend,state.vecX,state.facing,state.frame]);
  }
  assert.deepEqual(rows,[[0,6,1,10],[3,6,1,10],[3,-6,-1,10],[-3,0,-1,1],[0,0,-1,1]]);
  assert.equal(state.x,377.1);
  assert.throws(()=>stepStockRukiaWalk({...state}),TypeError);
});

test("walk clocks F10–24 with two footsteps, synchronous F25 loop and paused clock",()=>{
  let {state}=stepStockRukiaWalk(createStockRukiaWalk({x:374.1,y:570,facing:1}),{right:true});
  const paused=stepStockRukiaWalk(state,{worldRan:false,animate:true,right:true});
  assert.equal(paused.state,state);assert.equal(paused.receipt,null);
  const rows=[];
  for(let i=0;i<15;i++){
    const next=stepStockRukiaWalk(state,{animate:true,right:true});state=next.state;rows.push(next.receipt);
  }
  assert.deepEqual(rows.map(row=>row.sourceFrame),[...Array.from({length:14},(_,i)=>i+11),10]);
  assert.deepEqual(rows.filter(row=>row.footstepFrame).map(row=>row.footstepFrame),[14,22]);
  assert.equal(rows.at(-1).looped,true);
  const clamped=stepStockRukiaWalk(state,{constrainedX:1000,actionEnabled:false});
  assert.equal(clamped.state.x,1003);
  assert.equal(clamped.state.vecX,0);
});

test("idle child wraps 16→1; body placement mirrors around the original actor anchor",()=>{
  const first=createStockRukiaWalk({x:400,y:570,facing:1,idleChildFrame:16});
  const {state,receipt}=stepStockRukiaWalk(first,{animate:true});
  assert.equal(receipt.idleChildFrame,1);
  const right=readStockRukiaWalkBody(state);
  const left=readStockRukiaWalkBody(stepStockRukiaWalk(state,{left:true}).state);
  assert.equal(right.x,388.65);
  assert.equal(right.y,525.5);
  assert.equal(left.x+right.x+right.w,800);
  assert.equal(left.w,right.w);
});
