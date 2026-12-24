import assert from "node:assert/strict";
import test from "node:test";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";

for(const transformed of [false,true])test("Naruto can hit the living Mode40 "+(transformed?"Shikai":"Gigai")+" at 20 and 0 HP, then recovery waits 60 live callbacks",()=>{
 let s=create({training:true,allowWanKai:true,allowJ1Guard:true,allowGuard:true,allowDash:true}),hits=[],rows=[];
 function go(p1={},p2={}){const n=step(s,{p1,p2},{animation:s.tick%2===1});s=n.state;rows.push(n.receipt);if(n.receipt.contact)hits.push(n.receipt);return n.receipt;}
 if(transformed){go({jump:true,attack:true});for(let i=0;i<350&&s.p1.phase!=="idle";i++)go();assert.equal(s.p1.actorSymbol,952);}
 let idleTicks=0;for(let i=0;i<3000&&hits.length<51;i++){
   const gap=s.p2.x-s.p1.x,walk=Math.abs(gap)>38,free=transformed?s.p1.phase==="idle":s.p1Mode==="walk"&&s.p1.pose==="idle";
   idleTicks=!walk&&free&&s.p2Mode==="idle"&&!s.freeze?idleTicks+1:0;
   go(walk?{[gap>0?"right":"left"]:true}:{},idleTicks>2&&idleTicks%2?{attack:true}:{});
 }
 assert.equal(hits.length,51);
 assert.deepEqual(hits.map(x=>x.p1.hp),Array.from({length:51},(_,i)=>Math.max(0,1000-20*(i+1))));
 const last=hits.slice(-2);assert.deepEqual(last.map(x=>[x.contact.hpBefore,x.contact.hpAfter,x.contact.hpLost,x.p1.frame,x.freeze]),[[20,0,20,transformed?950:854,3],[0,0,0,transformed?950:854,3]]);
 assert(last.every(x=>x.contact.effect.symbolId===662&&x.contact.effect.soundId===3&&x.p2.hp===1000));
 const lastContactState=s;
 let healed;for(let i=0;i<150&&!healed;i++){const r=go();if(r.restore.patches.some(p=>p.seat==="p1"&&p.key==="hp"&&p.before===0&&p.after===1000))healed=r;}
 assert(healed);const tail=rows.slice(rows.indexOf(last[1]));const hurt=tail.findLastIndex(r=>r.restore.seats.p1.actionState===21&&r.worldRan);assert(hurt>=0);assert.equal(tail.slice(hurt+1).filter(r=>r.worldRan).length,60);
 if(!transformed){
   // Fork the genuine final hit, not a synthetic zero-HP state: J+K is
   // legal after getting up and before the native recovery timer expires.
   let guarded=lastContactState;
   const guardTick=(p1={},p2={})=>{const n=step(guarded,{p1,p2},{animation:guarded.tick%2===1});guarded=n.state;return n.receipt;};
   for(let i=0;i<70&&guarded.p1Mode!=="walk";i++)guardTick();
   for(let i=0;i<20&&guarded.p2.x-guarded.p1.x>38;i++)guardTick({right:true});
   guardTick();for(let i=0;i<10;i++)guardTick({down:true});
   assert.equal(guarded.p1Hp,0);assert.equal(guarded.p1.frame,833);
   guardTick({down:true},{attack:true});
   let guardHit;for(let i=0;i<25&&!guardHit;i++){const r=guardTick({down:true});if(r.contact)guardHit=r;}
   assert(guardHit,"held front guard at zero HP must still receive a block without KO");
   assert.deepEqual([guardHit.contact.kind,guardHit.contact.hpBefore,guardHit.contact.hpAfter,guardHit.contact.hpLost,guardHit.p1.energy],["block",0,0,0,96]);
   for(let i=0;i<120&&(guarded.p1Hp!==1000||guarded.p2Mode!=="idle"||guarded.p1.defenseHiting);i++)guardTick({down:true});
   assert.equal(guarded.p1Hp,1000);assert.equal(guarded.p1Mode,"guard");
   guardTick({down:true},{attack:true});guardHit=null;
   for(let i=0;i<25&&!guardHit;i++){const r=guardTick({down:true});if(r.contact)guardHit=r;}
   assert(guardHit,"guard must use HP restored while the same guard pose is held");
   assert.deepEqual([guardHit.contact.hpBefore,guardHit.contact.hpAfter],[1000,999]);
   let branch=lastContactState;
   const tick=(p1={})=>{const n=step(branch,{p1},{animation:branch.tick%2===1});branch=n.state;return n.receipt;};
   for(let i=0;i<50&&branch.p1Mode!=="walk";i++)tick();
   assert.equal(branch.p1Hp,0);assert.equal(branch.p1Qi,300);
   const start=tick({attack:true,jump:true});assert.equal(start.p1.hp,0);assert.equal(start.p1.mode,"wankai");
   assert(start.events.some(e=>e.type==="wankai-request"&&e.frame===1077&&e.qiBefore===300&&e.qiAfter===0));
   for(let i=0;i<250&&branch.p1.actorSymbol!==952;i++)tick();
   assert.equal(branch.p1.actorSymbol,952);assert.equal(branch.p1Hp,0);
 }
});
