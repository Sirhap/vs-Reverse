import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {pollStockRukiaWanKai,stepStockRukiaWanKai} from "../core/stock-rukia-wankai.mjs";
import {acceptStockRukiaShikaiHandoff,acceptStockRukiaShikaiJumpLanding,isStockRukiaShikaiHost,stepStockRukiaShikaiHost} from "../core/stock-rukia-shikai-host.mjs";
import {enterStockRukiaShikaiEdgeFall as edge,enterStockRukiaShikaiJump as enter,stepStockRukiaShikaiJump as step,readStockRukiaShikaiJumpBody as body,isStockRukiaShikaiJump as is} from "../core/stock-rukia-shikai-jump.mjs";
import {spawnStockRukiaShikaiBullet,stepStockRukiaShikaiBullet,resolveStockRukiaShikaiBullet} from "../core/stock-rukia-shikai-ground-u.mjs";
import {pollStockRukiaShikaiJ1,stepStockRukiaShikaiJ1} from "../core/stock-rukia-shikai-j1.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";
function host(x=400,y=570,facing=1){
 const old=createStockRukiaWalk({x,y,facing});assert(!enter(old,{jump:true}));let w=pollStockRukiaWanKai(old,{attack:true,jump:true},{qi:300}).motion.state;
 while(w.frame!==1097)w=stepStockRukiaWanKai(w,{animation:true}).state;
 let s=acceptStockRukiaShikaiHandoff(w).state;while(s.phase==="opening"){if(s.casterOnly)assert(!enter(s,{jump:true}));s=stepStockRukiaShikaiHost(s,{animation:true}).state;}return s;
}
const run=(h,held)=>{const rows=[];let s=h;for(let i=1;i<220;i++){
 const q=i===1?enter(s,held(i,s),{animation:false}):step(s,held(i,s),{animation:!(i%2)});
 assert(q);s=q.state;rows[i]={s,e:q.receipt.events};if(isStockRukiaShikaiHost(s))return rows;}throw Error("never landed");};
