import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";

for(const shikai of [false,true])test(`${shikai?"#952":"#499"} actual four L then airborne overdraft, low-energy refusal, source cooldown and recovery then true L`,()=>{
 let s=create({training:true,allowWanKai:true,allowAirJump:true,allowAirDash:true,allowDash:true,allowGuard:true});
 const events=[],energyRows=[],ground=shikai?"shikai":"walk",jump=shikai?"shikai-jump":"jump",dash=shikai?"shikai-air-dash":"air-dash";
 const go=(p1={})=>{
  const prev=s,animation=s.tick%2===1,q=step(s,{p1},{animation});s=q.state;
  const es=q.receipt.events;events.push(...es);
  energyRows.push({old:prev.p1Energy,new:s.p1Energy,oldGap:prev.p1EnergyCooldown,gap:s.p1EnergyCooldown,
   overload:s.p1Overload,oldOverload:prev.p1Overload,animation,spent:es.some(e=>e.type.endsWith("dash-enter"))});
  return q.receipt;
 };
 const until=(f,a={})=>{for(let k=0;k<500&&!f(s);k++)go(a);assert(f(s));};
 const idle=x=>x.p1.frame===1&&x.p1Mode===ground;
 if(shikai){go({attack:true,jump:true});until(idle);}
 for(const [i,dir] of [-1,1,-1,1].entries()){
  go({dash:true,[dir===1?"right":"left"]:true});until(idle);
  assert.equal(s.p1Energy,80-i*20);assert.equal(s.p1Overload,false);
 }
 go({jump:true});until(x=>x.p1.y<530);assert.equal(s.p1.jumpTimes,1);
 const paid=go({dash:true}),pay=paid.events.find(e=>e.type===(shikai?"shikai-air-dash-enter":"air-dash-enter"));
 assert(pay);assert.deepEqual([pay.energyBefore,pay.energyAfter,pay.energyOverLoad,s.p1Mode,s.p1.jumpTimes,s.p1Overload],[20,0,true,dash,0,true]);
 const start=energyRows.length;
 until(idle);go({jump:true});until(x=>x.p1.y<530);
 assert.equal(s.p1Mode,jump);assert.equal(s.p1.jumpTimes,1);assert(s.p1Overload&&s.p1Energy<30);
 const deniedBefore=s.p1Energy,denied=go({dash:true});
 assert.equal(s.p1Mode,jump);assert.equal(s.p1.jumpTimes,1);
 assert(!denied.events.some(e=>e.type.endsWith("dash-enter")));assert(s.p1Overload&&s.p1Energy>=deniedBefore);
 until(idle);until(x=>x.p1Energy>30&&!x.p1Overload);
 const recovered=energyRows.slice(start);
 let sawOverloadRecovery=false;
 for(const r of recovered){
  if(r.spent||!r.oldOverload)continue;
  if(!r.animation||r.oldGap>0)assert.equal(r.new,r.old);
  else{
   assert(Math.abs(r.new-r.old-.6)<1e-9);
   assert.equal(r.overload,!(r.new>30));
   if(!r.overload)sawOverloadRecovery=true;
  }
 }
 assert(sawOverloadRecovery);
 go({jump:true});until(x=>x.p1.y<530);assert(s.p1Energy>=30&&!s.p1Overload);
 const last=go({dash:true}),lastPay=last.events.find(e=>e.type===(shikai?"shikai-air-dash-enter":"air-dash-enter"));
 assert(lastPay);assert(Math.abs(lastPay.energyBefore-lastPay.energyAfter-30)<1e-9);
 assert.equal(s.p1Mode,dash);assert.equal(s.p1.jumpTimes,0);assert.equal(s.p1Overload,false);
 until(idle);assert.deepEqual([s.p1Hp,s.p2Hp],[1000,1000]);
 const launches=events.filter(e=>e.effect===365);assert.equal(launches.length,2);assert(launches.every(e=>e.sound===18));
});
