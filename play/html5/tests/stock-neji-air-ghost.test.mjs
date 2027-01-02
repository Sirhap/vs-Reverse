import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadOriginalArcadeSecondFighter,isOriginalArcadeSecondFighter} from "../core/original-arcade-second-stage.mjs";
import {createTrainingCandidateHooks,drawTrainingCandidateActor} from "../core/stock-training-candidate-lane.mjs";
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

import {hasNejiAirMovementReceipt,hasNejiAirDashGrant} from "../core/jump-preview-state.mjs";
import {isNejiAirJ} from "../core/stock-neji-air-j.mjs";
import {isNejiAirU} from "../core/stock-neji-air-u.mjs";
import {isNejiAirDashReceipt} from "../core/stock-ground-dash.mjs";
import {isFirstGhostActive} from "../core/stock-first-ghost-step.mjs";
// The real candidate hook produces a private role receipt from legal controls.
// Before this adapter exists the host has no Neji ghost path; do not mock an actor.
const module=await import("../core/stock-neji-air-ghost.mjs").catch(e=>{if(e.code==="ERR_MODULE_NOT_FOUND"&&e.url?.endsWith("/stock-neji-air-ghost.mjs"))return {};throw e;});
const ghost=(...args)=>module.stepNejiAirGhost?.(...args)??null;
const start=(kind,face=-1,twice=false)=>{
 const x=face===-1?640:350;let v={...createLocalStockActor("neji",{slot:"p2",x,y:570,facing:face}),hpMax:1000,qi:300,fzqi:100,energy:100,energyMax:100},owner={...createLocalStockActor("ichigo",{slot:"p1",x:x+face*300,y:570,facing:-face}),hpMax:1000,qi:300,fzqi:100};
 for(let t=1;t<=110;t++){
  const sample={jump:t===1||twice&&t===42,attack:kind==="j"&&t===23,skill:kind==="u"&&t===23,dash:kind==="dash"&&t===23},c={mode:40,stage:XIANSHI_STAGE,camera,tick:t,outerTick:t,animation:t%2===0,actionEnabled:true};
  const a=hook.stepActor(owner,v,{},c),b=hook.stepActor(v,a,sample,c),p=hook.pushBodies(a,b,c),z=hook.resolveContacts(p.p1,p.p2,c);owner=z.p1;v=z.p2;
  if(kind==="move"&&v.active==="move"&&v.inAir&&v.y<530&&v.move.jumpState.jumpTimes===(twice?0:1)||kind==="j"&&v.active==="neji-air-j"&&v.frame===79||kind==="u"&&v.active==="neji-air-u"&&v.frame===95||kind==="dash"&&v.active==="dash"&&v.frame===31)return {v,owner,c};
 }
 assert.fail("no authentic role source "+kind);
};
const opts=c=>({...c,canStart:true,world:c.tick,animation:false});
const key=type=>({dash:true,[type]:true});
const authentic=(kind,a)=>kind==="move"?hasNejiAirMovementReceipt(a.move):kind==="j"?isNejiAirJ(entry.nejiAir,a.nejiAirJ):kind==="u"?isNejiAirU(entry.nejiAir,a.nejiAirU):isNejiAirDashReceipt(entry.dash,a.nejiDash);
const snap=g=>g&&[g.frame,g.vecY,g.ghostStep.dashCost,g.ghostStep.jumpTimes,g.qi,g.energy,g.energyOverLoad,g.ghostPhysics.airHitTimes,g.ghostStep.sound];
const run=(g,owner,c)=>{let n=g;for(let i=1;i<=27&&isFirstGhostActive(n);i++){const p=n;n=ghost(n,owner,{}, {...opts(c),world:c.tick+i,animation:i%2===0},entry);assert(n);if(i%2===0&&isFirstGhostActive(n))assert.equal(ghost(p,owner,{}, {...opts(c),world:c.tick+i+1},entry),null,"old exclusive clock may not be replayed");}return n;};
test("ordinary #539 genuine free air, J, U and dash admit only signed up/down ghost, debit once, preserve budgets and retire old receipt",()=>{
 for(const face of [-1,1])for(const kind of ["move","j","u","dash"])for(const type of ["up","down"]){
  const {v,owner,c}=start(kind,face);assert(authentic(kind,v));const g=ghost(v,owner,key(type),opts(c),entry);
  console.log(JSON.stringify({kind,face,type,source:[v.frame,v.y,v.energy,v.qi,v.move?.jumpState?.jumpTimes],result:snap(g)}));assert(g&&isFirstGhostActive(g));assert.equal(g.actorSymbol,539);
  const ordinary=type==="up"&&kind==="move"?30:0,jumps=(kind==="move"&&ordinary===0?1:0)-Number(type==="up"),airHits=["move","dash"].includes(kind)?1:0,expectedE=Math.max(0,v.energy-ordinary-80);
  assert.deepEqual(snap(g),[type==="up"?50:60,type==="up"?-12:15,ordinary,jumps,v.qi-60,expectedE,v.energy-ordinary<80||!!v.energyOverLoad,airHits,"missing-source"]);
  assert.equal(g.facing,face);assert.equal(g.canBeHit,false);assert.equal(g.isCross,true);assert.equal(g.nejiDash,null);assert.equal(g.nejiAirJ,null);assert.equal(g.nejiAirU,null);assert.equal(g.nejiAirInterruptedCue,null);assert(!authentic(kind,v));
  const n=run(g,owner,c);assert(n&&n.active==="move"&&n.ghostStep.phase==="ended"&&n.canBeHit&&!n.isCross&&n.frame===60&&n.gravityEnabled===true&&n.isApplyG===true);assert.equal(n.move.jumpState.jumpTimes,jumps);assert.equal(n.move.jumpState.airHitTimes,airHits);
  assert.equal(n.qi,g.qi);assert(type==="up"?n.ghostStep.steps===13:n.ghostStep.steps<=13);assert(n.ghostStep.sound==="missing-source");
 }
});
test("source boundaries reject copied/wrong shape/role/mode, locked controller, low resources and preserve legal original fallback",()=>{
 for(const kind of ["move","j","u","dash"]){
  const {v,owner,c}=start(kind),o=opts(c),call=(a=v,i=key("up"),ctx=o,e=entry)=>ghost(a,owner,i,ctx,e);
  const fake={...v,move:{...v.move},nejiAirJ:{...v.nejiAirJ},nejiAirU:{...v.nejiAirU},nejiDash:{...v.nejiDash}};
  for(const a of [fake,{...v,actorSymbol:500},{...v,id:"naruto_xianren"},{...v,slot:"p1"},{...v,hitGap:1},{...v,alive:false},{...v,grounded:true},{...v,frame:1},{...v,qi:59},{...v,energy:79,energyOverLoad:true}])assert.equal(call(a),null);
  assert.equal(call(v,key("up"),{...o,mode:22}),null);assert.equal(call(v,key("up"),{...o,canStart:false}),null);assert.equal(call(v,key("up"),{...o,actionEnabled:false}),null);assert.equal(call(v,key("up"),o,{...entry}),null);
  assert.equal(call(v,{dash:true}),null);assert.equal(call(v,{dash:true,up:true,down:true}),null);assert(authentic(kind,v),"failed requests preserve real original action");
 }
 const {v,owner,c}=start("move");const a={...v,energy:20};assert.equal(ghost(a,owner,key("up"),opts(c),entry),null);assert(hasNejiAirDashGrant(a.move));const next=hook.stepActor(a,owner,key("up"),{...c,tick:c.tick+1,outerTick:c.tick+1,animation:false});assert.equal(next.active,"dash","failed ghost leaves native ordinary L");assert.equal(next.energy,0);assert(next.energyOverLoad);
 const twice=start("move",-1,true);assert(!hasNejiAirDashGrant(twice.v.move));const g=ghost(twice.v,twice.owner,key("up"),opts(twice.c),entry);assert.deepEqual(snap(g),[50,-12,0,-1,240,20,false,1,"missing-source"]);
});
test("signed ordinary motion draw and independent original blue shadow pixel transform, no substituted audio",()=>{
 const {v,owner,c}=start("move"),g=ghost(v,owner,key("up"),opts(c),entry);assert(g);
 let draws=[],pixels=null;const record={save(){},restore(){},translate(){},scale(){},drawImage:(...a)=>draws.push(a)};
 const old=Object.getOwnPropertyDescriptor(globalThis,"OffscreenCanvas");
 globalThis.OffscreenCanvas=class {constructor(w,h){this.width=w;this.height=h;}getContext(){return {drawImage(){},getImageData:()=>({data:new Uint8ClampedArray([40,70,90,255,1,2,3,128])}),putImageData(d){pixels=[...d.data];}};}};
 try{assert(drawTrainingCandidateActor(entry,record,g));assert.equal(draws[0][0].width,57);assert.equal(draws[0][0].height,1117);const normal=draws[0][0],normalRect=draws[0].slice(1);draws=[];
  assert(entry.movement.draw(record,g.frame,g.x,g.y,g.facing,g.ghostChildFrame,"ghost"));assert.notEqual(draws[0][0],normal);assert.deepEqual(draws[0].slice(1),normalRect);assert.deepEqual(pixels,[40,70,255,255,1,2,255,128]);assert.equal(g.ghostStep.sound,"missing-source");
 }finally{old?Object.defineProperty(globalThis,"OffscreenCanvas",old):delete globalThis.OffscreenCanvas;}
});
