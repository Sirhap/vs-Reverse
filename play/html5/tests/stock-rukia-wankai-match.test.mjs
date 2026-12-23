import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
const both={attack:true,jump:true},on={training:true,allowWanKai:true,allowThrows:true,allowDash:true,allowGroundBisha:true,allowSuperBisha:true,allowGroundU:true,allowGuard:true,allowJ1Guard:true};
function run(params=on){let s=create(params);const rows=[];function go(a={},b={},opts={}){const q=step(s,{p1:a,p2:b},{animation:s.tick%2===1,...opts});s=q.state;rows.push(q.receipt);return q.receipt;}return {go,rows,get s(){return s;}};}
test("genuine two-seat stand and early-J1 hand off to #952 opening once; original HP/HUD/qi and slot survive; default-off host never transforms",()=>{
 for(const j1 of [false,true]){
  const q=run();for(let i=0;i<82;i++)q.go({right:true});q.go();q.go();
  if(j1)assert.equal(q.go({attack:true}).p1.mode,"j1");
  const a=q.go({...both,right:true,skill:true,dash:true,super:true});assert.equal(a.p1.mode,"wankai");assert.equal(a.p1.energy,100);assert.equal(q.s.p1Qi,0);
  assert.equal(a.events.find(e=>e.type==="wankai-request").from,j1?"j1":"stand");assert(!a.events.some(e=>/dash|throw|bisha/.test(e.type)));
  while(q.s.p1.frame!==1080)q.go();const at=q.s.tick,p2=q.s.p2.x;
  while(q.s.p1.actorSymbol!==952&&q.s.tick-at<50){let r=q.go({}, {attack:true});assert.equal(r.p2.x,p2);assert(!r.worldRan);}
  assert.equal(q.s.p1.frame,1035);assert.equal(q.s.p1Mode,"shikai");assert(q.s.p1.casterOnly);
  for(let n=0;n<170&&q.s.p1.phase!=="idle";n++)q.go(both);
  const e=q.rows.flatMap(r=>r.events).filter(e=>["wankai-request","wankai-start","wankai-handoff","shikai-start","shikai-voice","wankai-end","shikai-idle"].includes(e.type));
  assert.deepEqual(e.map(e=>[e.type,e.frame]),[["wankai-request",1077],["wankai-start",1080],["wankai-handoff",1097],["shikai-start",1035],["shikai-voice",1037],["wankai-end",1085],["shikai-idle",1]]);
  assert.equal(q.s.p1Hp,1000);assert.equal(q.s.p2Hp,1000);assert.equal(q.s.p1.frame,1);assert.equal(q.s.p1Mode,"shikai");assert.equal(q.s.p1Qi,0);
  for(let i=0;i<140;i++)q.go();assert.equal(q.s.p1Qi,300);assert.equal(q.s.p1.actorSymbol,952);assert.equal(q.s.p1Mode,"shikai");assert(!q.go(both).events.some(e=>e.type==="wankai-request"));
 }
 const disabled=run({...on,allowWanKai:false});assert.notEqual(disabled.go(both).p1.mode,"wankai");
});
test("a real I makes qi=200; holding J+K consumes no L/throw/stamina or extra qi until Mode40 replenishes it",()=>{
 const q=run();q.go({super:true});while(q.s.p1Mode!=="walk")q.go();assert.equal(q.s.p1Qi,200);
 const a=q.go({...both,dash:true,right:true,skill:true});assert(a.events.some(e=>e.type==="wankai-rejected"&&e.reason==="insufficient-qi"));assert.equal(a.p1.mode,"walk");assert.equal(a.p1.energy,100);assert.equal(q.s.p1Qi,200);
 for(let n=0;n<160&&q.s.p1Mode!=="wankai";n++)q.go(both);
 assert.equal(q.s.p1Mode,"wankai");assert.equal(q.s.p1Qi,0);assert.equal(q.rows.flatMap(r=>r.events).filter(e=>e.type==="wankai-request").length,1);
});
