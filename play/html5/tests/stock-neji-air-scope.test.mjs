import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadOriginalArcadeSecondFighter,isOriginalArcadeSecondFighter} from "../core/original-arcade-second-stage.mjs";
import {createTrainingCandidateHooks} from "../core/stock-training-candidate-lane.mjs";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";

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

import {hasStockAirStrikeGrant} from "../core/jump-preview-state.mjs";

// Real playback hook, ordinary default actors (including omitted actorSymbol).
// No scripted HP/qi/frame or private movement grant injection; only actual sampled controls.
function route({x=640,dist=300,max=240,view=camera,input=t=>({jump:t===1})}={}){
 let b={...createLocalStockActor("neji",{slot:"p2",x,y:570,facing:-1}),hpMax:1000,qi:300,fzqi:100,energy:100,energyMax:100},a={...createLocalStockActor("ichigo",{slot:"p1",x:x-dist,y:570,facing:1}),hpMax:1000,qi:300,fzqi:100};
 let tick=0,freeze=0;const rs=[];
 for(let outer=1;outer<=max;outer++){
  if((freeze=Math.max(0,freeze-1))>0)continue;tick++;
  const world={mode:40,stage:XIANSHI_STAGE,camera:view,tick,outerTick:outer,animation:tick%2===0,actionEnabled:true},sample=input(tick,b,rs),i=hook.stepActor(a,b,{},world),g=hook.stepActor(b,i,sample,world),pushed=hook.pushBodies(i,g,world),h=hook.resolveContacts(pushed.p1,pushed.p2,world);
  rs.push({tick,sample,v:pushed.p2,post:h.p2,hits:h.contacts,grant:hasStockAirStrikeGrant(pushed.p2.move,"neji")});a=h.p1;b=h.p2;freeze=h.freeze;
 }
 return rs;
}
const starts=(r,k)=>r.filter((q,i)=>q.v.active===k&&r[i-1]?.v.active!==k),state=k=>k==="attack"?"neji-air-j":"neji-air-u";
const describe=(rows,k)=>starts(rows,k).map(q=>[q.tick,q.v.frame,q.v.y]);
test("ordinary #539 direction and simultaneous attack/skill/jump/dash air input priority follows native controller",()=>{
 for(const extra of [{up:true},{down:true},{up:true,jump:true},{down:true,jump:true},{skill:true},{dash:true}]){
  const r=route({input:t=>({jump:t===1,...(t===7?{attack:true,...extra}:{})})});
  assert.equal(starts(r,"neji-air-j").length,1,JSON.stringify(extra));assert.equal(starts(r,"neji-air-u").length,0);assert.equal(starts(r,"dash").length,0);
 }
 for(const extra of [{up:true},{down:true},{up:true,jump:true},{down:true,jump:true},{dash:true}]){
  const r=route({input:t=>({jump:t===1,...(t===7?{skill:true,...extra}:{})})});
  assert.equal(starts(r,"neji-air-u").length,1,JSON.stringify(extra));assert.equal(starts(r,"neji-air-j").length,0);assert.equal(starts(r,"dash").length,0);
 }
 const cold=route({input:t=>({jump:t===1,...(t===7?{down:true,dash:true}:{})})});assert.equal(starts(cold,"dash").length,0,"ordinary dash not S+L; special ghost scope separate");
 const i=route({input:t=>({jump:t===1,...(t===7?{super:true}:{})})});assert.equal(starts(i,"neji-air-j").length+starts(i,"neji-air-u").length+starts(i,"dash").length,0);assert(i.every(q=>q.v.qi===300));
});
test("native air dash retains one unspent attack; it is spent once and only true landing re-arms a following jump",()=>{
 for(const key of ["attack","skill"]){
  let did=false,after=false,landed=false,launched=false;
  const r=route({input:(t,b,prior)=>{
   if(t===1)return {jump:true};if(t===23)return {dash:true};
   if(!did&&prior.some(q=>q.v.active==="dash")&&b.active==="move"&&b.inAir){did=true;return {[key]:true};}
   if(did&&!landed&&b.active==="move"&&b.inAir&&b.move?.jumpState?.airHitTimes===0){after=true;return {[key]:true,jump:true,dash:true};}
   if(did&&!landed&&b.active==="move"&&b.frame>=65&&b.frame<=69&&!b.inAir)landed=true;
   if(landed&&!launched&&b.active==="move"&&b.frame===1){launched=true;return {jump:true};}
   if(launched&&b.active==="move"&&b.frame===50&&b.inAir)return {[key]:true};
   return {};
  }});
  const k=state(key);console.log(JSON.stringify({dashAir:key,did,after,landed,launched,starts:describe(r,k),dash:describe(r,"dash")}));
  assert(did&&after&&landed&&launched);assert.equal(starts(r,k).length,2);assert.equal(starts(r,"dash").length,1);
 }
});
test("ordinary #539 S+K lower floor rejects; genuine roof drop retains one J/U and actual landing re-arms",()=>{
 const ground=route({input:t=>({jump:t===1,down:t===1})});assert(ground.every(r=>r.v.frame===1));
 for(const key of ["attack","skill"]){
  let dropped=false,didAir=false;
  const rs=route({x:220,dist:190,view:{zoom:1,targetRect:{x:0,y:0,width:800,height:600}},input:(t,b)=>{
   if(t===1)return {jump:true};
   if(!dropped&&b.frame===1&&b.y<570&&b.grounded){dropped=true;return {down:true,jump:true};}
   if(dropped&&!didAir&&b.inAir&&hasStockAirStrikeGrant(b.move,"neji")){didAir=true;return {[key]:true};}
   return {};
  }});
  const ds=rs.filter(q=>q.v.move?.jumpState?.phase==="drop"),entered=starts(rs,state(key));
  console.log(JSON.stringify({platform:key,dropped,didAir,drop:ds.map(q=>[q.tick,q.v.y,q.v.move.jumpState.jumpTimes,q.v.move.jumpState.airHitTimes]),entered:describe(rs,state(key)),last:[rs.at(-1).v.frame,rs.at(-1).v.y]}));
  assert(dropped&&didAir&&ds.length&&ds.every(q=>q.v.move.jumpState.jumpTimes===0&&q.v.move.jumpState.airHitTimes===1));assert.equal(entered.length,1);
  assert(rs.some(q=>q.v.move?.jumpState?.phase==="landing"&&q.v.y===570&&q.v.move.jumpState.jumpTimes===2&&q.v.move.jumpState.airHitTimes===1));assert.equal(rs.at(-1).v.frame,1);
 }
});
