import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadOriginalArcadeSecondFighter,isOriginalArcadeSecondFighter} from "../core/original-arcade-second-stage.mjs";
import {createTrainingCandidateHooks} from "../core/stock-training-candidate-lane.mjs";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
import {hasNejiAirUSkillGrant,isNejiAirJ,readNejiAirJHitVO,sampleNejiAirJ} from "../core/stock-neji-air-j.mjs";
import {sampleNejiAirU,readNejiAirUHitVO} from "../core/stock-neji-air-u.mjs";
import {isOriginalNejiAirUImpact} from "../core/stock-gaara-air-u-media.mjs";
import {isOriginalNejiAir} from "../core/original-stock-neji.mjs";

// Real local signed bytes and actual candidate hook. Browser raster/PCM decode
// are mocked here; real audio/visual acceptance is a separate browser test.
const assets=new URL("../assets/",import.meta.url);
const old=new Map(["location","fetch","createImageBitmap","OfflineAudioContext","AudioBuffer"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
const buffers=({length,numberOfChannels,sampleRate})=>{const data=Array.from({length:numberOfChannels},()=>new Float32Array(length));return {length,numberOfChannels,sampleRate,getChannelData:i=>data[i],copyToChannel:(a,i)=>data[i].set(a)};};
let entry;const calls=[];
try{
 globalThis.location={origin:assets.origin};
 globalThis.fetch=async url=>{calls.push(url.pathname);assert(url.href.startsWith(assets.href));assert(/\/(stock-heavy-hit-effects|stock-rukia-j3-impact-audio|stock-neji-(?:motion|j1|reactions|air)|candidate-dash\/neji|footsteps|stock-ground-dash-fx|stock-air-dash-fx|garra-effects|garra-hit-audio|ichigo-zhao3-hurt|ichigo-breakfall|round-ko|ko-actors|rukia-air-u-floor-effects|stock-rukia-air-u-floor-audio)\//.test(url.pathname),"only registered signed Neji/footstep resources: "+url.pathname);
  const b=await readFile(url),mime=url.pathname.endsWith(".json")?"application/json":url.pathname.endsWith(".png")?"image/png":url.pathname.endsWith(".wav")?"audio/wav":"audio/mpeg";
  const r=new Response(b,{headers:{"content-type":mime}});Object.defineProperty(r,"url",{value:url.href});return r;};
 globalThis.createImageBitmap=async blob=>{const p=Buffer.from(await blob.arrayBuffer());return {width:p.readUInt32BE(16),height:p.readUInt32BE(20),close(){}};};
 globalThis.AudioBuffer=class{constructor(o){return buffers(o);}};
 globalThis.OfflineAudioContext=class{async decodeAudioData(raw){const b=Buffer.from(raw);if(b.toString("ascii",0,4)!=="RIFF")return buffers({numberOfChannels:2,length:b.length===6167?16128:13824,sampleRate:44100});
  let o=12,fmt=null,data=0,offset=0;while(o+8<=b.length){const k=b.toString("ascii",o,o+4),n=b.readUInt32LE(o+4);o+=8;if(k==="fmt ")fmt=[b.readUInt16LE(o+2),b.readUInt32LE(o+4),b.readUInt16LE(o+14)];if(k==="data"){data=n;offset=o;}o+=n+(n%2);}
  assert(fmt&&data);const result=buffers({numberOfChannels:fmt[0],sampleRate:fmt[1],length:data/(fmt[0]*fmt[2]/8)});
  if(fmt[2]===16)for(let i=0;i<result.length;i++)for(let c=0;c<fmt[0];c++)result.getChannelData(c)[i]=b.readInt16LE(offset+(i*fmt[0]+c)*2)/32768;
  return result;}};
 entry=await loadOriginalArcadeSecondFighter({id:"neji",seat:2,training:true});assert(isOriginalArcadeSecondFighter(entry,"neji"),JSON.stringify(calls));
}finally{for(const [k,d] of old)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
const hook=createTrainingCandidateHooks(entry),camera={zoom:1,targetRect:{x:250,y:0,width:800,height:600}};
assert(hook);
function duel(face,{far=false,mode=40,symbol=539,enabled=true,jAt=7,skillAt=0,skillUntil=0,keep=false,mutate=null}={}){
 const p2x=face===-1?640:460,p1x=p2x+face*(far?190:35);
 let a={...createLocalStockActor("ichigo",{slot:"p1",x:p1x,y:570,facing:-face}),actorSymbol:642,hpMax:1000,qi:0,fzqi:100},
 b={...createLocalStockActor("neji",{slot:"p2",x:p2x,y:570,facing:face}),actorSymbol:symbol,hpMax:1000,qi:0,fzqi:100};
 const rows=[];let freeze=0,tick=0;
 for(let outer=1;outer<=360;outer++){
  if((freeze=Math.max(0,freeze-1))>0)continue;
  tick++;
  const world={mode,stage:XIANSHI_STAGE,camera,tick,outerTick:outer,animation:tick%2===0,actionEnabled:enabled};
  const input={jump:tick===1||keep&&b.inAir,attack:tick===jAt||keep&&tick>jAt&&b.inAir,left:keep&&b.active==="neji-air-j",skill:tick===skillAt||skillAt>0&&tick>=skillAt&&tick<=skillUntil};
  if(mutate)b=mutate(b,input,tick);
  const i=hook.stepActor(a,b,{},world),g=hook.stepActor(b,i,input,world),pushed=hook.pushBodies(i,g,world);
  if(pushed.p2.active==="neji-air-u"&&world.animation&&[98,99,100].includes(pushed.p2.frame)){
   const q=pushed.p1,u=pushed.p2;
   assert(!sampleNejiAirU(entry.nejiAir,u,{...q,hitGap:1},world));
   assert(!sampleNejiAirU(entry.nejiAir,u,{...q,isTouchSide:true},world));
   if(q.nejiAirJToken)assert(!sampleNejiAirU(entry.nejiAir,u,{...q,nejiAirJToken:{...q.nejiAirJToken}},world),"forged J victim cannot be followed");
  }
  const result=hook.resolveContacts(pushed.p1,pushed.p2,world);
  const state=pushed.p2.nejiAirJ,grant=hasNejiAirUSkillGrant(entry.nejiAir,state);
  if(grant)assert(!hasNejiAirUSkillGrant(entry.nejiAir,{...state}),"an unsigned copy cannot grant U");
  if(state&&pushed.p2.frame===80&&world.animation){
   assert(!sampleNejiAirJ(entry.nejiAir,pushed.p2,{...pushed.p1,isTouchSide:true},world));
   assert(!sampleNejiAirJ(entry.nejiAir,pushed.p2,{...pushed.p1,actorSymbol:500},world));
   assert(!sampleNejiAirJ(entry.nejiAir,{...pushed.p2,nejiAirJ:{...state}},pushed.p1,world));
  }
  rows.push({tick,animation:world.animation,input,pre:pushed.p2,p1:result.p1,p2:result.p2,contacts:result.contacts,freeze:result.freeze,grant});
  a=result.p1;b=result.p2;freeze=result.freeze;
  if(tick>180&&a.pose==="idle"&&b.pose==="idle")break;
 }
 return rows;
}
const seen=rows=>rows.filter(r=>r.pre.active==="neji-air-j"),hits=rows=>rows.flatMap(r=>r.contacts);
const dives=rows=>rows.filter(r=>r.pre.active==="neji-air-u");
test("original #539 direct airborne U consumes the one air hit and delivers signed tz Type3 once in both directions",()=>{
 for(const face of [-1,1]){
  const rows=duel(face,{jAt:0,skillAt:7}),u=dives(rows),impact=hits(rows);
  assert(u.length,"original signed airborne U must enter from a genuine local jump");
  assert.equal(u[0].pre.nejiAirU.from,"jump");assert.equal(u[0].pre.frame,94);
  assert.deepEqual([u[0].pre.vecX,u[0].pre.vecY,u[0].pre.dampingY,u[0].pre.nejiAirU.jumpTimes,u[0].pre.nejiAirU.airHitTimes],[0,0,0,0,0]);
  assert.deepEqual(u.filter(r=>r.pre.nejiAirU.soundFrame).map(r=>r.pre.nejiAirU.soundFrame),[99,100]);
  const q=u.find(r=>r.pre.frame===98).pre;assert.deepEqual([q.vecX,q.vecY,q.dampingX,q.dampingY],[4*face,-8,.4,.8]);assert.equal(u.filter(r=>r.pre.nejiAirU.qiDelta===5).length,1);
  assert.deepEqual(impact.map(h=>[h.id,h.hitType,h.hitVO.power,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y]),[["tz",3,110,1000,890,face*3,12]]);
  const struck=rows.find(r=>r.contacts.length);assert.equal(struck.freeze,24);
  assert.equal(struck.p1.actionState,22);assert.equal(struck.p1.frame,777);assert.equal(struck.p1.qi,8.8);assert(Math.abs(struck.p2.qi-23.7)<1e-8);assert.equal(struck.p1.currentHurtDamage,110);
  assert(rows.some(r=>r.p1.frame===795));assert(rows.some(r=>r.p1.zhao3Events?.some(e=>e.type==="heavy-floor"&&e.symbol===280&&e.soundId===19)));
  assert(rows.some(r=>r.p1.frame===814));assert(rows.some(r=>r.p1.frame===823));assert.equal(rows.at(-1).p1.frame,1);assert.equal(rows.at(-1).p2.frame,1);
 }
});
test("F85 derived U requires original current J permission, early, stale, wrong shape/disabled stay refused",()=>{
 const derived=duel(-1,{far:true,skillAt:21}),u=dives(derived);assert(u.length,"F85 exact true source grant");
 assert.equal(u[0].pre.nejiAirU.from,"跳砍");
 assert.equal(derived.filter(r=>r.pre.active==="neji-air-j").at(-1).pre.frame,85);
 assert.equal(hits(derived).length,0);
 for(const face of [-1,1]){const pair=duel(face,{skillAt:21});const hs=hits(pair);console.log(JSON.stringify({derived:face,hits:hs.map(x=>[x.id,x.hpBefore,x.hpAfter,x.sourceFrame]),u:dives(pair).map(r=>[r.pre.frame,r.p1.frame,r.p1.x,r.p1.canBeHit]).filter((r,i,a)=>i===0||a[i-1][0]!==r[0])}));assert.equal(hs[0].id,"tk");assert.equal(hs[1]?.id,"tz");assert.deepEqual(hs.map(x=>x.hpAfter),[970,860]);assert.equal(pair.find(r=>r.contacts[0]?.id==="tz").p1.currentHurtDamage,140);assert.equal(pair.at(-1).p1.frame,1);assert.equal(pair.at(-1).p2.frame,1);}
 const early=duel(-1,{far:true,skillAt:16}),late=duel(-1,{far:true,skillAt:29});
 assert.equal(dives(early).length,0);assert.equal(dives(late).length,0);
 for(const opts of [{mode:22},{symbol:500},{enabled:false},{mutate:(a,i)=>i.skill?{...a,move:{...a.move}}:a}])assert.equal(dives(duel(-1,{far:true,jAt:0,skillAt:7,...opts})).length,0);
 const forged=duel(-1,{far:true,skillAt:21,mutate:(a,i)=>i.skill?{...a,nejiAirJ:{...a.nejiAirJ}}:a});assert.equal(dives(forged).length,0);
});

test("original #539 air U has exact independent PCM and registered Type3, no wrong Type5 asset",async()=>{
 const p=entry.nejiAir,media=entry.nejiAirUImpact;assert(isOriginalNejiAir(p)&&isOriginalNejiAirUImpact(media));
 const first=p.sounds(99)[0],last=p.sounds(100)[0];
 assert.deepEqual([first.sampleRate,first.numberOfChannels,first.length],[22050,1,7224]);
 assert.deepEqual([last.sampleRate,last.numberOfChannels,last.length],[22050,2,8261]);
 const source=await readFile(new URL("../assets/stock-neji-air/sound-85.wav",import.meta.url));let n=12,offset=0,size=0;
 while(n+8<source.length){const tag=source.toString("ascii",n,n+4),z=source.readUInt32LE(n+4);if(tag==="data"){offset=n+8;size=z;}n+=8+z+(z%2);}
 assert.equal(size,8261*2);
 for(const [ch,gain] of [20369,20665].entries())assert(last.getChannelData(ch).every((v,i)=>v===Math.fround(source.readInt16LE(offset+i*2)/32768*gain/32768)));
 assert.deepEqual([94,95,96,97,98,99,100,101,105].map(f=>p.attackId(f)),[null,null,null,null,"tz","tz","tz",null,null]);
 assert(media.impact.audio[9]&&media.impact.image.width===197&&media.impact.image.height===1773);
});
