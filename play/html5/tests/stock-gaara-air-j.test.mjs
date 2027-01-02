import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadOriginalArcadeSecondFighter,isOriginalArcadeSecondFighter} from "../core/original-arcade-second-stage.mjs";
import {createTrainingCandidateHooks} from "../core/stock-training-candidate-lane.mjs";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
import {hasGaaraAirUSkillGrant,isGaaraAirJ,readGaaraAirJHitVO,sampleGaaraAirJ} from "../core/stock-gaara-air-j.mjs";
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
function duel(face,{far=false,mode=40,symbol=500,enabled=true,jAt=7,keep=false,mutate=null}={}){
 const p2x=face===-1?640:460,p1x=p2x+face*(far?190:45);
 let a={...createLocalStockActor("ichigo",{slot:"p1",x:p1x,y:570,facing:-face}),actorSymbol:642,hpMax:1000,qi:0,fzqi:100},
 b={...createLocalStockActor("gaara",{slot:"p2",x:p2x,y:570,facing:face}),actorSymbol:symbol,hpMax:1000,qi:0,fzqi:100};
 const rows=[];let freeze=0,tick=0;
 for(let outer=1;outer<=210;outer++){
  if((freeze=Math.max(0,freeze-1))>0)continue;
  tick++;
  const world={mode,stage:XIANSHI_STAGE,camera,tick,outerTick:outer,animation:tick%2===0,actionEnabled:enabled};
  const input={jump:tick===1||keep&&b.inAir,attack:tick===jAt||keep&&tick>jAt&&b.inAir,left:keep&&b.active==="gaara-air-j",skill:false};
  if(mutate)b=mutate(b,input,tick);
  const i=hook.stepActor(a,b,{},world),g=hook.stepActor(b,i,input,world),pushed=hook.pushBodies(i,g,world);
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
  if(tick>100&&a.pose==="idle"&&b.pose==="idle")break;
 }
 return rows;
}
const seen=rows=>rows.filter(r=>r.pre.active==="gaara-air-j"),hits=rows=>rows.flatMap(r=>r.contacts);
test("Gaara ordinary signed air J uses its own F80–91, native hit and mirrored vector, no second hit",()=>{
 for(const face of [-1,1]){
  const rows=duel(face),air=seen(rows),hit=hits(rows);
  assert(air.length,"original ordinary #500 air J must enter live source jump");
  assert.deepEqual(hit.map(h=>[h.id,h.hitVO.power,h.hitVO.hitType,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y]),[["tk",40,2,1000,960,3*face,3]]);
  const cue=air.find(r=>r.pre.gaaraAirJ?.soundFrame===82),grant=air.find(r=>r.pre.frame===87);
  assert(cue&&grant&&grant.grant);assert(air.every(r=>r.grant===(r.pre.frame>=87)));assert.deepEqual([cue.pre.vecY,cue.pre.dampingY,cue.pre.gaaraAirJ.jumpTimes,cue.pre.gaaraAirJ.airHitTimes],[-2,.2,0,0]);
  assert.equal(air.filter(r=>r.pre.gaaraAirJ?.soundFrame===82).length,1);
  assert(hit[0].sourceFrame===84||hit[0].sourceFrame===85);
  const struck=rows.find(r=>r.contacts.length);assert.equal(struck.freeze,3);
  assert.deepEqual([struck.p1.actionState,struck.p1.frame,struck.p1.vecX,struck.p1.vecY,struck.p1.canBeHit,struck.p1.hurtHold],[21,777,3*face,3,false,15]);
  assert.equal(struck.p1.qi,3.2);assert.equal(struck.p2.qi,6.800000000000001);assert(rows.some(r=>r.p1.frame===784));
  assert(rows.every(r=>!r.p2.move?.jumpState||r.p2.active!=="move"||!r.p2.inAir||r.tick<cue.tick||r.p2.move.jumpState.airHitTimes===0));
  console.log(JSON.stringify({face,entry:[air[0].tick,air[0].pre.frame],cue:cue.tick,hit:[struck.tick,hit[0].sourceFrame,hit[0].hpAfter],grant:[grant.tick,grant.pre.frame],return:rows.find(r=>r.p2.active==="move"&&r.p2.move?.evidence.event==="action-end")?.tick,recovery:rows.at(-1).p2.frame}));
  assert.equal(rows.at(-1).p2.frame,1);assert.equal(rows.at(-1).p2.y,570);
 }
});
test("far air J whiffs, solo J clears horizontal grants and remaining jumps; fake jump/disabled/mode/wrong role stay rejected",()=>{
 const rows=duel(-1,{far:true,keep:true}),air=seen(rows);
 assert(air.length);assert.equal(hits(rows).length,0);assert(air.every(r=>r.pre.gaaraAirJ?.jumpTimes===0&&r.pre.gaaraAirJ?.airHitTimes===0));
 assert.equal(new Set(air.map(r=>r.pre.x)).size,1,"source air J clears horizontal movement");
 for(const opts of [{mode:22},{symbol:539},{enabled:false},{mutate:(a,i)=>i.attack?{...a,move:{...a.move}}:a}])assert.equal(seen(duel(-1,{...opts,far:true})).length,0);
});

test("explicitly registered #500 air pack preserves original F82 mono outPoint and F99 stereo source envelope",()=>{
 const p=entry.gaaraAir;assert(isOriginalGaaraAir(p));
 const full=entry.firstJ.sound(58),j=p.sound(82),u1=p.sound(98),u2=p.sound(99),raw80=p.sound(80);
 assert.deepEqual([j.sampleRate,j.numberOfChannels,j.length],[44100,1,5286]);
 assert(j.getChannelData(0).every((v,i)=>v===full.getChannelData(0)[i]));
 assert.deepEqual([u1.sampleRate,u1.numberOfChannels,u1.length],[22050,1,5292]);
 assert.deepEqual([u2.sampleRate,u2.numberOfChannels,u2.length],[22050,2,8261]);
 for(const [i,level] of [20369,20665].entries())assert(u2.getChannelData(i).every((v,n)=>v===Math.fround(raw80.getChannelData(0)[n]*level/32768)));
 assert.deepEqual([80,82,84,85,86,87,90,96,100,101,102].map(f=>p.attackId(f)),[null,null,"tk","tk",null,null,null,null,"tz","tz","tz"]);
});
