// Source-only Node callback exercise; renderer/decoder methods mocked for map
// admission, but the map manifest and local media bytes use actual pinned SHA.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {decodeOriginalArcadeMission,createStockSingleArcade} from "../core/stock-arcade-mission.mjs";
import {loadOriginalMode40MuyecunPack} from "../core/original-mode40-muyecun-resources.mjs";
import * as level from "../core/stock-arcade-level1-neutral.mjs";
import * as dash from "../core/stock-ground-dash.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {markStockStaminaRecovery,stepSteelStamina} from "../core/stock-naruto-zhao3-counter.mjs";
import {ownsStockArcadeCpuGroundDash} from "../core/stock-cpu-ground-dash.mjs";

const assets=new URL("../assets/",import.meta.url);
const catalog=await decodeOriginalArcadeMission(new Uint8Array(await readFile(new URL("stock-arcade/mission.json",assets))));
assert(catalog);
async function signedStage(){
 const allow=new Set(["muyecun/stage.json","muyecun/bg.png","muyecun/map.png","liuhunjie/village.mp3"].map(p=>new URL(p,assets).href));
 const before=new Map(["fetch","location","createImageBitmap","OfflineAudioContext"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  globalThis.location={origin:assets.origin};
  globalThis.fetch=async url=>{assert(allow.has(url.href));const data=await readFile(url),mime=url.pathname.endsWith(".json")?"application/json":url.pathname.endsWith(".png")?"image/png":"audio/mpeg";const r=new Response(data,{headers:{"content-type":mime}});Object.defineProperty(r,"url",{value:url.href});return r;};
  globalThis.createImageBitmap=async blob=>{const p=Buffer.from(await blob.arrayBuffer());return {width:p.readUInt32BE(16),height:p.readUInt32BE(20),close(){}};};
  globalThis.OfflineAudioContext=class {async decodeAudioData(){return {sampleRate:22050,numberOfChannels:2,length:661248};}};
  const map=await loadOriginalMode40MuyecunPack({id:"muyecun"});assert(map);return map;
 }finally{for(const [k,d] of before)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
}
const map=await signedStage();
const mission=(aiLevel=6,roll=0)=>createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon",aiLevel,keyMode:1},()=>roll);
const m=mission(),camera={zoom:1,targetRect:{x:0,y:0,width:800,height:600}};
function world(run=m,{distance=263,energy=100,frame=2}={}){
 const actor=(id,slot,x,facing)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),renderX:x,renderY:570,qi:0,energy,energyMax:100,energyCooldown:0,energyOverLoad:false,isTouchBottom:true});
 return {mode:20,arcadeMission:run,stage:map.stage,phase:"battle",animation:true,freeze:0,contacts:[],tick:frame,outerTick:frame,p1:actor("ichigo","p1",374.1,1),p2:actor("naruto","p2",374.1+distance,-1),camera};
}
const make=opts=>(level.createArcadeFirstStageContact??level.createArcadeLevelOneFirstContact)(opts);
function create(run=m,rolls={},worldOpts={}){
 let i=0;const cpu=make({mission:run,map,rng:()=>rolls[i++]??.95}),w=world(run,worldOpts);
 cpu.afterWorld(w,{tick:1},true);return {cpu,w};
}
const threshold=(cpu,id)=>cpu.read().decision?.draws.find(d=>d.id===id)?.threshold;
test("actual Naruto signed mission levels use original column; strict 6 dash boundary and J not suppressed",()=>{
 for(let n=2;n<=6;n++){
  const {cpu}=create(mission(n));assert.equal(cpu.read().level,n);
  assert.equal(threshold(cpu,"attack"),[1,4,6,8,10][n-2]);assert.equal(threshold(cpu,"dash"),[1,2,5,7,9][n-2]);
  assert.equal(threshold(cpu,"jump"),0);assert.deepEqual(cpu.next({enabled:true}),{left:true,right:false,attack:false});
 }
 const {cpu}=create(m,{0:.89999});assert.equal(cpu.next({enabled:true}).dash,true);
 for(const opt of [{distance:200},{energy:39.99}])assert(!create(m,{0:0},opt).cpu.next({enabled:true}).dash);
 assert(!create(m,{0:.9}).cpu.next({enabled:true}).dash);
 assert(create(m,{1:.9999},{distance:30}).cpu.next({enabled:true}).attack);
});
test("authentic source dash command spends once, advances F35/44/49 and resumes the same original CPU",()=>{
 const {cpu,w}=create(m,{0:.1});assert.equal(level.ownsArcadeFirstStageContact(cpu,m,map),true);
 assert.equal(level.ownsArcadeFirstStageContact(undefined,undefined,undefined),false);
 const step=(a,input,animation)=>dash.stepStockArcadeNarutoGroundDash?.(a,w.p1,input,{mode:20,arcadeMission:m,stage:map.stage,camera,animation,tick:3,actionEnabled:true},{mission:m,map});
 let n=step(w.p2,cpu.next({enabled:true}),false);
 assert.equal(n?.dash.frame,34);assert.equal(n.actor.energy,80);
 const forged={...n.actor,arcadeNarutoDash:null};
 assert.equal(step(forged,{},true),null,"Public dash fields are not the real receipt");
 const phases=[];
 for(let tick=3;tick<35&&n.actor.active==="dash";tick++){
  const prev={...w,tick:tick-1};const a={...n.actor,renderX:n.actor.x,renderY:n.actor.y},s={...w,p2:a,tick,outerTick:tick};
  cpu.afterWorld(s,prev,true);assert.equal(cpu.read().reason,null);assert.equal(cpu.read().phase,"dashing");
  const ids=cpu.read().decision.draws.map(d=>d.id);assert.equal(ids[0],"dash");
  assert(!ids.includes("attack")&&!ids.some(id=>["skill1","skill2","zhao1","zhao2","zhao3"].includes(id)));
  assert.deepEqual(ids.slice(1,4),["catch1","catch2","assist"]);
  n=step(a,cpu.next({enabled:true}),true);assert(n);phases.push(n.dash.frame);
  assert.equal(n.actor.energy,80);
 }
 assert.deepEqual([phases[0],phases.find(f=>f===44),phases.at(-1)],[35,44,49]);
 assert.equal(n.actor.frame,1);assert.equal(n.actor.active,"move");assert.equal(n.actor.y,570);
 const regular=makeLocalStockStep({capabilities:{p2:["walk","jump","ground-j1"]}}),prior=markStockStaminaRecovery(n.actor),context={mode:20,arcadeMission:m,stage:map.stage,camera,animation:true,tick:36,outerTick:36,actionEnabled:true};
 let recovered=prior;
 for(let t=0;t<60;t++){const next=regular(recovered,w.p1,{}, {...context,tick:t+36,outerTick:t+36});
   recovered=stepSteelStamina(recovered,next,true);}
 assert.equal(recovered.energy,100);assert.equal(recovered.energyCooldown,0);
 assert.equal(ownsStockArcadeCpuGroundDash({},{}),false);
 assert.equal(cpu.read().decision.draws.some(d=>d.id==="attack"),false);
 cpu.afterWorld({...w,p2:{...n.actor,renderX:n.actor.x,renderY:n.actor.y},tick:36,outerTick:36},{tick:35},true);
 assert.equal(cpu.read().phase,"neutral");assert(cpu.read().decision.draws.some(d=>d.id==="attack"));
});
test("authentic high-level controller rejects forged scope or stage before RNG, and never rerolls unsupported source skill",()=>{
 for(const opts of [{mission:{...m},map},{mission:mission(6,.5),map},{mission:m,map:{...map}},{mission:m,map,level:5}]){
   assert.equal(make({...opts,rng:()=>assert.fail("invalid constructor consumed RNG")}),null);
 }
 const {cpu}=create(m,{1:.95,3:0},{distance:30});assert.equal(cpu.read().reason,"skill2");
 const c=make({mission:m,map,rng:()=>assert.fail("invalid world consumed RNG")});
 c.afterWorld({...world(),stage:{...map.stage}},{tick:1},true);assert.equal(c.read().reason,"actor-state");
 const ctx={mode:20,arcadeMission:m,stage:map.stage,camera,animation:false,tick:3,actionEnabled:true};
 const w=world();
 for(const bad of [{...ctx,mode:22},{...ctx,stage:{...map.stage}},{...ctx,arcadeMission:{...m}}])
   assert.equal(dash.stepStockArcadeNarutoGroundDash?.(w.p2,w.p1,{dash:true},bad,{mission:m,map}),null);
});

