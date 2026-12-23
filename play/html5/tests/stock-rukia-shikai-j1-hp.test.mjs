import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
// No HP setter, configuration shortcut or forged pair: deplete from the real
// 1000-HP transformed training match by walking and tapping each F1 slash.
function run(lastGuard){
 let s=create({training:true,allowWanKai:true,allowMode40J1Hp:true,allowJ1Guard:true,allowJ1GuardBreak:true});
 const go=(p1={},p2={})=>{const n=step(s,{p1,p2},{animation:s.tick%2===1});s=n.state;return n.receipt;};
 go();go({attack:true,jump:true});while(s.p1.phase!=="idle")go();const hits=[];
 for(let i=0;i<6000&&hits.length<35;i++){
   const delta=s.p2.x-s.p1.x,guard=lastGuard&&hits.length===34;let key={};
   if(s.p1Mode==="shikai"){
     if(delta>95)key.right=true;else if(delta<80)key.left=true;
     else if(s.p1.phase==="idle"&&s.p1.facing===1&&(guard?s.p2.defenseActive:s.p2Mode==="idle")&&!s.p1J)key.attack=true;
   }
   const r=go(key,guard?{down:true,left:true}:{});if(r.contact)hits.push(r);
 }
 assert.equal(hits.length,35);assert.deepEqual(hits.slice(-3).map(r=>[r.contact.hpBefore,r.contact.hpAfter,r.contact.hpLost]),[[40,10,30],[10,0,10],[0,0,0]]);
 assert(hits.slice(-2).every(r=>r.p2.alive&&r.contact.hitType===1&&r.freeze===3&&!r.events.some(e=>e.type==="ko")));
 return {last:hits.at(-1),go};
}
test("signed #952 10→0 and 0→0 both produce full basic hurt, Mode40 heals on the actual 60th non-hurt world",()=>{
 const {last,go}=run(false);assert.deepEqual([last.p2.mode,last.p2.frame,last.contact.effect.symbolId],["hurt",1033,519]);
 const tail=[];for(let i=0;i<160;i++){const r=go();tail.push(r);if(r.restore.patches.some(p=>p.key==="hp"&&p.seat==="p2"&&p.before===0&&p.after===1000))break;}
 assert.equal(tail.at(-1).p2.hp,1000);const ix=tail.findLastIndex(r=>r.worldRan&&r.restore.seats.p2.actionState===21);assert(ix>=0);assert.equal(tail.slice(ix+1).filter(r=>r.worldRan).length,60);
});
test("at zero, real transformed J into front defense pays stamina, not a hit splash or a phantom KO",()=>{
 const {last}=run(true);assert.deepEqual([last.contact.kind,last.contact.hpLost,last.p2.mode,last.contact.energyCost,last.contact.effect.symbolId],["block",0,"guard",6,571]);
});
