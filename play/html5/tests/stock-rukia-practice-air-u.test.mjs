import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
import {isStockRukiaPracticeAirUContact as signed} from "../core/stock-rukia-practice-air-u.mjs";
function setup(){
 let s=create({training:true,allowAirJump:true,allowAirJ:true,allowAirU:true,allowUpJ:true,allowGroundU:true,allowMode40J1Hp:true,allowDownU:true,allowMode40DownUHp:true,allowGuard:true,allowJ1Guard:true,allowJ1GuardBreak:true}),i=0;
 const rows=[],tick=(p1={},p2={})=>{const r=step(s,{p1,p2},{animation:++i%2===0});s=r.state;rows.push(r.receipt);return r.receipt;};
 const until=(predicate,p1={},p2={})=>{for(let n=0;n<900;n++){if(predicate(s))return;tick(p1,p2);}throw Error("source action not reached");};
 const run=(n,p1={},p2={})=>{for(let j=0;j<n;j++)tick(p1,p2);};
 const approach=gap=>{until(x=>x.p2.x-x.p1.x<=gap,{right:true});run(8);};
 return {tick,until,run,approach,rows,get state(){return s}};
}
test("Air U normal K: own tz hit, original +6 heavy floor without fake flight, exact source Qi",()=>{
 const f=setup();f.approach(102);f.tick({jump:true});f.until(s=>s.p1.inAir&&s.p1.y<551);f.tick({skill:true});f.run(260);
 const row=f.rows.find(r=>r.airUContact),h=row.airUContact;
 assert.deepEqual([h.sourceFrame,h.victimFrame,h.hitVO.id,h.rawDamage,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y,h.ownerQiDelta,h.targetQiDelta,row.freeze],[116,1,"tz",120,1000,880,6,6,15,9.6,24]);
 assert(signed(h)&&!signed({...h}));assert.deepEqual(f.rows.flatMap(r=>r.events.filter(e=>e.chain==="air-u"&&e.type==="heavy-floor")).map(e=>e.effects.map(x=>x.symbol)),[[280,246]]);
 assert(f.rows.some(r=>r.p2.frame===1070)&&f.rows.some(r=>r.p2.frame===1079));assert.equal(f.state.p2Hp,1000);
});
test("F317 original cancel hits same airborne hurt actor; F316 release and F324 late do not substitute a normal air skill",()=>{
 for(const grant of [316,317,324]){
  const f=setup();f.approach(35);f.tick({up:true,attack:true});
  f.until(s=>s.p1Mode==="up-j"&&s.p1.frame===grant);
  f.tick({skill:true});f.run(1);f.run(400);
  const req=f.rows.flatMap(r=>r.events).find(e=>e.type==="air-u-request"),h=f.rows.find(r=>r.airUContact)?.airUContact;
  if(grant!==317){assert(!req&&!h);continue;}
  assert.deepEqual([req.from,req.grantFrame,h.hpBefore,h.hpAfter,h.victimFrame,h.hurtVelocity.y],["up-j",317,880,760,1040,6]);assert(f.rows.some(r=>r.p2.frame===1070));assert.equal(f.state.p2Hp,1000);
 }
});
test("Air U true Type5 guard and rear direction, exact original cost and heavy-down distinction",()=>{
 for(const rear of [false,true]){
  const f=setup();f.approach(102);f.tick({jump:true});const hold={down:true,right:rear};
  f.until(s=>s.p1.inAir&&s.p2.frame===1018,{},hold);f.tick({skill:true},hold);f.run(220,{},hold);f.run(160);
  const r=f.rows.find(r=>r.airUContact),h=r.airUContact;
  if(rear){assert.deepEqual([h.kind,h.hpLost,h.effect.symbolId],["hit",120,679]);assert(f.rows.some(r=>r.events.some(e=>e.chain==="air-u"&&e.type==="heavy-floor")));}
  else{assert.deepEqual([h.kind,h.hpLost,h.energyBefore,h.energyAfter,h.effect.symbolId,r.freeze],["block",6,100,76,663,24]);assert(!f.rows.some(r=>r.events.some(e=>e.chain==="air-u"&&e.type==="heavy-floor")));}
 }
});
test("Air U source twenty-four stamina threshold and living-zero HP from independent actual attacks",()=>{
 const f=setup(),guard={down:true};f.approach(32);f.until(s=>s.p2.frame===1018,{},guard);
 for(let j=1;j<=13;j++){f.until(s=>s.p1Mode==="walk",{},guard);const mark=f.rows.length;f.tick({attack:true},guard);f.until(s=>s.p1Mode==="walk",{},guard);assert.equal(f.rows.slice(mark).find(r=>r.j1GuardContact).j1GuardContact.energyAfter,100-j*6);}
 f.tick({jump:true},guard);f.until(s=>s.p1.inAir&&s.p1.y<551,{},guard);f.tick({skill:true},guard);f.run(220,{},guard);f.run(160);
 const b=f.rows.find(r=>r.airUContact),h=b.airUContact;assert.deepEqual([h.kind,h.hpLost,h.energyBefore,h.energyAfter,h.effect.symbolId,h.breakFx.symbolId,b.freeze],["break",18,23.6,0,663,679,30]);
 const low=setup();let count=0;for(let n=0;n<3500&&count<33;n++)if(low.tick(n<82?{right:true}:n===82?{}:{down:true,skill:true}).downUContact)count++;
 assert.equal(count,33);assert.equal(low.state.p2Hp,10);low.until(s=>s.p1Mode==="walk"&&s.p2Mode==="idle");low.tick({jump:true});low.until(s=>s.p1.inAir&&s.p1.y<551);low.tick({skill:true});low.run(280);
 const z=low.rows.find(r=>r.airUContact)?.airUContact;assert.deepEqual([z.hpBefore,z.hpAfter,z.hpLost,z.rawDamage],[10,0,10,120]);assert.equal(low.state.p2Hp,1000);
});
