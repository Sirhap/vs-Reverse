import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
function match(guard=false){
 let s=create({training:true,allowSuperBisha:true,allowGroundBisha:true,allowGuard:true,allowJ1Guard:true,allowJ1GuardBreak:true,allowChain:true,allowFinisher:true,allowDownU:true,allowMode40DownUHp:true});const rows=[];
 const go=(p={},b=guard?{down:true}:{})=>{const n=step(s,{p1:p,p2:b},{animation:s.tick%2===1});s=n.state;rows.push(n.receipt);return n.receipt;};
 const until=(fn,held={},max=4500)=>{for(let i=0;i<max;i++){const r=go(held);if(fn(r))return r;}throw Error("wait "+JSON.stringify([s.p1Mode,s.p2Mode,s.p2Hp]));};
 const close=()=>{for(let i=0;i<72;i++)go({right:true});go();go();};
 return {rows,go,until,close,get s(){return s;}};
}
const SI={super:true,down:true};
test("authentic S+I neutral whiff, single camera hold stops victim/restore, walking routes through real guard; real J3 cancel",()=>{
 for(const route of ["stand","walk","j3"]){
   const q=match();q.go();
   if(route==="walk"){q.go({right:true});assert.equal(q.go(SI).p1.mode,"guard");}
   if(route==="j3"){q.until(r=>r.p1.mode==="j3"&&r.p1.frame===220,{attack:true});}
   const req=q.go(SI).events.find(e=>e.type==="super-bisha-request");assert.equal(req.from,route==="walk"?"guard":route);assert.equal(req.qiAfter,0);
   q.until(r=>r.events.some(e=>e.type==="idle"&&e.callbackFrame===823));assert(!q.rows.some(r=>r.superContact));
   const hold=q.rows.filter(r=>r.p1.mode==="super-bisha"&&!r.worldRan);
   assert.equal(hold.length,76);assert(hold.every(r=>!r.restore.worldRan&&r.p2.hp===1000));
 }
});
test("six actual light hits then grounded ice launch; full guard chips/delays, second super breaks energy",()=>{
 for(const guarded of [false,true]){
   const q=match(guarded);q.close();q.go(SI);q.until(r=>r.superContact?.hitType===8);
   const all=q.rows.filter(r=>r.superContact);assert.deepEqual(all.map(r=>r.p1.frame),[769,773,777,781,785,789,793]);
   assert.deepEqual(all.map(r=>r.superContact.hpAfter),guarded?[999,998,997,996,995,994,971.5]:[980,960,940,920,900,880,430]);
   assert.deepEqual(all.map(r=>r.freeze),[3,3,3,3,3,3,24]);assert.equal(q.s.p2Mode,guarded?"guard":"super-bisha-fly");
   if(guarded){const br=q.until(r=>r.superContact?.kind==="break",SI);assert.equal(br.superContact.hitType,8);assert.equal(br.superContact.hpLost,67.5);assert.equal(br.freeze,30);}
   else{q.until(r=>r.restore.patches.some(p=>p.key==="hp"&&p.seat==="p2"&&p.after===1000));const last=q.rows.findLastIndex(r=>r.worldRan&&r.restore.seats.p2.actionState===22);assert.equal(q.rows.slice(last+1).filter(r=>r.worldRan).length,60);}
 }
});
test("native 33 throws reach 10 HP, initial/multiple/final super hits at zero stay alive in training, no death cue",()=>{
 const q=match();q.close();let n=0;q.until(r=>{if(r.downUContact)n++;return n===33;},{down:true,skill:true});q.until(r=>r.p1.mode==="walk"&&r.p2.mode==="idle");
 assert.equal(q.s.p2Hp,10);q.go(SI);q.until(r=>r.superContact?.hitType===8);const h=q.rows.map(r=>r.superContact).filter(Boolean);
 assert.deepEqual(h.map(e=>[e.hpBefore,e.hpAfter]),[[10,0],...Array.from({length:6},()=>[0,0])]);
 assert.equal(q.s.p2.alive,true);q.until(r=>r.restore.patches.some(p=>p.key==="hp"&&p.seat==="p2"&&p.after===1000));
});
