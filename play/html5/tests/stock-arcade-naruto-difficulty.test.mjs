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
