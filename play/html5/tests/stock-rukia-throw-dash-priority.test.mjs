import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
const options={training:true,allowThrows:true,allowDash:true,allowAirDash:true,allowGroundU:true,allowGuard:true,allowJ1Guard:true};
function setup(){let s=create(options);return p=>{const r=step(s,{p1:p},{animation:s.tick%2===1});s=r.state;return r.receipt;};}
test("near horizontal J or U beats simultaneous L, never charges the lower-priority dash's stamina",()=>{
 for(const [key,start,damage] of [["attack",480,50],["skill",510,150]]){
  const go=setup();for(let i=0;i<82;i++)go({right:true});
  const r=go({right:true,[key]:true,dash:true});assert.deepEqual([r.p1.mode,r.p1.frame,r.p1.energy],["throw",start,100]);
  assert(r.events.some(e=>e.type==="throw-request"));assert(!r.events.some(e=>e.type==="dash-enter"));
  let hit;for(let i=0;i<200&&!hit;i++){let r=go({});if(r.throwContact?.rawDamage)hit=r;}
  assert.equal(hit?.p2.hp,1000-damage);assert.equal(hit.p1.energy,100);
 }
});
test("after adding throws, distant L remains an authenticated dash and still costs 20",()=>{
 const r=setup()({right:true,dash:true});assert.equal(r.p1.mode,"dash");assert.equal(r.p1.energy,80);assert(!r.events.some(e=>e.type==="throw-request"));
});
