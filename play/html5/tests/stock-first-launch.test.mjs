import assert from "node:assert/strict";
import test from "node:test";
import {createStockFirstLaunch as create, readStockFirstLaunch as read, stepStockFirstLaunch as step} from "../core/stock-first-launch.mjs";
const end=64*1000/30;
test("Logo is not skippable and F66 is a receipt, not a visible frame",()=>{
 const s=create();
 assert.equal(read(s).logoFrame,2);
 const early=step(s,{now:end-0.001,command:{type:"notice-key",code:"KeyJ"}});
 assert.equal(read(early.state).logoFrame,65);assert.deepEqual(early.events,[]);
 const exit=step(early.state,{now:end,command:{type:"notice-key",code:"KeyJ"}});
 assert.deepEqual(exit.events.map(e=>[e.type,e.frame]),[["logo-complete",66],["title-built",2],["notice-shown",undefined]]);
 assert.equal(read(exit.state).logoFrame,null);assert.equal(exit.state.firstRun,false);
});
test("UPDATE slides with quadratic-out and title time does not restart on ACK",()=>{
 let s=step(create(),{now:end}).state;
 assert.equal(read(s).panelY,600);
 s=step(s,{now:end+100}).state;assert.equal(read(s).panelY,225);
 assert.equal(read(step(s,{now:end+201}).state).panelY,100);
 for(const code of ["Escape","Enter","Space","KeyW"]) assert.equal(step(s,{now:end+100,command:{type:"notice-key",code}}).state.phase,"notice");
 for(const command of [{type:"notice-button"},{type:"notice-key",code:"KeyJ"}]){
  const r=step(s,{now:end+100,command});
  assert.equal(r.state.phase,"title");assert.equal(r.state.titleAt,end);
  assert.equal(r.events[0].soundId,224);assert.deepEqual(step(r.state,{now:end+500}).events,[]);
 }
});
test("No UPDATE when not first run or the original config check fails",()=>{
 for(const config of [{firstRun:false},{quality:"high"},{keyInputMode:2},{aiLevel:6}]){
  const r=step(create(config),{now:4000});
  assert.equal(r.state.phase,"title");assert.equal(r.state.titleAt,end);assert.equal(r.events.length,2);
 }
});
