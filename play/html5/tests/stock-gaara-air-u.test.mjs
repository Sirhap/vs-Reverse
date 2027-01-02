import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadOriginalArcadeSecondFighter,isOriginalArcadeSecondFighter} from "../core/original-arcade-second-stage.mjs";
import {createTrainingCandidateHooks} from "../core/stock-training-candidate-lane.mjs";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
import {hasGaaraAirUSkillGrant,isGaaraAirJ,readGaaraAirJHitVO,sampleGaaraAirJ} from "../core/stock-gaara-air-j.mjs";
import {sampleGaaraAirU} from "../core/stock-gaara-air-u.mjs";
import {isOriginalGaaraAir} from "../core/original-stock-gaara.mjs";

// Real local signed bytes and actual candidate hook. Browser raster/PCM decode
// are mocked here; real audio/visual acceptance is a separate browser test.
const assets=new URL("../assets/",import.meta.url);
const old=new Map(["location","fetch","createImageBitmap","OfflineAudioContext","AudioBuffer"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
const buffers=({length,numberOfChannels,sampleRate})=>{const data=Array.from({length:numberOfChannels},()=>new Float32Array(length));return {length,numberOfChannels,sampleRate,getChannelData:i=>data[i],copyToChannel:(a,i)=>data[i].set(a)};};
let entry;const calls=[];
try{
 globalThis.location={origin:assets.origin};
 globalThis.fetch=async url=>{calls.push(url.pathname);assert(url.href.startsWith(assets.href));assert(/\/(stock-gaara-(?:motion|j1|reactions|air)|candidate-dash\/gaara|footsteps|stock-ground-dash-fx|stock-air-dash-fx|garra-effects|garra-hit-audio|ichigo-zhao3-hurt|ichigo-breakfall|round-ko|ko-actors|rukia-air-u-floor-effects|stock-rukia-air-u-floor-audio)\//.test(url.pathname),"only registered signed Gaara/footstep resources: "+url.pathname);
  const b=await readFile(url),mime=url.pathname.endsWith(".json")?"application/json":url.pathname.endsWith(".png")?"image/png":url.pathname.endsWith(".wav")?"audio/wav":"audio/mpeg";
  const r=new Response(b,{headers:{"content-type":mime}});Object.defineProperty(r,"url",{value:url.href});return r;};
 globalThis.createImageBitmap=async blob=>{const p=Buffer.from(await blob.arrayBuffer());return {width:p.readUInt32BE(16),height:p.readUInt32BE(20),close(){}};};
 globalThis.AudioBuffer=class{constructor(o){return buffers(o);}};
 globalThis.OfflineAudioContext=class{async decodeAudioData(raw){const b=Buffer.from(raw);if(b.toString("ascii",0,4)!=="RIFF")return buffers({numberOfChannels:2,length:b.length===6167?16128:13824,sampleRate:44100});
  let o=12,fmt=null,data=0,offset=0;while(o+8<=b.length){const k=b.toString("ascii",o,o+4),n=b.readUInt32LE(o+4);o+=8;if(k==="fmt ")fmt=[b.readUInt16LE(o+2),b.readUInt32LE(o+4),b.readUInt16LE(o+14)];if(k==="data"){data=n;offset=o;}o+=n+(n%2);}
  assert(fmt&&data);const result=buffers({numberOfChannels:fmt[0],sampleRate:fmt[1],length:data/(fmt[0]*fmt[2]/8)});
  if(fmt[2]===16)for(let i=0;i<result.length;i++)for(let c=0;c<fmt[0];c++)result.getChannelData(c)[i]=b.readInt16LE(offset+(i*fmt[0]+c)*2)/32768;
  return result;}};
 entry=await loadOriginalArcadeSecondFighter({id:"gaara",seat:2,training:true});assert(isOriginalArcadeSecondFighter(entry,"gaara"),JSON.stringify(calls));
}finally{for(const [k,d] of old)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
const hook=createTrainingCandidateHooks(entry),camera={zoom:1,targetRect:{x:250,y:0,width:800,height:600}};
assert(hook);
function duel(face,{far=false,mode=40,symbol=500,enabled=true,jAt=7,skillAt=0,skillUntil=0,keep=false,mutate=null}={}){
 const p2x=face===-1?640:460,p1x=p2x+face*(far?190:45);
 let a={...createLocalStockActor("ichigo",{slot:"p1",x:p1x,y:570,facing:-face}),actorSymbol:642,hpMax:1000,qi:0,fzqi:100},
 b={...createLocalStockActor("gaara",{slot:"p2",x:p2x,y:570,facing:face}),actorSymbol:symbol,hpMax:1000,qi:0,fzqi:100};
 const rows=[];let freeze=0,tick=0;
 for(let outer=1;outer<=360;outer++){
  if((freeze=Math.max(0,freeze-1))>0)continue;
  tick++;
  const world={mode,stage:XIANSHI_STAGE,camera,tick,outerTick:outer,animation:tick%2===0,actionEnabled:enabled};
  const input={jump:tick===1||keep&&b.inAir,attack:tick===jAt||keep&&tick>jAt&&b.inAir,left:keep&&b.active==="gaara-air-j",skill:tick===skillAt||skillAt>0&&tick>=skillAt&&tick<=skillUntil};
  if(mutate)b=mutate(b,input,tick);
  const i=hook.stepActor(a,b,{},world),g=hook.stepActor(b,i,input,world),pushed=hook.pushBodies(i,g,world);
  if(pushed.p2.active==="gaara-air-u"&&world.animation&&[100,101,102].includes(pushed.p2.frame)){
   const q=pushed.p1,u=pushed.p2;
   assert(!sampleGaaraAirU(entry.gaaraAir,u,{...q,hitGap:1},world));
   assert(!sampleGaaraAirU(entry.gaaraAir,u,{...q,isTouchSide:true},world));
   if(q.gaaraAirJToken)assert(!sampleGaaraAirU(entry.gaaraAir,u,{...q,gaaraAirJToken:{...q.gaaraAirJToken}},world),"forged J victim cannot be followed");
  }
  const result=hook.resolveContacts(pushed.p1,pushed.p2,world);
  const state=pushed.p2.gaaraAirJ,grant=hasGaaraAirUSkillGrant(entry.gaaraAir,state);
  if(grant)assert(!hasGaaraAirUSkillGrant(entry.gaaraAir,{...state}),"an unsigned copy cannot grant U");
  if(state&&pushed.p2.frame===84&&world.animation){
   assert(!sampleGaaraAirJ(entry.gaaraAir,pushed.p2,{...pushed.p1,isTouchSide:true},world));
   assert(!sampleGaaraAirJ(entry.gaaraAir,pushed.p2,{...pushed.p1,actorSymbol:539},world));
   assert(!sampleGaaraAirJ(entry.gaaraAir,{...pushed.p2,gaaraAirJ:{...state}},pushed.p1,world));
  }
  rows.push({tick,animation:world.animation,input,pre:pushed.p2,p1:result.p1,p2:result.p2,contacts:result.contacts,freeze:result.freeze,grant});
  a=result.p1;b=result.p2;freeze=result.freeze;
  if(tick>180&&a.pose==="idle"&&b.pose==="idle")break;
 }
 return rows;
}
const seen=rows=>rows.filter(r=>r.pre.active==="gaara-air-j"),hits=rows=>rows.flatMap(r=>r.contacts);
const dives=rows=>rows.filter(r=>r.pre.active==="gaara-air-u");
test("original #500 direct airborne U consumes the one air hit and delivers signed tz Type5 once in both directions",()=>{
 for(const face of [-1,1]){
  const rows=duel(face,{jAt:0,skillAt:7}),u=dives(rows),impact=hits(rows);
  assert(u.length,"original signed airborne U must enter from a genuine local jump");
  assert.equal(u[0].pre.gaaraAirU.from,"jump");assert.equal(u[0].pre.frame,96);
  assert.deepEqual([u[0].pre.vecX,u[0].pre.vecY,u[0].pre.dampingY,u[0].pre.gaaraAirU.jumpTimes,u[0].pre.gaaraAirU.airHitTimes],[0,-2,.05,0,0]);
  assert.deepEqual(u.filter(r=>r.pre.gaaraAirU.soundFrame).map(r=>r.pre.gaaraAirU.soundFrame),[98,99]);
  assert.equal(u.find(r=>r.pre.frame===105).pre.actionState,40);
  assert.deepEqual(impact.map(h=>[h.id,h.hitType,h.hitVO.power,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y]),[["tz",5,100,1000,900,face*2,6]]);
  const struck=rows.find(r=>r.contacts.length);assert.equal(struck.freeze,24);
  assert.equal(struck.p1.actionState,22);assert.equal(struck.p1.frame,777);assert.equal(struck.p1.qi,8);assert.equal(struck.p2.qi,22);
  assert(rows.some(r=>r.p1.frame===795));assert(rows.some(r=>r.p1.zhao3Events?.some(e=>e.type==="heavy-floor"&&e.symbol===280&&e.soundId===19)));
  assert(rows.some(r=>r.p1.frame===814));assert(rows.some(r=>r.p1.frame===823));assert.equal(rows.at(-1).p1.frame,1);assert.equal(rows.at(-1).p2.frame,1);
 }
});
test("F87 derived U requires original current J permission, early, stale, wrong shape/disabled stay refused",()=>{
 const derived=duel(-1,{far:true,skillAt:21}),u=dives(derived);assert(u.length,"F87 exact true source grant");
 assert.equal(u[0].pre.gaaraAirU.from,"跳砍");
 assert.equal(derived.filter(r=>r.pre.active==="gaara-air-j").at(-1).pre.frame,87);
 assert.equal(hits(derived).length,0);
 for(const face of [-1,1]){const pair=duel(face,{skillAt:21});const hs=hits(pair);console.log(JSON.stringify({derived:face,hits:hs.map(x=>[x.id,x.hpBefore,x.hpAfter,x.sourceFrame]),u:dives(pair).map(r=>[r.pre.frame,r.p1.frame,r.p1.x,r.p1.canBeHit]).filter((r,i,a)=>i===0||a[i-1][0]!==r[0])}));assert.equal(hs[0].id,"tk");assert.equal(hs[1]?.id,"tz");assert.deepEqual(hs.map(x=>x.hpAfter),[960,860]);assert.equal(pair.at(-1).p1.frame,1);assert.equal(pair.at(-1).p2.frame,1);}
 const early=duel(-1,{far:true,skillAt:16}),late=duel(-1,{far:true,skillAt:29});
 assert.equal(dives(early).length,0);assert.equal(dives(late).length,0);
 for(const opts of [{mode:22},{symbol:539},{enabled:false},{mutate:(a,i)=>i.skill?{...a,move:{...a.move}}:a}])assert.equal(dives(duel(-1,{far:true,jAt:0,skillAt:7,...opts})).length,0);
 const forged=duel(-1,{far:true,skillAt:21,mutate:(a,i)=>i.skill?{...a,gaaraAirJ:{...a.gaaraAirJ}}:a});assert.equal(dives(forged).length,0);
});