test("only the actual F35–43 dash grants super draws, not F34 startup/F44 brake",()=>{
 const {w}=create();
 const step=(a,input,animation)=>dash.stepStockArcadeNarutoGroundDash(a,w.p1,input,{mode:20,arcadeMission:m,stage:map.stage,camera,animation,tick:3,actionEnabled:true},{mission:m,map});
 let n=step(w.p2,{dash:true,left:true},false);
 for(let frame=34;frame<=44;frame++){
  assert.equal(n.actor.frame,frame);
  const cpu=make({mission:m,map,rng:()=>.95});
  const a={...n.actor,qi:300,renderX:n.actor.x,renderY:n.actor.y};
  cpu.afterWorld({...w,p2:a,tick:3,outerTick:3},{tick:2},true);
  assert.deepEqual(cpu.read().decision.draws.filter(x=>x.id.startsWith("bisha")).map(x=>[x.id,x.threshold]),
    frame>=35&&frame<44?[["bisha",2],["bishaUp",0],["bishaSuper",2]]:[]);
  n=step(a,{},true);
 }
});

test("authentic Level1 distant dash uses the strict .5 gate and the same original signed motion",()=>{
 const run=mission(1),w=world(run);
 const decide=value=>{let i=0;const cpu=make({mission:run,map,rng:()=>i++===0?value:.95});
   assert(cpu);cpu.afterWorld(w,{tick:1},true);return cpu;};
 const c=decide(.02677133445);assert.equal(c.read().reason,null);
 const key=c.next({enabled:true});assert.equal(key.dash,true);assert.equal(threshold(c,"dash"),.5);
 assert.equal(decide(.05).next({enabled:true}).dash,undefined);
 const ctx={...w,actionEnabled:true,tick:3,animation:false};
 let n=dash.stepStockArcadeNarutoGroundDash(w.p2,w.p1,key,ctx,{mission:run,map});
 assert(n);assert.equal(n.dash.frame,34);assert.equal(n.actor.energy,80);
 const frames=[];
 for(let tick=3;tick<35&&n.actor.active==="dash";tick++){
   const a={...n.actor,renderX:n.actor.x,renderY:n.actor.y},state={...w,tick,outerTick:tick,p2:a};
   c.afterWorld(state,{tick:tick-1},true);assert.equal(c.read().reason,null);assert.equal(c.read().phase,"dashing");
   n=dash.stepStockArcadeNarutoGroundDash(a,w.p1,c.next({enabled:true}),{...ctx,animation:true,tick},{mission:run,map});
   assert(n);frames.push(n.dash.frame);
 }
 assert.deepEqual([frames[0],frames.find(f=>f===44),frames.at(-1)],[35,44,49]);assert.equal(n.actor.frame,1);
 assert.equal(n.actor.energy,80);
 const wrong=make({mission:run,map,rng:()=>assert.fail("forged stage cannot sample")});
 wrong.afterWorld({...w,stage:{...map.stage}},{tick:1},true);assert.equal(wrong.read().reason,"actor-state");
});

