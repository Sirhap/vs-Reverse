import assert from "node:assert/strict";
import test from "node:test";
import {createStockCharacterSelect,updateStockCharacterSelect} from "../core/stock-character-select-state.mjs";
const grid={schema:"bvn33-select-grid/v1",mode:21,defaultSlots:[0,9],
  slots:Array.from({length:70},(_,i)=>({column:i%10,row:Math.floor(i/10),id:i===0?"ichigo":i===9?"naruto":i===1?"rukia":null}))};
test("500ms input lock, distinct seat latches, genuine F5–13 confirmation and 300ms collapse",()=>{
  let s=createStockCharacterSelect(grid,{random:()=>.5});
  const step=(now,p1={},p2={},animation=true)=>s=updateStockCharacterSelect(s,{now,inputs:[p1,p2],animation,random:()=>.5});
  assert.equal(step(499,{right:true}).seats[0].slot,0);
  assert.equal(step(500,{right:true},{confirm:true}).seats[0].slot,1);
  assert.equal(s.seats[1].confirmFrame,5);
  assert.equal(step(520,{right:true}).seats[0].slot,1);
  step(540,{confirm:true});
  assert.equal(s.seats[0].confirmFrame,5);
  for(let t=1;t<=8;t++)step(540+t*34);
  assert.equal(s.phase,"close");
  assert.ok(s.seats.every(x=>x.hidden));
  const close=s.closeStart;
  assert.equal(step(close+299).phase,"close");
  assert.equal(step(close+300).phase,"assist-pending");
  assert.deepEqual(s.selected,["rukia","naruto"]);
});
test("touch first focuses, second matching coordinate confirms; desktop click keeps source hovered slot",()=>{
  let s=updateStockCharacterSelect(createStockCharacterSelect(grid),{now:500});
  const pointer=(kind,slot)=>s=updateStockCharacterSelect(s,{now:520,pointer:{kind,slot}});
  assert.equal(pointer("touch",1).seats[0].confirmFrame,null);
  assert.equal(pointer("touch",1).seats[0].lockedId,"rukia");
  assert.equal(pointer("click",0).seats[1].lockedId,"naruto");
});

test("Mode40 changes red to blue at F13 on same grid and only P1 input selects both fighters",()=>{
  let s=createStockCharacterSelect(grid,{mode:40,random:()=>.5}),now=500;
  const tick=(p1={},p2={})=>s=updateStockCharacterSelect(s,{now:now+=34,inputs:[p1,p2],animation:true,random:()=>.5});
  assert.deepEqual(tick({}, {confirm:true}).seats.map(p=>[p.slot,p.hidden,p.confirmFrame]),[[0,false,null],[9,true,null]]);
  tick({confirm:true});
  for(let i=0;i<8;i++)tick({confirm:true});
  assert(s.events.some(e=>e.type==="training-select-turn"&&e.mode===40&&e.inputSeat===1));
  assert.deepEqual(s.seats.map(p=>[p.slot,p.hidden,p.lockedId]),[[0,true,"ichigo"],[9,false,null]]);
  tick({confirm:true},{left:true,confirm:true});
  assert.equal(s.seats[1].lockedId,null);
  tick();tick({confirm:true});for(let i=0;i<8;i++)tick();
  assert.equal(s.phase,"close");
  now+=300;
  assert.deepEqual(tick().events,[{type:"init-assist",fighters:["ichigo","naruto"],mode:40}]);
});
