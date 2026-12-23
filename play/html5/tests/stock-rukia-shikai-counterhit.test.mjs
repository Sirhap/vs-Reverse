import test from "node:test";import assert from "node:assert/strict";import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
import {enterStockRukiaShikaiHurt} from "../core/stock-rukia-shikai-host.mjs";
test("real in-match transformed target, genuine Naruto jab, cached new #510 box, 20HP and exact return to #952",()=>{
 const opts={training:true,allowWanKai:true,allowDash:true,allowGuard:true,allowJ1Guard:true};let s=create(opts);const rows=[];
 function go(a={},b={}){const r=step(s,{p1:a,p2:b},{animation:s.tick%2===1});s=r.state;rows.push(r.receipt);return r.receipt;}
 go({attack:true,jump:true});while(s.p1.phase!=="idle")go();go({},{attack:true});for(let i=0;i<35;i++)go();assert.equal(s.p1Hp,1000);
 while(s.p2.x-s.p1.x>31)go({right:true});go();go();const start=rows.length;go({},{attack:true});
 for(let i=0;i<200;i++)go();const part=rows.slice(start);const hits=part.filter(r=>r.contact);assert.equal(hits.length,1);
 const r=hits[0],c=r.contact;assert.deepEqual([c.attackerSeat,c.targetSeat,c.sourceActor,c.targetActor,c.sourceFrame,c.hpAfter,r.p1.frame,r.p1.actionState,r.freeze],[2,1,737,952,132,980,950,21,3]);
 assert.equal(c.effect.symbolId,662);assert.equal(c.effect.soundId,3);assert.equal(c.attackerQiGain,3.4);assert.equal(c.victimQiGain,1.6);assert.equal(c.hurtVelocity.x,-2);
 assert.deepEqual([...new Set(part.filter(x=>x.p1.actionState===21).map(x=>x.p1.frame))],[950,951,952,953,954,955,956,957]);assert.equal(part.filter(x=>x.events.some(e=>e.type==="shikai-hurt-resume")).length,1);
 assert(part.every(x=>x.p1.actorSymbol===952));assert.equal(s.p1Hp,1000);assert.equal(s.p1.phase,"idle");assert.equal(enterStockRukiaShikaiHurt(s.p1,{...c}),null);
});
