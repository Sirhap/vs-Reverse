import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice,stepStockRukiaNarutoPractice} from "../core/stock-rukia-naruto-practice.mjs";
import {resolveStockRukiaPracticeAirJContact} from "../core/stock-rukia-practice-air-j.mjs";
const setup=()=>{
 let state=createStockRukiaNarutoPractice({training:true,allowAirJump:true,allowAirJ:true,allowMode40J1Hp:true,allowGuard:true,allowJ1Guard:true,allowJ1GuardBreak:true,allowMode40DownUHp:true,allowDownU:true}),i=0;
 const rows=[];
 const tick=(p1={},p2={})=>{const x=stepStockRukiaNarutoPractice(state,{p1,p2},{animation:++i%2===0});state=x.state;rows.push(x.receipt);return x.receipt;};
 const until=(predicate,p1={},p2={})=>{for(let n=0;n<800;n++){if(predicate(state))return;tick(p1,p2);}throw Error("original state not reached");};
 const run=(n,p1={},p2={})=>{for(let j=0;j<n;j++)tick(p1,p2);};
 return {tick,until,run,rows,get state(){return state}};
};
test("normal Gigai F86 jump slash with original F87 contact and positive hity, real target recovery, no repeated air grant",()=>{
 const f=setup();f.until(s=>s.p2.x-s.p1.x<=32,{right:true});f.run(8);
 f.tick({jump:true});f.until(s=>s.p1.inAir&&s.p1.y<551);
 f.tick({attack:true});f.run(1);f.run(4,{jump:true});f.run(150);
 const hits=f.rows.filter(r=>r.airJContact);assert.equal(hits.length,1);
 const hit=hits[0].airJContact;
 assert.deepEqual([hit.hitVO.id,hit.sourceFrame,hit.hpLost,hit.hurtVelocity.x,hit.hurtVelocity.y,hit.targetQiDelta,hits[0].freeze],["tk",87,40,3,6,3.2,3]);assert(Math.abs(hit.ownerQiDelta-6.8)<1e-9);
 assert(f.rows.some(r=>r.p2.frame===1033));assert(f.rows.some(r=>r.events.some(e=>e.type==="land"&&e.frame===68)));
 assert.equal(f.rows.flatMap(r=>r.events).filter(e=>e.type==="air-j-request").length,1);
 assert.equal(f.state.p1Mode,"walk");assert.equal(f.state.p2Mode,"idle");assert.equal(f.state.p2Hp,1000);
 assert.equal(resolveStockRukiaPracticeAirJContact({attacker:{...hit.attacker,practice:true,phase:"air-j",bodyWarm:true,inAir:true},victim:{...hit.target},animationTick:true,opposingPair:true,counterContact:false}),null);
});
test("actual Air J positive source height and Type4 front/rear guard differ",()=>{
 for(const rear of [false,true]){
  const f=setup();f.until(s=>s.p2.x-s.p1.x<=32,{right:true});f.run(8);f.tick({jump:true});
  const hold={down:true,right:rear};f.until(s=>s.p1.inAir&&s.p2.frame===1018,{},hold);f.tick({attack:true},hold);f.run(70,{},hold);f.run(130);
  const hits=f.rows.filter(r=>r.airJContact);assert.equal(hits.length,1);const h=hits[0].airJContact;
  if(rear)assert.deepEqual([h.kind,h.hpLost,h.hurtVelocity.y,h.effect.symbolId],["hit",40,6,690]);
  else assert.deepEqual([h.kind,h.hpLost,h.energyBefore,h.energyAfter,h.effect.symbolId],["block",2,100,92,678]);
  assert.equal(f.state.p2Hp,1000);
 }
});

test("real original Air J breaks guard at four stamina after sixteen actual single J blocks",()=>{
 const f=setup(),hold={down:true};
 f.until(s=>s.p2.x-s.p1.x<=32,{right:true});f.run(8);
 f.until(s=>s.p2.frame===1018,{},hold);
 for(let j=1;j<=16;j++){
  f.until(s=>s.p1Mode==="walk",{},hold);const mark=f.rows.length;f.tick({attack:true},hold);
  f.until(s=>s.p1Mode==="walk",{},hold);
  const h=f.rows.slice(mark).find(r=>r.j1GuardContact)?.j1GuardContact;assert(h?.kind==="block"&&h.energyAfter===100-6*j);
 }
 f.tick({jump:true},hold);f.until(s=>s.p1.inAir&&s.p1.y<551,{},hold);
 f.tick({attack:true},hold);f.run(80,{},hold);f.run(160);
 const hit=f.rows.findLast(r=>r.airJContact)?.airJContact;
 assert.deepEqual([hit.kind,hit.hpLost,hit.energyBefore,hit.energyAfter,hit.effect.symbolId,hit.breakFx.symbolId],["break",6,4,0,678,679]);
 assert.equal(f.state.p2Hp,1000);
});
test("after thirty-three actual original captures, Air J signed living target can be hit at ten HP",()=>{
 const f=setup();let count=0;
 for(let i=0;i<3500&&count<33;i++)if(f.tick(i<82?{right:true}:i===82?{}:{down:true,skill:true}).downUContact)count++;
 assert.equal(count,33);assert.equal(f.state.p2Hp,10);
 f.until(s=>s.p1Mode==="walk"&&s.p2Mode==="idle");f.tick({jump:true});
 f.until(s=>s.p1.inAir&&s.p1.y<551);f.tick({attack:true});f.run(80);
 const h=f.rows.findLast(r=>r.airJContact)?.airJContact;
 assert.deepEqual([h.hpBefore,h.hpAfter,h.hpLost,h.hitVO.power],[10,0,10,40]);
 f.run(180);assert.equal(f.state.p2Hp,1000);
});
