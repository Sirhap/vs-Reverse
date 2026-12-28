import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
for(const shikai of [false,true])for(const high of [true,false])test(`owned ${shikai?"#952":"#499"} neutral air Down is no guard, ${high?"high fist misses":"low fist follows original hurt and landing"}`,()=>{
 let s=create({training:true,allowWanKai:true,allowAirJump:true,allowMode40J1Hp:true,allowGuard:true});const rows=[];
 const go=(p1={},p2={})=>{const q=step(s,{p1,p2},{animation:s.tick%2===1});s=q.state;rows.push(q.receipt);};
 const until=(f,a={})=>{for(let k=0;k<300&&!f(s);k++)go(a);assert(f(s));};
 if(shikai){go({attack:true,jump:true});until(x=>x.p1.actorSymbol===952&&x.p1.frame===1);}
 until(x=>x.p1.x>=(shikai?603:602),{right:true});go();go();
 go({jump:true});until(x=>x.p1.inAir&&x.p1.vecY>=0&&x.p1.y>=(high?462.75:499.65));
 const stamp=rows.length;go({down:true},{attack:true});for(let i=0;i<100;i++)go(i<12?{down:true}:{});
 const rr=rows.slice(stamp),hits=rr.filter(r=>r.contact),events=rr.flatMap(r=>r.events);
 assert(rr.some(r=>r.p2.frame===132));assert(rr.every(r=>!r.p1.defenseActive&&r.p1.energy===100));
 if(high)assert.equal(hits.length,0);
 else{
  assert.equal(hits.length,1);const {contact:c,freeze,p1}=hits[0];
  assert.deepEqual([c.sourceFrame,c.victimFrame,c.hpAfter,c.hurtVelocity.x,c.hurtVelocity.y,freeze,p1.hitGap,p1.frame],[132,shikai?63:58,980,-2,-3,3,4,shikai?950:854]);
  const hurt=rr.filter(r=>r.p1.pose==="hurt");
  assert(hurt.some(r=>r.p1.y===570));assert.equal(Math.min(...hurt.map(r=>r.p1.y)),535.5);
  assert(!events.some(e=>e.type==="land"||e.type==="shikai-jump-land"));
 }
 assert.deepEqual([s.p1.frame,s.p1.y,s.p1Hp],[1,570,1000]);
 if(shikai&&!high)assert.equal(s.p1.childFrame,null);
});
