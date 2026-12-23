import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
function game(){
 let s=create({training:true,allowAirBisha:true,allowGroundBisha:true,allowUpJ:true,allowDownU:true,allowMode40DownUHp:true});const rows=[];
 const go=(p1={})=>{const r=step(s,{p1},{animation:s.tick%2===1});s=r.state;rows.push(r.receipt);return r.receipt;};
 const until=(f,p={},limit=3800)=>{for(let n=0;n<limit;n++){const r=go(p);if(f(r))return r;}throw Error("wait "+JSON.stringify([s.p1Mode,s.p1.frame,s.p2Mode,s.p2.frame]));};
 const walk=n=>{for(let i=0;i<n;i++)go({right:true});for(let i=0;i<12;i++)go();};
 const cast=kind=>{const k=kind==="jump";go(k?{jump:true}:{up:true,attack:true});until(r=>r.p1.frame===(k?53:317));
   return go({super:true,attack:!k,up:!k});};
 return {go,until,rows,walk,cast};
}
for(const kind of ["jump","up-j"])test(kind+": held I authorizes only native launch/grant; freezes victim and actual restore; heavy floor instead of bounce",()=>{
 const q=game();q.walk(60);const enter=q.cast(kind),e=enter.events.find(e=>e.type==="air-bisha-request");
 assert.deepEqual([e.from,e.grantFrame,e.qiBefore,e.qiAfter],[kind,kind==="jump"?53:317,300,200]);
 const r=q.until(r=>r.airBishaContact);assert.equal(r.contact.hpLost,240);assert.equal(r.freeze,24);assert.equal(r.p2.phase,"beaten");
 const pause=q.rows.filter(r=>r.events.some(e=>e.type==="air-bisha-start")||r.p1.mode==="air-bisha"&&!r.worldRan&&r.p1.frame<678);
 const same=pause[0].p2;for(const z of pause){assert.deepEqual(z.p2,same);}
 assert.equal(q.rows.filter(r=>r.p1.mode==="air-bisha"&&!r.worldRan&&r.p1.frame<=678).length,82);
 q.until(r=>r.p2.mode==="idle"&&r.p1.mode==="walk");
 const all=q.rows.flatMap(r=>r.events);assert.deepEqual(all.filter(e=>e.chain==="air-bisha"&&e.sound).map(e=>e.sound),[284,8,285,82]);
 assert.equal(all.filter(e=>e.type==="heavy-floor").length,1);assert(!all.some(e=>e.type==="low-floor"||e.type==="normal-floor"));assert(all.some(e=>e.type==="land"&&e.chain==="air-bisha"));
});
test("authentic 10HP K+I takes only ten, stays alive, original hurt delay writes 1000 after 60 running callbacks",()=>{
 const q=game();q.walk(72);let n=0;q.until(r=>{if(r.downUContact)n++;return n===33;},{down:true,skill:true});
 q.until(r=>r.p1.mode==="walk"&&r.p2.mode==="idle");q.cast("jump");const r=q.until(r=>r.airBishaContact);
 assert.deepEqual([r.contact.hpBefore,r.contact.hpAfter,r.contact.hpLost,r.p2.alive,r.airBishaContact.targetQiDelta],[10,0,10,true,19.2]);
 q.until(r=>r.restore.patches.some(p=>p.key==="hp"&&p.seat==="p2"&&p.after===1000));
 const last=q.rows.findLastIndex(r=>r.worldRan&&r.restore.seats.p2.actionState===22);assert.equal(q.rows.slice(last+1).filter(r=>r.worldRan).length,60);
});
