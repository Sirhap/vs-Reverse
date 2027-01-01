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