import {startCpuNarutoZhao3,stepCpuNarutoZhao3,ownsCpuNarutoZhao3} from "../core/stock-cpu-naruto-zhao3.mjs";
test("signed default Level1 Naruto neutral preserves the original zhao3 grant and competing refusals",()=>{
 const run=mission(1),w=world(run,{distance:32});
 const decide=(values,override={})=>{
  let i=0;const cpu=make({mission:run,map,narutoZhao3:true,rng:()=>values[i++]??.95});
  assert(cpu);cpu.afterWorld({...w,...override},{tick:1},true);return cpu;
 };
 const rolls=Array(16).fill(.95);rolls[6]=.009680286775796909;
 const ok=decide(rolls);assert.equal(ok.read().reason,null);assert.equal(ok.next({enabled:true}).zhao3,true);
 assert.equal(threshold(ok,"zhao3"),.1);
 const edge=[...rolls];edge[6]=.01;assert.equal(decide(edge).next({enabled:true}).zhao3,undefined);
 const earlier=[...rolls];earlier[3]=0;assert.equal(decide(earlier).read().reason,"skill2");
 assert.equal(decide(rolls,{p1:{...w.p1,hp:90}}).read().reason,"zhao3");
 const invulnerableRolls=Array(16).fill(.95);invulnerableRolls[5]=rolls[6];
 const invulnerable=decide(invulnerableRolls,{p1:{...w.p1,hitGap:1}});
 assert.equal(invulnerable.read().reason,null);assert.equal(invulnerable.next({enabled:true}).zhao3,undefined);
 assert(!invulnerable.read().decision.draws.some(d=>d.id==="attack"));
 assert(invulnerable.read().decision.draws.find(d=>d.id==="zhao3").ok,"Source skill roll still occurs before vulnerability qualification");
 assert.equal(decide(rolls,{stage:{...map.stage}}).read().reason,"actor-state");
});
test("Arcade Naruto zhao3 motion admitted only by original mission and exact verified village geometry",()=>{
 const run=mission(1),w=world(run,{distance:32});
 const ctx={...w,arcadeZhao3Map:map,actionEnabled:true};
 let a=startCpuNarutoZhao3(w.p2,{zhao3:true},ctx);assert(ownsCpuNarutoZhao3(a));
 for(const bad of [{...ctx,arcadeMission:{...run}},{...ctx,stage:{...map.stage}},{...ctx,arcadeZhao3Map:{...map}},{...ctx,actionEnabled:false}]){
  assert.equal(startCpuNarutoZhao3(w.p2,{zhao3:true},bad),null);
 }
 const frames=[];
 for(let tick=0;tick<170&&a.phase!=="idle";tick++){
  a=stepCpuNarutoZhao3(a,{stage:map.stage,worldRan:true,animation:tick%2===1});frames.push(a);
 }
 assert(frames.some(a=>a.frame===496&&a.vecY===-19.2));
 assert(frames.some(a=>a.frame===69&&a.inAir));
 assert.equal(a.phase,"idle");assert.equal(a.y,map.stage.playerBottom);
});

