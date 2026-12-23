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
