// Source-level signed local bytes; browser renderer/decoder only mocked.
// No claim of actual media playback or a live random trial from this test.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {decodeOriginalArcadeMission,createStockSingleArcade} from "../core/stock-arcade-mission.mjs";
import {loadOriginalMode40MuyecunPack} from "../core/original-mode40-muyecun-resources.mjs";
import {loadOriginalNarutoGroundU} from "../core/original-naruto-ground-u.mjs";
import {createArcadeFirstStageContact} from "../core/stock-arcade-level1-neutral.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
const assets=new URL("../assets/",import.meta.url),catalog=await decodeOriginalArcadeMission(new Uint8Array(await readFile(new URL("stock-arcade/mission.json",assets))));
const allowed=new Set(["muyecun/stage.json","muyecun/bg.png","muyecun/map.png","liuhunjie/village.mp3","naruto-ground-u/manifest.json","naruto-ground-u/move.png","naruto-ground-u/swing.wav"].map(p=>new URL(p,assets).href));
const before=new Map(["fetch","location","createImageBitmap","OfflineAudioContext"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));let map,pack;
try{
 globalThis.location={origin:assets.origin};
 globalThis.fetch=async url=>{assert(allowed.has(url.href),String(url));const data=await readFile(url),mime=url.pathname.endsWith(".json")?"application/json":url.pathname.endsWith(".png")?"image/png":url.pathname.endsWith(".wav")?"audio/wav":"audio/mpeg";const r=new Response(data,{headers:{"content-type":mime}});Object.defineProperty(r,"url",{value:url.href});return r;};
 globalThis.createImageBitmap=async blob=>{const p=Buffer.from(await blob.arrayBuffer());return {width:p.readUInt32BE(16),height:p.readUInt32BE(20),close(){}};};
 const pcm=(channels,length,rate)=>{const data=Array.from({length:channels},()=>new Float32Array(length));return {sampleRate:rate,numberOfChannels:channels,length,getChannelData:c=>data[c],copyToChannel:(src,c)=>data[c].set(src)};};
 globalThis.OfflineAudioContext=class {async decodeAudioData(b){const a=Buffer.from(b);if(a.toString("ascii",0,4)!=="RIFF")return pcm(2,661248,22050);const channels=a.readUInt16LE(22);return pcm(channels,a.readUInt32LE(40)/2/channels,a.readUInt32LE(24));}createBuffer(c,n,r){return pcm(c,n,r);}};
 map=await loadOriginalMode40MuyecunPack({id:"muyecun"});pack=await loadOriginalNarutoGroundU();assert(map&&pack);
}finally{for(const [k,d] of before)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
const mission=createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon",aiLevel:1,keyMode:1},()=>0);
const camera={zoom:1,targetRect:{x:0,y:0,width:800,height:600}};
function world(){
 const actor=(id,slot,x)=>({...createLocalStockActor(id,{slot,x,y:570,facing:-1,hp:500}),renderX:x,renderY:570,qi:0,energy:100,energyMax:100,energyCooldown:0,energyOverLoad:false,isTouchBottom:true});
 const a=actor("ichigo","p1",416.1),b=actor("naruto","p2",486.6);
 return {mode:20,arcadeMission:mission,stage:map.stage,phase:"battle",animation:true,freeze:0,contacts:[],tick:636,outerTick:636,p1:{...a,pose:"walk",frame:23,cachedBodyFrame:23,vecX:-6.6,actionLabel:"走"},p2:{...b,pose:"walk",frame:18,cachedBodyFrame:18,vecX:-8,actionLabel:"走"},camera};
}

const selected=(groundU=pack,w=world())=>{let i=0;const rng=()=>[.134176,.858266,.620485,.0028286829965977756,.591913,.192681,.090019,.791144,.760241,.609215,.671585,.628132][i++]??.95;
 const cpu=createArcadeFirstStageContact({mission,map,level:1,groundU,rng});cpu.afterWorld(w,{...w,tick:w.tick-1},true);return {cpu,w};};
test("real same-facing COM1 original winning zhao1 issues exact neutral request, missing or copied pack remains boundary",()=>{
 const {cpu}=selected();assert.equal(cpu.read().reason,null);assert.equal(cpu.read().decision.action,"zhao1");
 const k=cpu.next({enabled:true});assert(k.zhao1&&k.narutoGroundURequest&&!k.left&&!k.right&&!k.attack);
 assert.equal(cpu.read().decision.draws.find(d=>d.id==="zhao1").threshold,.1);
 for(const invalid of [null,{...pack}])assert.equal(selected(invalid).cpu.read().reason,"zhao1");
});
import {createLocalNarutoGroundU} from "../core/local-naruto-ground-u.mjs";
import {ownsStockArcadeCpuNarutoGroundU,advanceNarutoGroundShot} from "../core/stock-arcade-naruto-ground-u.mjs";
const flat=(b)=>({left:b.x,right:b.x+b.width,top:b.y,bottom:b.y+b.height});
test("actual signed U admission, exact source actor/sound/shot lifetime, old grant cannot replay",()=>{
 for(const dir of [-1,1]){
  const w=world(),b={...w.p2,x:500,renderX:500,facing:dir,vecX:8*dir},p1={...w.p1,x:500+70.5*dir,renderX:500+70.5*dir,facing:dir};
  const {cpu}=selected(pack,{...w,p1,p2:b}),key=cpu.next({enabled:true}),sounds=[],host=createLocalNarutoGroundU(pack,id=>sounds.push(id),{mission,map});
  assert(host);
  let c={mode:20,arcadeMission:mission,stage:map.stage,camera,animation:false,actionEnabled:true,trackQi:true,outerTick:637};
  assert.equal(host.step(b,p1,{...key,narutoGroundURequest:{...key.narutoGroundURequest}},c),null);
  assert.equal(host.step(b,p1,key,{...c,mode:22}),null);
  let a=host.step(b,p1,key,c);assert(a);assert.equal(a.frame,401);assert.equal(a.x,b.x+4*dir);assert.equal(a.vecX,0);
  assert(ownsStockArcadeCpuNarutoGroundU(a,mission,map,pack));assert(!ownsStockArcadeCpuNarutoGroundU({...a,arcadeCpuGroundU:{}},mission,map,pack));
  assert.equal(host.step(b,p1,key,c),null);
  let shot=null;
  while(a.frame!==1){c={...c,animation:true,outerTick:c.outerTick+1};a=host.step(a,p1,{},c);assert(a);
   if(a.frame===402)assert.equal(a.qi,b.qi+5);
   if(a.frame===408){shot=a.uShot;assert(shot);assert.equal(shot.hold,60);assert(Math.abs((shot.x-a.x)*dir-(74-13)/20)<1e-9);}
  }
  assert.deepEqual(sounds,[296]);assert.equal(a.qi,b.qi+5);assert.equal(a.active,"move");
  for(let i=0;i<59;i++){shot=advanceNarutoGroundShot(pack,shot,i%2===0,{...map.stage,left:-1e6,right:1e6});assert(shot);}
  assert.equal(advanceNarutoGroundShot(pack,shot,true,{...map.stage,left:-1e6,right:1e6}),null);
 }
});
test("detached original projectile credits same-facing live P1 vs P2, exactly three and never a copied shot",()=>{
 const w=world(),{cpu}=selected(),keys=cpu.next({enabled:true}),host=createLocalNarutoGroundU(pack,()=>{},{mission,map});
 const c={mode:20,arcadeMission:mission,stage:map.stage,camera,animation:true,actionEnabled:true,trackQi:true,outerTick:638};
 let a=host.step(w.p2,w.p1,keys,{...c,animation:false});
 while(a.frame!==408)a=host.step(a,w.p1,{},c);
 const shot=a.uShot;assert(shot);
 let target={...w.p1,active:"move",pose:"idle",frame:1,cachedBodyFrame:1,vecX:0,hp:500,qi:0,hitGap:0,canBeHit:true,isAllowBeHit:true};
 const p2={...a,qi:5},miss={...target,x:1000,renderX:1000};
 const detached=host.projectiles([], {p2:a}, {p1:miss,p2}, {p1:miss,p2,contacts:[]}, c);assert.equal(detached.narutoGroundShots[0].left,3);
 let projectiles=detached.narutoGroundShots,owner=p2;
 for(let i=0;i<3;i++){
   const lead=projectiles[0],x=lead.x+lead.vecX*.5;
   target={...target,hp:500-i*20,qi:i*1.6,x,renderX:x};
   const pair={p1:target,p2:owner,contacts:[]},n=host.projectiles(projectiles,{p2:owner},{p1:target,p2:owner},pair,c);
   assert.equal(n.contacts[0].sourceAction,"naruto-ground-u");assert.equal(n.contacts[0].hitVO.power,20);
   assert.equal(n.p1.hp,480-i*20);assert.equal(n.p2.qi,7+i*2);assert.equal(n.p1.qi,1.6+i*1.6);assert.equal(n.freeze,3);
   const old=projectiles;projectiles=n.narutoGroundShots;assert.equal(projectiles[0].left,2-i);owner=n.p2;
   const stale=host.projectiles(old,{p2:owner},{p1:target,p2:owner},pair,c);assert.equal(stale.narutoGroundShots.length,0);
 }
 assert.equal(projectiles[0].phase,"hit");
});
