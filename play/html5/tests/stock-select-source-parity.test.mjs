import assert from "node:assert/strict";
import test from "node:test";
import {createStockCharacterSelect,updateStockCharacterSelect} from "../core/stock-character-select-state.mjs";

const ids = {0:"ichigo",2:"renji",9:"naruto",11:"rukia",13:"sakura",66:"orihime"};
const grid = {schema:"bvn33-select-grid/v1",mode:21,defaultSlots:[0,9],
  slots:Array.from({length:70},(_,i)=>({column:i%10,row:Math.floor(i/10),id:ids[i]??null}))};
const fresh = () => {
  let state = createStockCharacterSelect(grid,{random:()=>.5});
  return (now,{animation=true,...options}={}) =>
    state=updateStockCharacterSelect(state,{now,animation,random:()=>.5,...options});
};
const at = n => 500+n*100/3;
const confirmation = seat => ({inputs:seat===1?[{confirm:true},{}]:[{}, {confirm:true}]});
const callbacks = state => state.events.filter(e=>e.type==="select-fighter-step").map(e=>e.seat);

test("earlier F13 starts collapse once both selected, with later F13 still firing during exit",()=>{
  const step=fresh();
  assert.equal(step(at(0),confirmation(1)).seats[0].confirmFrame,5);
  for(let n=1;n<7;n++)step(at(n));
  assert.equal(step(at(7),confirmation(2)).seats[1].confirmFrame,5);
  const first=step(at(8));
  assert.equal(first.phase,"close");
  assert.equal(first.closeStart,at(8));
  assert.deepEqual(callbacks(first),[1]);
  assert.deepEqual(first.seats.map(p=>[p.confirmFrame,p.hidden]),[[13,true],[6,false]]);
  assert.ok(first.tiles.every(t=>t.exitDelay===50));
  for(let n=9;n<15;n++)step(at(n));
  const second=step(at(15));
  assert.deepEqual(callbacks(second),[2]);
  assert.equal(second.closeStart,at(8));
  assert.equal(step(at(8)+299,{animation:false}).phase,"close");
  assert.deepEqual(step(at(8)+300,{animation:false}).events,[{type:"init-assist",fighters:["ichigo","naruto"]}]);
});

test("when first F13 happens before second selection, the second F13 starts the collapse",()=>{
  const step=fresh();
  step(at(0),confirmation(1));
  for(let n=1;n<8;n++)step(at(n));
  const first=step(at(8));
  assert.equal(first.phase,"fighter");
  assert.deepEqual(callbacks(first),[1]);
  assert.equal(first.closeStart,null);
  step(at(9),confirmation(2));
  for(let n=10;n<17;n++)assert.equal(step(at(n)).phase,"fighter");
  const second=step(at(17));
  assert.equal(second.phase,"close");
  assert.equal(second.closeStart,at(17));
  assert.deepEqual(callbacks(second),[2]);
});

test("blank click is inert; clicking a different real tile confirms the current hover",()=>{
  const step=fresh();
  step(500);
  const pointer=(kind,slot)=>step(501,{animation:false,pointer:{kind,slot}});
  assert.deepEqual(pointer("click",4).events,[]);
  assert.deepEqual(pointer("click",null).events,[]);
  assert.equal(pointer("hover",2).seats[0].slot,2);
  const locked=pointer("click",9);
  assert.equal(locked.seats[0].lockedId,"renji");
  assert.equal(locked.seats[1].lockedId,null);
});

test("keyboard follows source ordered directional edges and resolves equal-distance columns to the right",()=>{
  const step=fresh();
  step(500,{animation:false,pointer:{kind:"hover",slot:2}});
  const focus=step(at(1),{inputs:[{down:true,left:true},{right:true}]});
  assert.deepEqual(focus.events.map(e=>[e.seat,e.slot]),[[1,13],[1,11],[2,0]]);
  assert.deepEqual(step(at(2),{inputs:[{down:true,left:true},{right:true}]}).events,[]);
  step(at(3),{animation:false,inputs:[{},{}]});
  assert.deepEqual(step(at(4),{inputs:[{down:true,left:true},{right:true}]}).events,[]);
  step(at(5));
  const again=step(at(6),{inputs:[{}, {right:true}]});
  assert.equal(again.seats[1].slot,2);
});