test("genuine transformed host only; neutral jump original delay/physics, no fake fall cel on descent and idle result owns same formed fighter",()=>{
 for(const face of [-1,1]){
  const h=host(430,570,face);assert(!enter({...h},{jump:true}));assert(!acceptStockRukiaShikaiJumpLanding({...h}));assert(!enter(h,{jump:true,attack:true}));
  for(const opts of [{enabled:false},{paused:true},{worldRan:false},{preempted:true}])assert(!enter(h,{jump:true},opts));
  const t=run(h,i=>({jump:i===1})),ss=t.slice(1).map(v=>v.s),e=t.flatMap(v=>v.e);
  assert.deepEqual([t[1].s.frame,t[2].s.frame,t[4].s.frame,t[4].s.vecY,t[5].s.y],[53,53,58,-15,562.5]);
  assert.deepEqual([t[24].s.frame,t[24].s.jumpRegrantDelay,t[34].s.frame,t[34].s.phase],[63,5,63,"descent"]);
  assert.equal(Math.min(...ss.map(s=>s.y)),453.75);assert.equal(ss.some(s=>s.frame===68),false);
  assert.deepEqual(e.map(e=>[e.type,e.frame,e.effectId,e.soundId]),[["shikai-jump-request",53,undefined,undefined],["shikai-jump-launch",58,181,7],["shikai-jump-land",73,196,17],["shikai-jump-idle",1,undefined,undefined]]);
  assert.deepEqual([t[1].s.bodyWarm,t[2].s.bodyWarm,t[4].s.bodyWarm,t[5].s.bodyWarm,t[6].s.bodyWarm],[false,true,false,false,true]);assert(!body({...t[6].s}));
  assert(body(t[6].s).height>44&&body(t[6].s).y===t[6].s.y-44.5);assert.equal(step(t[6].s,{jump:true},{paused:true,animation:true}).state,t[6].s);
  const ret=ss.at(-1);assert(!is(ret)&&isStockRukiaShikaiHost(ret));assert.deepEqual([ret.idleChildFrame,ret.actorSymbol,ret.y,ret.facing],[3,952,570,face]);
  assert.equal(enter(ret,{jump:true}).state.bodyWarm,true);assert.throws(()=>step({...t[6].s}));
 }
});
test("real held K spends at most twice and original air steering moves 4.5 per world without flipping facing",()=>{
 const t=run(host(400,570,1),(i)=>({jump:i<=60,left:i===9})),ss=t.slice(1).map(v=>v.s),e=t.flatMap(v=>v.e);
 assert.equal(t[9].s.x,395.5);assert.equal(t[9].s.facing,1);
 assert.deepEqual(e.filter(e=>e.soundId).map(e=>[e.effectId,e.soundId]),[[181,7],[172,7],[196,17]]);
 const air=t.findIndex(v=>v?.e.some(e=>e.type==="shikai-air-jump"));assert(air>=35);assert.equal(t[air].s.jumpTimes,0);
 assert(Math.min(...ss.map(s=>s.y))<350);assert.equal(ss.at(-1).y,570);
});
test("S+K main floor refused, authentic roof drop uses animated #537 and can land without an extra takeoff",()=>{
 assert(!enter(host(),{jump:true,down:true}));
 const floor=stage.floors[0],t=run(host(120,floor.y),i=>({jump:i===1,down:i===1})),ss=t.slice(1).map(v=>v.s);
 assert.deepEqual([ss[0].frame,ss[0].childFrame,ss[0].jumpTimes],[68,2,0]);assert(ss.filter(s=>s.frame===68).some(s=>s.childFrame>=4));
 assert.deepEqual(t.flatMap(v=>v.e).filter(e=>e.soundId).map(e=>e.soundId),[17]);assert.equal(ss.at(-1).y,570);
});
test("walking off the real roof preserves the paid last ground velocity, then enters true F68/#537 and lands",()=>{
 const floor=stage.floors[0];let s=host(floor.xTo-4,floor.y);assert(!edge({...s},{}));const e=[];
 let n;for(let i=0;i<6;i++){
   n=edge(s,{right:true});if(n)break;s=stepStockRukiaShikaiHost(s,{right:true,animation:true}).state;
 }
 assert(n);assert.equal(n.state.frame,68);assert.equal(n.state.phase,"fall");assert.equal(n.state.vecX,0);
 assert(n.state.y>floor.y);assert.equal(n.state.x,s.x+9); // 4.5 old velocity + 4.5 airMove
 assert.equal(n.state.childFrame,2);e.push(...n.receipt.events);s=n.state;const children=new Set();
 for(let i=0;i<100&&!isStockRukiaShikaiHost(s);i++){
   const q=step(s,{},{animation:!(i%2)});s=q.state;e.push(...q.receipt.events);if(s.frame===68)children.add(s.childFrame);
 }
 assert.equal(children.size,6);assert.deepEqual(e.map(v=>v.type),["shikai-edge-fall","shikai-jump-land","shikai-jump-idle"]);
 assert.equal(s.frame,1);assert.equal(s.actorSymbol,952);assert.equal(s.y,stage.playerBottom);
});
test("outer F3 airborne J source timing, paid velocity, single airborne grant, and authentic fall/land",()=>{
 const t=run(host(400,570,1),(i,s)=>({jump:i===1,attack:i>=5&&s.inAir===true}));
 const states=t.slice(1).map(v=>v.s),events=t.flatMap(v=>v.e);
 const a=states.filter(s=>s.phase==="air-j");
 assert(a.some(s=>s.frame===91)&&a.every(s=>s.airHitTimes===0&&s.jumpTimes===0));
 assert.deepEqual(events.filter(e=>e.type==="shikai-air-j-swing").map(e=>[e.frame,e.soundId]),[[88,142],[90,72]]);
 assert.equal(a.find(s=>s.frame===90).vecX,13.5);
 assert.equal(a.find(s=>s.frame===95)?.actionState,40);
 assert.equal(events.filter(e=>e.type==="shikai-air-j").length,1);
 assert(events.some(e=>e.type==="shikai-jump-land"));
 assert.equal(states.at(-1).actorSymbol,952);
});
test("an aerial J fired near the high point finishes at F100 to F68; held J cannot re-fire before real floor touch",()=>{
 const t=run(host(400,570,1),(i,s)=>({jump:i===1,attack:i>=32&&s.inAir===true}));
 const states=t.slice(1).map(v=>v.s),events=t.flatMap(v=>v.e);
 assert(states.some(s=>s.phase==="air-j"&&s.frame===99));
 assert(events.some(e=>e.type==="shikai-air-j-fall"&&e.frame===68&&e.callbackFrame===100));
 assert.equal(events.filter(e=>e.type==="shikai-air-j").length,1);
 assert(events.some(e=>e.type==="shikai-jump-land"));
});

