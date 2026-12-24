import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";

function practice(){
 let s=create({training:true,allowWanKai:true,allowSuperBisha:true,allowGroundBisha:true,allowDash:true,allowGuard:true,allowJ1Guard:true});
 const go=(a={},b={})=>{const r=step(s,{p1:a,p2:b},{animation:s.tick%2===1});s=r.state;return r.receipt;};
 const until=(f,a={},b={})=>{for(let n=0;n<1200;n++){if(f(s))return;go(a,b);}assert.fail("unreachable original state");};
 go({attack:true,jump:true});until(s=>s.p1.phase==="idle");until(s=>s.p1Qi===300);
 return {go,until,get s(){return s;}};
}

for(const yellow of [true,false])test(`Original #952 ${yellow?"super":"normal"} steel receives a real #737 fist once, not ordinary hurt`,()=>{
 const q=practice(),{go,until}=q;
 until(s=>s.p2.x-s.p1.x<=25,{right:true});go();go();
 const dir=yellow?"up":"down",mode=yellow?"shikai-upper-bisha":"shikai-super-bisha";
 go({[dir]:true,super:true});
 until(s=>s.p1.steel&&s.p1.bodyWarm&&!s.p1.casterOnly);
 assert.equal(q.s.p1Mode,mode);
 go({},{attack:true});
 let received,rows=[];
 for(let i=0;i<160;i++){const r=go();rows.push(r);if(r.shikaiSteelContact){assert(!received);received=r;}}
 assert(received);const c=received.shikaiSteelContact;
 assert.deepEqual([c.kind,c.superSteel,c.sourceActor,c.targetActor,c.sourceFrame,c.hpAfter,c.energyAfter,c.effect.soundId,received.freeze,received.p1.hitGap],
  ["steel",yellow,737,952,132,yellow?994:987,yellow?96:92,31,24,4]);
 assert.equal(received.p1.mode,mode);assert.equal(c.hpLost,yellow?6:13);assert.equal(c.victimQiGain,1.6);assert.equal(c.attackerQiGain,3.4);
 assert.equal(rows.filter(r=>r.freeze===24&&r.shikaiSteelContact).length,1);
 const start=rows.indexOf(received);assert(rows.slice(start,start+24).every(r=>r.p1.frame===received.p1.frame&&r.p1.hitGap===4));
 assert(rows.slice(start+24).some(r=>r.p1.mode===mode&&r.p1.hitGap===0));
 assert(!rows.some(r=>r.p1.frame===950));assert.equal(q.s.p1.actorSymbol,952);
});

test("Caster-only and far incoming fists must not create a steel receipt",()=>{
 const q=practice(),{go,until}=q;
 go({up:true,super:true});until(s=>s.p1.casterOnly);
 go({},{attack:true});until(s=>s.p1.steel&&s.p1.bodyWarm);assert.equal(q.s.p2Mode,"idle");
 go();go({},{attack:true});for(let i=0;i<120;i++){const r=go();assert(!r.shikaiSteelContact);}
 assert.equal(q.s.p1Hp,1000);
});
