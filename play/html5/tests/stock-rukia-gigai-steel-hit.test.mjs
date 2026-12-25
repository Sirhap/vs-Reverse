import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
function practice(){
 let s=create({training:true,allowWanKai:true,allowSuperBisha:true,allowGroundBisha:true,allowDash:true,allowGuard:true,allowJ1Guard:true});
 const go=(a={},b={})=>{const r=step(s,{p1:a,p2:b},{animation:s.tick%2===1});s=r.state;return r.receipt;};
 const until=(fn,a={})=>{for(let n=0;n<1400;n++){if(fn(s))return;go(a);}assert.fail("unreachable state");};until(s=>s.p1Qi===300);return {go,until,get s(){return s;}};
}
test("Original #499 F768 yellow steel: live Naruto fist queued before caster-only, original 6HP/4 energy, 24 pause",()=>{
 const q=practice(),{go,until}=q;until(s=>s.p2.x-s.p1.x<=28,{right:true});go();go();
 go({down:true,super:true});assert.equal(q.s.p1.frame,726);go({},{attack:true});assert.equal(q.s.p2Mode,"j1");
 let c;const rows=[],frozen=[];
 for(let i=0;i<210;i++){const r=go();rows.push(r);if(q.s.p1.casterOnly)frozen.push(q.s.p2.frame);if(r.gigaiSteelContact){assert(!c);c=r;}}
 assert(c);const h=c.gigaiSteelContact;
 assert.deepEqual([h.targetActor,h.sourceFrame,h.victimFrame,h.hpAfter,h.energyAfter,h.effect.soundId,c.freeze,c.p1.hitGap],[499,132,768,994,96,31,24,4]);
 assert(frozen.length>50&&new Set(frozen).size===1&&frozen[0]===131);
 const at=rows.indexOf(c);assert(rows.slice(at,at+24).every(x=>x.p1.frame===768&&x.p1.hitGap===4));assert(rows.slice(at+24).some(x=>x.p1.mode==="super-bisha"&&x.p1.hitGap===0));
 until(s=>s.p1Mode==="walk"&&s.p1.pose==="idle"&&s.p2Mode==="idle");
});
test("A late opposing punch cannot enter caster-only world",()=>{
 const q=practice(),{go,until}=q;go({down:true,super:true});until(s=>s.p1.casterOnly);go({},{attack:true});until(s=>s.p1.steel&&s.p1.bodyWarm);assert.equal(q.s.p2Mode,"idle");
});
