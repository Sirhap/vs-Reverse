import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
function game(extra={}){
 let s=create({training:true,allowGuard:true,allowChain:true,allowFinisher:true,allowDownJ:true,allowDownU:true,allowMode40DownUHp:true,allowGroundBisha:true,...extra});const rows=[];
 const go=(p1={},p2={})=>{const a=step(s,{p1,p2},{animation:s.tick%2===1});s=a.state;rows.push(a.receipt);return a.receipt;};
 const until=(fn,p1={},p2={},limit=600)=>{for(let n=0;n<limit;n++){const r=go(p1,p2);if(fn(r))return r;}throw Error("wait "+JSON.stringify({m:s.p1Mode,n:s.p2Mode,f:s.p1.frame,h:s.p2Hp}));};
 return {go,rows,until,get state(){return s;}};
}
const I={super:true},J={attack:true},SU={down:true,skill:true};
test("Mode40 holds the whole victim and restore clocks under black; returns on F592; neutral far attack misses",()=>{
 const q=game();q.go();q.go(I);q.until(r=>r.events.some(e=>e.type==="idle"&&e.callbackFrame===626));
 const held=q.rows.filter(r=>!r.worldRan);assert.equal(held.length,90);assert(held.every(r=>!r.restore.worldRan&&r.p2.hp===1000&&r.p2.x===637.1));
 assert.deepEqual(q.rows.flatMap(r=>r.events).filter(e=>e.sound).map(e=>e.sound),[8,284,285,82]);assert(!q.rows.some(r=>r.bishaContact));
 assert.equal(q.state.p1Qi,200);
});
test("valid J3 and down-J windows admit I; startup and recovery do not",()=>{
 for(const kind of ["j3","down-j"]){
   const q=game();if(kind==="j3"){q.go(J);q.until(r=>r.p1.mode==="j3",J);}else q.go({down:true,attack:true});
   const f=kind==="j3"?220:270;
   q.until(r=>r.p1.frame===f-2);assert.equal(q.go(I).p1.mode,kind);q.until(r=>r.p1.frame===f);
   const r=q.go({...I,...J}),req=r.events.find(e=>e.type==="bisha-request");assert.deepEqual([req.from,req.grantFrame,req.qiAfter],[kind,f,200]);
 }
});
test("real inputs reduce HP with 33 throws, then authentic I clamps 10→0 without KO; native fly, 60 running callbacks restore",()=>{
 const q=game();for(let i=0;i<72;i++)q.go({right:true});q.go();
 let count=0;q.until(r=>{if(r.downUContact)count++;return count===33;},SU,{},3800);
 q.until(r=>r.p1.mode==="walk"&&r.p2.mode==="idle");assert.equal(q.state.p2Hp,10);
 q.go(I);const r=q.until(r=>r.bishaContact);const c=r.bishaContact;
 assert.deepEqual([c.hpBefore,c.hpAfter,c.hpLost,c.ownerQiDelta,c.targetQiDelta,r.p2.frame,r.p2.phase,r.freeze],[10,0,10,0,20,1033,"beaten",24]);
 q.until(r=>r.restore.patches.some(p=>p.key==="hp"&&p.seat==="p2"&&p.after===1000));
 const last=q.rows.findLastIndex(r=>r.worldRan&&r.restore.seats.p2.actionState===22);assert.equal(q.rows.slice(last+1).filter(r=>r.worldRan).length,60);
});
