import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaWalk,stepStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaJ1,stepStockRukiaJ1} from "../core/stock-rukia-j1.mjs";
import {pollStockRukiaWanKai as poll,stepStockRukiaWanKai as step,isStockRukiaWanKaiHandoff as exchanged} from "../core/stock-rukia-wankai.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";
const at=(face=1)=>createStockRukiaWalk({x:stage.p1pos.x,y:stage.playerBottom,facing:face}),keys={attack:true,jump:true},full={qi:300};
test("neutral J+K absolute priority, full qi from authentic stand; directions and source early-return distinction",()=>{
 const p=at();assert(!poll(p,{attack:true},full));assert(!poll(p,{jump:true},full));assert(!poll(p,{...keys,up:true},full));assert(!poll(p,{...keys,down:true},full));
 for(const opts of [{enabled:false},{alive:false},{worldRan:false},{paused:true}])assert.equal(poll(p,keys,{...full,...opts}),null);
 for(const qi of [0,100,299])assert.deepEqual(poll(p,keys,{qi}),{consumed:true,motion:null,reason:"insufficient-qi"});
 const q=poll(p,{...keys,left:true,skill:true,super:true,dash:true},full);assert(q.consumed);assert.equal(q.motion.state.actionState,50);assert.equal(q.motion.state.allowBeHit,false);assert.deepEqual(q.motion.receipt.events[0],{type:"wankai-request",frame:1077,from:"stand",grantFrame:1,qiBefore:300,qiAfter:0});
 assert.equal(poll({...p},keys,full),null);assert.equal(poll(stepStockRukiaWalk(p,{left:true}).state,keys,full),null);
});
test("authenticated J1 F149/F150 only; missing variant consumes the attempt without spending or replacing its running attack",()=>{
 let p=enterStockRukiaJ1(at(),{attack:true},{grounded:true,alive:true});
 for(let f=149;f<152;f++){
  assert.equal(p.frame,f);const q=poll(p,keys,full);
  if(f<151){assert.equal(q.motion.state.from,"j1");assert.equal(poll(p,{...keys,down:true},full).reason,"missing-label");}
  else assert.equal(q,null);assert(!poll({...p},keys,full));p=stepStockRukiaJ1(p,{animation:true});
 }
});
test("F1080 freezes world, F1097 is one-way receipt to real #952 opening, never a drawing of the remaining #499 frames",()=>{
 for(const facing of [-1,1]){let s=poll(at(facing),keys,full).motion.state;const events=[];
  assert.equal(step(s,{worldRan:false,animation:true}).state,s);
  for(let f=1078;f<=1097;f++){assert.equal(step(s,{animation:true,paused:true}).state,s);let a=step(s,{animation:false,worldRan:!s.casterOnly});assert.equal(a.state.frame,f-1);
   const q=step(a.state,{animation:true,worldRan:!s.casterOnly});s=q.state;events.push(...q.receipt.events);assert.deepEqual([s.frame,s.facing,s.casterOnly],[f,facing,f>=1080]);}
  assert.deepEqual(events.map(e=>[e.type,e.frame]),[["wankai-start",1080],["wankai-handoff",1097]]);assert.equal(events[1].toFrame,1035);
  assert(exchanged(s));assert(!exchanged({...s}));assert.throws(()=>step(s,{animation:true}));assert.throws(()=>step({...s}));
 }
});
