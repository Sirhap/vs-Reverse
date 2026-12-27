import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
test("same two-seat practice receives actual held K twice following form 3; no fabricated cutscene advance, hitbox attack or resource loss",()=>{
 let s=create({training:true,allowWanKai:true});const r=[];
 const go=(p1={},opts={})=>{const q=step(s,{p1},{animation:s.tick%2===1,...opts});s=q.state;r.push(q.receipt);return s;};
 go({attack:true,jump:true});while(s.p1.actorSymbol!==952||s.p1.casterOnly)go();
 // First free world can interrupt the post-F1085 tail. Pause can't launch K.
 const prior=s.p1.frame;go({jump:true},{worldRan:false});assert.equal(s.p1.frame,prior);
 go({jump:true});for(let i=0;i<70&&!r.some(q=>q.events.some(e=>e.type==="shikai-air-jump"));i++)go({jump:true});
 for(let i=0;i<150&&s.p1Mode==="shikai-jump";i++)go();
 assert.deepEqual([s.p1Mode,s.p1.actorSymbol,s.p1.frame,s.p1.idleChildFrame,s.p1.y,s.p2Hp,s.p1Hp],["shikai",952,1,3,570,1000,1000]);
 const e=r.flatMap(v=>v.events),jump=e.filter(v=>v.type.startsWith("shikai-")&&v.effectId);
 assert.deepEqual(jump.map(v=>[v.frame,v.effectId,v.soundId]),[[58,181,7],[58,172,7],[73,196,17]]);
 assert(!e.some(v=>v.type==="contact"));assert(r.filter(v=>v.p1.mode==="shikai-jump").every(v=>v.p1.outerFrame===3&&v.p1.actorSymbol===952));
 assert(r.some(v=>v.p1.mode==="shikai-jump"&&v.p1.jumpTimes===0&&v.p1.inAir&&v.p1.bodyWarm));
 assert.equal(go({right:true}).p1.vecX,9);
});

test("Shikai landing consumes held J before idle without requiring the Gigai air-J pack",()=>{
 let s=create({training:true,allowWanKai:true,allowAirJump:true});const events=[];
 const go=(p1={})=>{const q=step(s,{p1},{animation:s.tick%2===1});s=q.state;events.push(...q.receipt.events);return s;};
 go({attack:true,jump:true});for(let i=0;i<280&&!(s.p1.actorSymbol===952&&s.p1.frame===1);i++)go();
 assert.equal(s.p1.actorSymbol,952);assert.equal(s.p1.frame,1);assert.equal(s.allowAirJ,false);
 go({jump:true});for(let i=0;i<150&&!(s.p1Mode==="shikai-jump"&&s.p1.phase==="landing"&&s.p1.frame===74);i++)go();
 assert.equal(s.p1.frame,74);const before=events.length;
 for(let i=0;i<12&&s.p1Mode!=="shikai-j1";i++)go({attack:true});
 assert.equal(s.p1Mode,"shikai-j1");const e=events.slice(before),j=e.find(e=>e.type==="shikai-j1");assert.deepEqual([j.frame,j.from,j.grantFrame],[151,"landing",75]);assert(!e.some(e=>e.type==="shikai-jump-idle"));
 for(let i=0;i<60&&s.p1Mode!=="shikai";i++)go();
 assert.deepEqual([s.p1Mode,s.p1.frame,s.p1.childFrame,s.p1.idleChildFrame],["shikai",1,null,3]);
});

test("real Shikai air-dash keeps one air attack: shallow J→landing J on the same warm hurt actor; high J→U only while airborne",()=>{
 for(const high of [false,true]){
  let s=create({training:true,allowWanKai:true,allowDash:true,allowAirJump:true,allowAirDash:true,allowMode40J1Hp:true});const events=[];
  const go=(p1={})=>{const q=step(s,{p1},{animation:s.tick%2===1});s=q.state;events.push(...q.receipt.events);return s;};
  const until=(pred,p1={})=>{for(let i=0;i<300&&!pred(s);i++)go(p1);assert(pred(s));};
  go({attack:true,jump:true});until(x=>x.p1.actorSymbol===952&&x.p1.frame===1);
  for(let i=0;i<20;i++)go({left:true});for(let i=0;i<9;i++)go();go({right:true});for(let i=0;i<5;i++)go();assert.equal(s.p1.facing,1);
  go({jump:true});until(x=>x.p1.y<(high?505:529));go({dash:true});assert.equal(s.p1Mode,"shikai-air-dash");assert.equal(s.p1.jumpTimes,0);
  until(x=>x.p1Mode==="shikai-jump"&&x.p1.frame===68);go({attack:true});assert.equal(s.p1.phase,"air-j");assert.equal(s.p1.jumpTimes,0);assert.equal(s.p1.childFrame,0);
  until(x=>x.p1.phase!=="air-j"||x.p1.frame>=95);
  if(high){assert(s.p1.inAir);assert.equal(s.p2Hp,1000);go({skill:true});assert.equal(s.p1.phase,"air-u");}
  else{assert(!s.p1.inAir);assert.equal(s.p2Hp,960);go({skill:true});assert.notEqual(s.p1.phase,"air-u");until(x=>x.p1.phase==="landing"&&x.p1.frame===74);assert.equal(s.p1.childFrame,0);assert.equal(s.p2Mode,"shikai-chain-hurt");assert.equal(s.p2Hp,960);until(x=>x.p1Mode==="shikai-j1",{attack:true});}
  until(x=>x.p1Mode==="shikai"&&x.p2Mode==="idle"&&x.p1.frame===1&&x.p2Hp===1000);
  const hits=events.filter(e=>e.type==="contact");assert.deepEqual(hits.map(e=>[e.hitVO.id,e.hpBefore,e.hpAfter]),high?[["tz",1000,920]]:[["tk",1000,960],["k1",960,930]]);
  assert.equal(events.filter(e=>e.type==="shikai-air-dash-enter").length,1);assert.equal(events.find(e=>e.type==="shikai-dash-launch").effect,365);
  if(high)assert(events.some(e=>e.type==="shikai-air-u"&&e.fromAirJ));else{assert.equal(hits[1].victimFrame,1040);assert(events.some(e=>e.type==="shikai-j1"&&e.from==="landing"&&e.grantFrame===75));assert(!events.some(e=>e.type==="shikai-air-u"));}
 }
});