test("original airborne U F112 gravity hold, F122 diagonal fire and rebound, single-use birth, and actual floor detonation",()=>{
 for(const facing of [1,-1]){
  const t=run(host(400,570,facing),(i,s)=>({jump:i===1,skill:i>=32&&s.inAir===true}));
  const states=t.slice(1).map(v=>v.s),events=t.flatMap(v=>v.e);
  const hold=states.find(s=>s.phase==="air-u"&&s.frame===112),fire=states.find(s=>s.phase==="air-u"&&s.frame===122);
  assert.deepEqual([hold.isApplyG,hold.vecY,fire.isApplyG,fire.vecX,fire.vecY,fire.dampingX,fire.dampingY],[false,1,true,-5*facing,-5,.2,.2]);
  assert.deepEqual(events.filter(e=>e.type==="shikai-air-u-swing").map(e=>[e.frame,e.soundId]),[[113,558],[121,563]]);
  const birth=events.find(e=>e.type==="shikai-u-fire");assert(birth.air&&birth.symbol===586);
  assert(!spawnStockRukiaShikaiBullet({...birth},1));let b=spawnStockRukiaShikaiBullet(birth,1);assert(!spawnStockRukiaShikaiBullet(birth,2));
  assert.deepEqual([b.x,b.y,b.speed,b.speedY,b.holdFrame],[fire.x+60.75*facing-.55,fire.y-69.1,10,10,3600]);
  let q=stepStockRukiaShikaiBullet(b);assert.deepEqual([q.bullet.x,q.bullet.y,q.bullet.speed,q.bullet.speedY],[b.x+5*facing,b.y+5,11,11]);b=q.bullet;
  while(b&&b.hittable){q=stepStockRukiaShikaiBullet(b,{animation:false});b=q.bullet;}
  assert(q.event==="floor"&&q.y>570&&b.frame===10);assert(events.some(e=>e.type==="shikai-air-u-fall"&&e.callbackFrame===138));
  assert(events.filter(e=>e.type==="shikai-air-u").length===1);
 }
});
test("the prior airborne slash admits original U only after its F95 grant while still in the air",()=>{
 const t=run(host(400,570,1),(i,s)=>({jump:i===1,attack:i===32,skill:s.phase==="air-j"}));
 const events=t.flatMap(v=>v.e);const u=events.find(e=>e.type==="shikai-air-u");
 assert(u?.fromAirJ===true);assert(events.some(e=>e.type==="shikai-u-fire"&&e.frame===122));
 assert.equal(t.slice(1).find(s=>s.e.some(e=>e.type==="shikai-air-u")).s.frame,111);
});

test("original #952 landed attack grant crosses into its own F151 slash before F78 idle",()=>{
 const t=run(host(400,570,1),i=>({jump:i===1})),land=t.slice(1).filter(x=>x.s.phase==="landing");
 const early=land.find(x=>!x.s.landingAttackGranted).s,g=land.find(x=>x.s.landingAttackGranted).s;
 assert.equal(early.frame,74);assert.equal(g.frame,75);const j={attack:true};
 assert(!pollStockRukiaShikaiJ1(early,j));assert(!pollStockRukiaShikaiJ1({...g},j));assert(!pollStockRukiaShikaiJ1(g,j,{enabled:false}));assert(!pollStockRukiaShikaiJ1(g,j,{worldRan:false}));
 const hit=pollStockRukiaShikaiJ1(g,j);assert(hit);assert.equal(hit.state.frame,151);assert.equal(hit.state.actorSymbol,952);assert.equal(hit.state.y,570);assert.equal(hit.receipt.events[0].grantFrame,g.frame);assert.equal(hit.receipt.events[0].from,"landing");
 let a=hit.state;const e=[];while(a.phase==="shikai-j1"){const q=stepStockRukiaShikaiJ1(a,{animation:true});a=q.state;e.push(...q.receipt.events);}
 assert(e.some(x=>x.type==="swing"&&x.frame===154&&x.soundId===72));assert.equal(a.frame,171);
});