import {loadOriginalNarutoZhao3} from "../core/original-naruto-zhao3.mjs";
import {makeNarutoZhao3ContactResolver} from "../core/stock-naruto-zhao3-contact.mjs";
import {wrapNarutoZhao3Actor} from "../core/local-naruto-zhao3.mjs";
import * as narutoJ from "../core/stock-naruto-j.mjs";
async function signedZhao3(){
 const allow=new Set(["naruto-zhao3/manifest.json","naruto-zhao3/naruto.png","naruto-zhao3/sound-84.wav","naruto-zhao3/sound-115.wav","effects/naruto-j-swing.wav"].map(p=>new URL(p,assets).href));
 const before=new Map(["fetch","location","createImageBitmap","OfflineAudioContext"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  globalThis.location={origin:assets.origin};
  globalThis.fetch=async url=>{assert(allow.has(url.href));const data=await readFile(url),mime=url.pathname.endsWith(".json")?"application/json":url.pathname.endsWith(".png")?"image/png":"audio/wav";const r=new Response(data,{headers:{"content-type":mime}});Object.defineProperty(r,"url",{value:url.href});return r;};
  globalThis.createImageBitmap=async blob=>{const p=Buffer.from(await blob.arrayBuffer());return {width:p.readUInt32BE(16),height:p.readUInt32BE(20),close(){}};};
  globalThis.OfflineAudioContext=class {async decodeAudioData(buffer){const b=Buffer.from(buffer),numberOfChannels=b.readUInt16LE(22),sampleRate=b.readUInt32LE(24);return {numberOfChannels,sampleRate,length:b.readUInt32LE(40)/2/numberOfChannels};}};
  const pack=await loadOriginalNarutoZhao3();assert(pack);return pack;
 }finally{for(const [k,d] of before)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
}
test("signed Mode20 zhao3 original two HitVOs, receiver path, audio clock and fatal/cross-mode refusal",async()=>{
 const pack=await signedZhao3(),run=mission(1),w=world(run,{distance:30}),ctx={...w,arcadeZhao3Map:map,actionEnabled:true,trackQi:true};
 const cues=[],base=makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump","ground-j1","ground-j2"],p2:["walk","jump","ground-j1","guard"]}});
 const step=wrapNarutoZhao3Actor(base,pack,id=>cues.push(id),null,map),resolve=makeNarutoZhao3ContactResolver(pack,{ownsAction:ownsCpuNarutoZhao3});
 let a={...w.p1,x:460,renderX:460,hp:500},b={...w.p2,x:490,renderX:490,hp:500};
 b=step(b,a,{zhao3:true},{...ctx,animation:false});
 assert.equal(b.frame,490);
 let sawMid=false,sawEnd=false,first=null,raw=[];
 for(let i=0;i<350;i++){
  const c={...ctx,tick:i+3,outerTick:i+3,animation:i%2===1};
  a=step(a,b,{},c);b=step(b,a,{},c);
  if(b.frame===496&&c.animation&&!first){
   first=resolve(a,b,c);assert(first);assert.equal(first.contacts[0].id,"zh3");
   const fatal=resolve({...a,hp:30},b,c);
   assert.equal(fatal.contacts[0].sourceAction,"naruto-zhao3-fatal");assert.equal(fatal.p1.hp,30);
   assert.equal(resolve(a,b,{...c,mode:22}),null);assert.equal(resolve(a,b,{...c,arcadeMission:{...run}}),null);
  }
  const r=resolve(a,b,c);
  if(r?.contacts?.length){raw.push(...r.contacts.map(x=>[x.id,x.rawDamage,x.sourceFrame]));a=r.p1;b=r.p2;
    sawMid||=r.contacts.some(x=>x.id==="zh3");sawEnd||=r.contacts.some(x=>x.id==="zh32");}
  if(sawMid&&a.active==="move"&&b.active==="move")break;
 }
 assert(sawMid&&sawEnd,JSON.stringify({raw,a:a.frame,b:b.frame}));
 assert.deepEqual(raw.map(x=>x.slice(0,2)),[["zh3",30],["zh32",60]]);
 assert.deepEqual([a.hp,a.active,b.active],[410,"move","move"]);assert(Math.abs(b.qi-20.3)<1e-9);assert(Math.abs(a.qi-7.2)<1e-9);
 assert.deepEqual(cues,[84,58,84,115]);
 pack.dispose();assert.equal(resolve(a,b,ctx),null);
});

// The normal Mode20 capture at T709 began the second 招3 at x186.025/y570,
// facing left; T775 was F510 x49.775/y454.5 and T776 entered idle at roof
// x47.575/y458.95 with stale inAir=true. Exercise the same source action
// and verified stage through the real actor wrapper (no combat/body push or
// replay of unpublished AI randomness). The exact route is a component fixture.
test("source 招3 idle preserves the physics sample on both a real roof and the main floor",async()=>{
 const pack=await signedZhao3(),run=mission(1),w=world(run);
 const base=makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1"]}});
 const cues=[],step=wrapNarutoZhao3Actor(base,pack,id=>cues.push(id),null,map);
 const roof=map.stage.floors[0];
 try{
  for(const [start,floor] of [[186.02500000000003,roof],[446.6,null]]){
   let b={...createLocalStockActor("naruto",{slot:"p2",x:start,y:570,facing:-1}),qi:20.3,energy:100};
   let state=null,tick=0,seenAir=false;
   const stageCamera={zoom:1,targetRect:{x:0,y:0,width:800,height:600}};
   const ctx={mode:20,arcadeMission:run,stage:map.stage,arcadeZhao3Map:map,camera:stageCamera,actionEnabled:true};
   for(;tick<180;tick++){
    const next=step(b,w.p1,tick===0?{zhao3:true}:{},{...ctx,tick:tick+3,animation:tick%2===1});
    if(next.zhao3State){state=next.zhao3State;seenAir||=state.inAir;}
    b=next;
    if(b.active==="move")break;
   }
   assert(state&&seenAir&&tick<180);
   assert.equal(b.frame,1);assert.equal(b.y,floor?.y??570);
   assert.equal(b.grounded,true);assert.equal(b.inAir,false,"idle must reflect exact source floor sample, not stale airborne prior");
   assert.equal(b.platformContact,floor);assert.equal(b.isTouchBottom,floor===null);
   assert.equal(b.gravity,4);assert.deepEqual([b.vecX,b.vecY,b.dampingX,b.dampingY],[0,0,0,0]);
   assert.equal(b.move.actor.inAir,false);assert.equal(b.move.actor.platformContact,floor);
   assert.equal(b.move.actor.gravity,4);assert.equal(b.move.evidence.jumpTimes,2);
   // Next normal physical walk callback still sees the same cached FloorVO.
   const next=step(b,w.p1,{}, {...ctx,tick:tick+4,animation:false});
   assert.equal(next.y,b.y);assert.equal(next.inAir,false);assert.equal(next.platformContact,floor);
  }
  assert.deepEqual(cues,[84,58,84,115,84,58,84,115]);
 }finally{pack.dispose();}
});

// Original export-ichigo-zhao3-hurt.py verifies the pinned #642 placements:
// F777–789 have bdmn, F790–832 have only depths 1 and 23 (no body).
// Use the signed actor/real contact consumer and the original map rather
// than mocking the hurt owner, platform identity or the target body.
async function signedRoofFlight(run=mission(1)){
 const pack=await signedZhao3(),w=world(run,{distance:33.85}),ctx={...w,arcadeZhao3Map:map,actionEnabled:true,trackQi:true};
 const base=makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1"]}});
 const step=wrapNarutoZhao3Actor(base,pack,undefined,null,map),resolve=makeNarutoZhao3ContactResolver(pack,{ownsAction:ownsCpuNarutoZhao3});
 let a={...w.p1,x:152.175,renderX:152.175,hp:410,qi:7.2},b={...w.p2,x:186.025,renderX:186.025,hp:500,qi:20.3};
 let mid=false,end=false,near=null,lower=null,bounce=null;
 try{
  for(let t=2;t<180;t++){
   const c={...ctx,tick:t,outerTick:t,animation:t%2===0};
   a=step(a,b,{},c);b=step(b,a,t===2?{zhao3:true}:{},c);
   const r=resolve(a,b,c);
   if(r?.contacts.length){a=r.p1;b=r.p2;for(const x of r.contacts){mid||=x.id==="zh3";end||=x.id==="zh32";}}
   if(mid&&end&&b.active==="move"&&b.grounded&&b.platformContact===map.stage.floors[0]&&a.active==="zhao3-fly"&&a.canBeHit!==false){
    const sample={...w,p1:{...a,renderX:a.x,renderY:a.y},p2:{...b,renderX:b.x,renderY:b.y}};
    if(a.frame===790&&a.inAir&&!near)near=sample;
    if(a.frame===790&&a.inAir&&a.y-b.y>50&&!lower)lower=sample;
    if(a.actionState===24&&!bounce)bounce=sample;
    if(near&&lower&&bounce)return {near,lower,bounce};
   }
  }
  assert.fail("signed #737 two-hit roof trajectory did not produce #642 F790 while Naruto landed: "+JSON.stringify({a:[a.x,a.y,a.frame,a.active,a.canBeHit],b:[b.x,b.y,b.frame,b.active,b.inAir],mid,end}));
 }finally{pack.dispose();}
}

test("source flight lacks a body and must omit catch RNG without misusing a winning attack roll",async()=>{
 const {near:w}=await signedRoofFlight();
 const draws=[],cpu=make({mission:w.arcadeMission,map,narutoZhao3:true,rng:()=>{draws.push(0);return 0;}});
 cpu.afterWorld(w,{tick:1},true);
 const ids=cpu.read().decision?.draws.map(d=>d.id);
 assert.deepEqual(ids,["dash","attack","skill1","skill2","zhao1","zhao2","zhao3","assist","jump","jump-down","down-jump","defense"]);
 assert.equal(draws.length,ids.length);
 assert.equal(cpu.read().decision.inAttackRange,false);
 assert.equal(cpu.read().decision.draws.find(d=>d.id==="attack").ok,true);
 assert.equal(cpu.next({enabled:true}).attack,false);
 assert(!["naruto-j2","zhao3-hurt-followup:attack"].includes(cpu.read().reason));
});

// Independently captured signed source states, no gameplay RNG tape or
// mutation of HP/clock. The small arrays here are pure unit decision inputs.
const roofDecision=(w,{jump=.95,drop=.95,other=.95}={})=>{
 const rolls=[other,other,other,other,other,other,other,other,jump,drop,other,other];
 let ix=0;const cpu=make({mission:w.arcadeMission,map,narutoZhao3:true,rng:()=>rolls[ix++]??.95});
 cpu.afterWorld(w,{tick:1},true);return cpu;
};
test("genuine left roof vs ongoing F790 samples source .01 and 2/10 drop threshold without silent walk",async()=>{
 const {near,lower}=await signedRoofFlight();
 assert(near.p1.y-near.p2.y<=50);assert(lower.p1.y-lower.p2.y>50);
 assert.equal(near.p2.platformContact,map.stage.floors[0]);assert.equal(lower.p2.platformContact,map.stage.floors[0]);
 for(const [w,edge,pass,t] of [[near,.001,.00099,.01],[lower,.2,.19999,2]]){
  const yes=roofDecision(w,{drop:pass}),no=roofDecision(w,{drop:edge});
  for(const cpu of [yes,no])assert.equal(threshold(cpu,"jump-down"),t);
  assert.equal(yes.read().reason,"roof-drop","winning legal source down-jump requires real not-yet-installed consumer");
  assert.equal(yes.next({enabled:true}).left,false);assert.equal(yes.next({enabled:true}).right,false);
  assert.equal(no.read().reason,null);assert.equal(no.read().decision.draws.find(x=>x.id==="jump-down").ok,false);
  const both=roofDecision(w,{jump:.00099,drop:pass});assert.equal(both.read().reason,"jump","original K precedes jumpDown");
 }
});
test("signed roof flight respects moving before drop, cold body RNG and original noncatchable states",async()=>{
 const {near,bounce}=await signedRoofFlight();
 // Explicit decision-geometry boundary: the target remains the authentic flight
 // receipt, move its sampled x 41 units away in this pure component only.
 const farther={...near,p1:{...near.p1,x:near.p2.x+41,renderX:near.p2.renderX+41}};
 const moving=roofDecision(farther,{drop:0});
 assert.equal(moving.read().reason,null);assert.equal(moving.next({enabled:true}).right,true);
 // Make the target temporarily not hittable; the raw attack roll is skipped
 // but the five original skill draws still occur before canHit/range.
 const cold={...near,p1:{...near.p1,isAllowBeHit:false,canBeHit:false,hitGap:1}};
 const zero=make({mission:cold.arcadeMission,map,narutoZhao3:true,rng:()=>.95});
 zero.afterWorld(cold,{tick:1},true);
 assert(!zero.read().decision.draws.some(x=>x.id==="attack"));
 assert.deepEqual(zero.read().decision.draws.slice(1,6).map(x=>x.id),["skill1","skill2","zhao1","zhao2","zhao3"]);
 assert(!zero.read().decision.draws.some(x=>x.id.startsWith("catch")));
 // Unlike states 21/22/23, AS3 updateCache does not early-return for state24.
 const bounced=make({mission:bounce.arcadeMission,map,narutoZhao3:true,rng:()=>.95});
 bounced.afterWorld(bounce,{tick:1},true);
 assert.equal(bounced.read().decision.draws.filter(x=>x.id.startsWith("catch")).length,2);
 const bad=make({mission:near.arcadeMission,map,narutoZhao3:true,rng:()=>assert.fail("forged platform must not be used")});
 bad.afterWorld({...near,p2:{...near.p2,platformContact:{...near.p2.platformContact}}},{tick:1},true);
 assert.equal(bad.read().reason,"actor-state");
 const unknown=make({mission:near.arcadeMission,map,narutoZhao3:true,rng:()=>assert.fail("unverified target frame cannot sample")});
 unknown.afterWorld({...near,p1:{...near.p1,frame:841,cachedBodyFrame:841}},{tick:1},true);
 assert.equal(unknown.read().reason,"target-body");
 const exact50={...near,p1:{...near.p1,y:near.p2.y+50,renderY:near.p2.renderY+50}};
 assert.equal(threshold(roofDecision(exact50),"jump-down"),.01);
 const ground={...near,p2:{...world(near.arcadeMission).p2,x:near.p1.x+30,renderX:near.p1.x+30,y:570,renderY:570}};
 // Original doJumpDown rejects the map bottom regardless of its lottery.
 const bottom=roofDecision(ground,{drop:0});
 assert.equal(bottom.read().decision.draws.find(d=>d.id==="jump-down").ok,true);
 assert.equal(bottom.read().reason,null);assert.equal(bottom.next({enabled:true}).jump,undefined);
});

test("source floor dispatch preserves a winning earlier roof dash, but rejects its unpayable overload",async()=>{
 const {near}=await signedRoofFlight(mission(3));
 // A source decision-only distance boundary; true owned fly/roof samples
 // retained. The unavailable roof dash must never fall through as walk.
 const far={...near,p1:{...near.p1,x:near.p2.x+225,renderX:near.p2.x+225,facing:-1},
  p2:{...near.p2,facing:1}};
 const run=(w,first)=>{let i=0;const cpu=make({mission:w.arcadeMission,map,narutoZhao3:true,rng:()=>i++===0?first:.95});
  cpu.afterWorld(w,{tick:1},true);return cpu;};
 const paid=run(far,.01);assert.equal(threshold(paid,"dash"),2);assert.equal(paid.read().reason,"roof-dash");
 assert.equal(paid.next({enabled:true}).dash,undefined);
 const broke={...far,p2:{...far.p2,energy:10,energyOverLoad:true}};
 const refused=run(broke,0);
 assert.equal(threshold(refused,"dash"),.1);assert.equal(refused.read().decision.draws[0].ok,true);
 assert.equal(refused.read().reason,null);assert.equal(refused.next({enabled:true}).dash,undefined);
 assert.equal(refused.next({enabled:true}).right,true);
});

test("actual prior inner keep resets moveFrame to 60; original fly draw order then includes the movement lottery",async()=>{
 const {near}=await signedRoofFlight();
 let second=false;const used=[],cpu=make({mission:near.arcadeMission,map,narutoZhao3:true,rng:()=>{if(second)used.push(.95);return .95;}});
 const prior=world(near.arcadeMission,{distance:30,frame:2});
 cpu.afterWorld(prior,{tick:1},true);
 assert.equal(cpu.read().decision.moveFrame,60);
 second=true;cpu.afterWorld({...near,tick:3,outerTick:3},prior,true);
 const d=cpu.read().decision;
 assert.deepEqual(d.draws.map(x=>x.id),["dash","attack","skill1","skill2","zhao1","zhao2","zhao3","assist","move","jump","jump-down","down-jump","defense"]);
 assert.equal(used.length,13);assert.equal(d.moveFrame,60);assert.equal(d.inAttackRange,false);
 assert.equal(cpu.read().reason,null);assert.deepEqual(cpu.next({enabled:true}),{left:false,right:false,attack:false});
});

// Actual unseeded Mode20 T684 both warm ground-walk, same direction:
// P1 x271.1 / render271.6 F15, P2 x295.6 / render295.1 F14 both left.
// Prove the original winning whitelisted move is not dropped merely because
// the target is walking away. Component snapshots reflect the real sample.
test("original COM1 Naruto zhao3 on same-directed warm walk and authentic forward range, not rear or stale body",()=>{
 const m=mission(1),src=world(m,{distance:24.5});
 const makeWalk=(a,frame,x,renderX,facing)=>({...a,pose:"walk",actionLabel:"走",frame,cachedBodyFrame:frame,x,renderX,facing,hp:a.slot==="p1"?500:420,qi:a.slot==="p1"?13.6:6.4});
 const decide=(facing,changes={},opt={})=>{
   const base=570, x1=271.1, x2=295.6;
   const p1=makeWalk(src.p1,15,facing===-1?x1:2*base-x1,facing===-1?271.6:2*base-271.6,facing);
   const p2=makeWalk(src.p2,14,facing===-1?x2:2*base-x2,facing===-1?295.1:2*base-295.1,facing);
   let n=0;
   const cpu=make({mission:m,map,narutoZhao3:opt.pack??true,rng:()=>n++===4?.008537563202985932:.95});
   assert(cpu);cpu.afterWorld({...src,p1:{...p1,...changes.p1},p2:{...p2,...changes.p2},tick:684,outerTick:684}, {...src,tick:682},true);return cpu;
 };
 for(const face of [-1,1]){
   const result=decide(face);
   assert.equal(result.read().decision.draws.find(x=>x.id==="zhao3").ok,true);
   assert.equal(result.read().reason,null);
   assert.equal(result.next({enabled:true}).zhao3,true);
 }
 for(const changes of [{p1:{cachedBodyFrame:14}},{p2:{cachedBodyFrame:13}},{p1:{hp:90}},{p1:{isTouchSide:true}},{p2:{isTouchSide:true}},{p1:{frame:1,cachedBodyFrame:1,pose:"idle"}},{p1:{x:355,renderX:355}}]){
   assert.notEqual(decide(-1,changes).next({enabled:true}).zhao3,true);
 }
 assert.notEqual(decide(-1,{}, {pack:false}).next({enabled:true}).zhao3,true);
});

// Exact original first-stage ordinary J1 -> F784 warm hurt -> AI zhao3. A
// real source J1 controller and signed BDMN collision precede the AI decision;
// this is a source component, not a browser replay.
test("signed Level1 original J1 warm F784 permits original zhao3 without stale or other hurt admission",async()=>{
 const {resolveLocalStockContacts}=await import("../core/local-duel-contact.mjs");
 const {resetStockFighterLife}=await import("../core/stock-fighter-life.mjs");
 const run=mission(1),w=world(run,{distance:32}),ctx={...w,arcadeZhao3Map:map,actionEnabled:true,trackQi:true,cpuP2CatchVerified:true};
 const pack=await signedZhao3(),cues=[],base=makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump","ground-j1","ground-j2"],p2:["walk","jump","ground-j1","guard"]}});
 const step=wrapNarutoZhao3Actor(base,pack,id=>cues.push(id),null,map),resolve=makeNarutoZhao3ContactResolver(pack,{ownsAction:ownsCpuNarutoZhao3});
 // Use exact naturally observed geometry to drive the source J1 clock.
 let a={...resetStockFighterLife(w.p1,.5),x:75.95,renderX:75.95,hp:360,qi:45.2},b={...resetStockFighterLife(w.p2,.5),x:111.6,renderX:111.6,hp:300,qi:41.4};
 let hit=null;
 for(let i=0;i<45;i++){
   const c={...ctx,animation:i%2===0,tick:i+3,outerTick:i+3};
   a=step(a,b,{},c);b=step(b,a,i===0?{attack:true}:{},c);
   const next=resolveLocalStockContacts(a,b,c);
   if(next.contacts.length){assert(!hit,"one source J1 hit");hit=next.contacts[0];a=next.p1;b=next.p2;}
   a={...a,renderX:a.x,renderY:a.y};b={...b,renderX:b.x,renderY:b.y};
   if(a.active==="hurt"&&a.frame===784&&a.hurtAge>=7&&b.active==="move"&&b.frame===1)break;
 }
 assert.deepEqual([hit?.sourceFrame,hit?.hitVO?.power,hit?.hpBefore,hit?.hpAfter],[132,20,360,340]);
 assert.equal(a.actionState,21);assert.equal(a.frame,784);assert.equal(a.currentHurtDamage,20);assert.equal(a.hurtHold,12);assert.equal(a.hitGap,0);
 assert.equal(b.actionState,0);assert.equal(b.frame,1);
 const rolls=Array(16).fill(.95);rolls[6]=.0010314195261095227;
 const decide=(av=a,bv=b,options={})=>{
   let i=0;const cpu=make({mission:run,map,narutoZhao3:true,rng:()=>rolls[i++]??.95});assert(cpu);
   cpu.afterWorld({...w,p1:av,p2:bv,...options},{tick:1},true);return cpu;
 };
 const chosen=decide();assert.equal(chosen.read().reason,null);assert.equal(chosen.next({enabled:true}).zhao3,true);
 assert.deepEqual(chosen.read().decision.draws.map(d=>d.id).slice(0,8),["dash","attack","skill1","skill2","zhao1","zhao2","zhao3","assist"]);
 assert.equal(threshold(chosen,"zhao3"),.1);
 // Every variant retains original source restrictions; no new movement/KO
 // grant, no warm body fabrication, no wrong-facing or wall escalation.
 for(const bad of [{...a,hurtAge:6},{...a,hurtAge:13},{...a,hurtHold:18},{...a,currentHurtDamage:40},{...a,downJGuardBreak:true},{...a,cachedBodyFrame:null},{...a,isTouchSide:true},{...a,facing:b.facing},{...a,vecY:-1},{...a,steel:true},{...a,actorSymbol:548}])assert.notEqual(decide(bad).next({enabled:true}).zhao3,true);
 assert.notEqual(decide(a,{...b,isTouchSide:true}).next({enabled:true}).zhao3,true);
 assert.notEqual(decide({...a,hp:90}).next({enabled:true}).zhao3,true);
 assert.notEqual(decide(a,{...b,hp:80}).next({enabled:true}).zhao3,true);
 for(const bad of [{...a,hitGap:1},{...a,isAllowBeHit:false}])assert.notEqual(decide(bad).next({enabled:true}).zhao3,true);
 // Invoke the same existing actor/reducer with the authentic grant. The
 // victim may finish ordinary hurt during startup; no body or damage is forced.
 b=step(b,a,chosen.next({enabled:true}),{...ctx,animation:false});assert.equal(b.frame,490);
 const hits=[];
 for(let i=0;i<350;i++){
   const c={...ctx,tick:i+60,outerTick:i+60,animation:i%2===1};
   a=step(a,b,{},c);b=step(b,a,{},c);
   const pair=resolve(a,b,c);if(pair?.contacts?.length){hits.push(...pair.contacts);a=pair.p1;b=pair.p2;}
   if(a.active==="move"&&b.active==="move")break;
 }
 assert.equal(a.active,"move");assert.equal(b.active,"move");assert.deepEqual(cues,[84,58,84,115]);
 assert.deepEqual(hits.map(h=>[h.id,h.rawDamage]),[["zh3",30],["zh32",60]]);
 assert.equal(a.hp,250);
 pack.dispose();
});

// Natural Mode20 T846: #737 original F14 left walk (raw -8) and
// #642 warm stationary F1, both facing left; the signed AI range overlaps.
// Component uses the actual recorded sample; no browser claim.
test("signed COM1 Naruto warm F14 walk toward a same-facing stationary F1 grants original zhao3 and pays the old step",async()=>{
 const run=mission(1),w=world(run,{distance:87.5}),ctx={...w,arcadeZhao3Map:map,actionEnabled:true,trackQi:true};
 const exactRoll=.0001837945588714085;
 const p1={...w.p1,x:83.1,renderX:83.1,facing:-1,hp:500,qi:13.6,frame:1,cachedBodyFrame:1,vecX:0,vecY:0};
 const p2={...w.p2,x:170.6,renderX:170.6,facing:-1,hp:420,qi:6.4,frame:14,cachedBodyFrame:14,pose:"walk",vecX:-8,vecY:0};
 const decide=(a=p1,b=p2,pack=true,roll=exactRoll)=>{
   let n=0;const cpu=make({mission:run,map,narutoZhao3:pack,rng:()=>n++===4?roll:.95});
   assert(cpu);cpu.afterWorld({...w,p1:a,p2:b,tick:846,outerTick:846},{tick:844},true);return cpu;
 };
 const chosen=decide();assert.equal(chosen.read().decision.draws.find(x=>x.id==="zhao3").ok,true);
 assert.equal(chosen.read().reason,null,"real forward sample is not a source boundary");
 assert.equal(chosen.next({enabled:true}).zhao3,true);assert.equal(chosen.next({enabled:false}).zhao3,undefined);
 for(const a of [{...p1,cachedBodyFrame:null},{...p1,isTouchSide:true},{...p1,vecX:1},{...p1,vecY:-1},{...p1,frame:2,cachedBodyFrame:2},{...p1,x:260,renderX:260},{...p1,hp:90},{...p1,hitGap:1},{...p1,isAllowBeHit:false}])
   assert.notEqual(decide(a).next({enabled:true}).zhao3,true);
 for(const a of [{...p1,actorSymbol:548},{...p1,steel:true},{...p1,hurtOverride:true},{...p1,defenseActive:true},{...p1,isTouchBottom:false}])
   assert.notEqual(decide(a).next({enabled:true}).zhao3,true);
 for(const b of [{...p2,cachedBodyFrame:13},{...p2,isTouchSide:true},{...p2,vecX:0},{...p2,vecX:8},{...p2,vecY:1},{...p2,frame:24,cachedBodyFrame:24},{...p2,hp:80},{...p2,actorSymbol:1858},{...p2,hitGap:1},{...p2,isTouchBottom:false}])
   assert.notEqual(decide(p1,b).next({enabled:true}).zhao3,true);
 assert.notEqual(decide(p1,p2,false).next({enabled:true}).zhao3,true);
 assert.notEqual(decide(p1,p2,true,.01).next({enabled:true}).zhao3,true);
 // Source geometry mirrors exactly; only left direction was seen naturally.
 const mirror=a=>({...a,x:1000-a.x,renderX:1000-a.renderX,facing:1,vecX:-a.vecX});
 assert.equal(decide(mirror(p1),mirror(p2)).next({enabled:true}).zhao3,true);
 const pack=await signedZhao3(),cues=[],base=makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump","ground-j1","ground-j2"],p2:["walk","jump","ground-j1","guard"]}});
 const step=wrapNarutoZhao3Actor(base,pack,id=>cues.push(id),null,map),resolve=makeNarutoZhao3ContactResolver(pack,{ownsAction:ownsCpuNarutoZhao3});
 let a=p1,b=step(p2,p1,chosen.next({enabled:true}),{...ctx,animation:false});
 assert.equal(b.frame,490);assert.equal(b.vecX,0);assert.equal(b.vecY,0);assert(Math.abs(b.x-(p2.x-4))<1e-9);
 const frames=[],hits=[],freezes=[];
 for(let i=0;i<350;i++){
   const c={...ctx,animation:i%2===1,tick:847+i,outerTick:847+i};
   a=step(a,b,{},c);b=step(b,a,{},c);frames.push({frame:b.frame,x:b.x,y:b.y,vx:b.vecX,vy:b.vecY,qi:b.qi,steel:b.steel});
   const pair=resolve(a,b,c);if(pair?.contacts.length){hits.push(...pair.contacts);freezes.push(pair.freeze);a=pair.p1;b=pair.p2;}
   a={...a,renderX:a.x,renderY:a.y};b={...b,renderX:b.x,renderY:b.y};
   if(a.active==="move"&&b.active==="move")break;
 }
 assert(frames.some(f=>f.frame===491&&f.steel&&Math.abs(f.qi-11.4)<1e-9));
 assert(frames.some(f=>f.frame===496&&!f.steel&&f.vx===-16&&f.vy===-19.2));
 assert.deepEqual(cues,[84,58,84,115]);assert.equal(a.active,"move");assert.equal(b.active,"move");
 assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.rawDamage,h.hpBefore,h.hpAfter]),[["zh3",498,30,500,470],["zh32",504,60,470,410]]);
 assert.deepEqual(freezes,[3,24]);assert.equal(a.hp,410);assert(Math.abs(a.qi-20.8)<1e-9);assert(Math.abs(b.qi-26.7)<1e-9);
 pack.dispose();
});
