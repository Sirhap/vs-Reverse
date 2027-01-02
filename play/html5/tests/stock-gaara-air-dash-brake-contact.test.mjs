import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
// Standalone source test: when not under play/html5/tests, set BVN_RUNTIME_ROOT.
const runtime=process.env.BVN_RUNTIME_ROOT?pathToFileURL(resolve(process.env.BVN_RUNTIME_ROOT)+"/"):new URL("../",import.meta.url);
const load=name=>import(new URL("core/"+name,runtime));
const {loadOriginalArcadeSecondFighter,isOriginalArcadeSecondFighter}=await load("original-arcade-second-stage.mjs");
const {createTrainingCandidateHooks}=await load("stock-training-candidate-lane.mjs");
const {createLocalStockActor}=await load("local-duel-actors.mjs");
const {XIANSHI_STAGE}=await load("xianshi-stage.mjs");
const {isGaaraAirDashReceipt,isGaaraAirDashBrake}=await load("stock-ground-dash.mjs");
const {sampleGaaraAirDashCounter}=await load("stock-gaara-air-dash-hurt.mjs");
const {readStockFirstJFrame,readStockFirstJHitVO}=await load("stock-first-j.mjs");
const {stockSecondJIntersection,stockSecondJWorldRect}=await load("stock-second-j.mjs");

// Real local signed bytes and actual candidate hook. Browser raster/PCM decode
// are mocked here; real audio/visual acceptance is a separate browser test.
const assets=new URL("assets/",runtime);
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
  let o=12,fmt=null,data=0;while(o+8<=b.length){const k=b.toString("ascii",o,o+4),n=b.readUInt32LE(o+4);o+=8;if(k==="fmt ")fmt=[b.readUInt16LE(o+2),b.readUInt32LE(o+4),b.readUInt16LE(o+14)];if(k==="data")data=n;o+=n+(n%2);}
  assert(fmt&&data);return buffers({numberOfChannels:fmt[0],sampleRate:fmt[1],length:data/(fmt[0]*fmt[2]/8)});}};
 entry=await loadOriginalArcadeSecondFighter({id:"gaara",seat:2,training:true});assert(isOriginalArcadeSecondFighter(entry,"gaara"),JSON.stringify(calls));
}finally{for(const [k,d] of old)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
const hook=createTrainingCandidateHooks(entry),camera={zoom:1,targetRect:{x:250,y:0,width:800,height:600}};
assert(hook);


// No actor frame, coordinate, hurt or receipt is injected after initialization.
// Real candidate hooks execute P1 then P2, then body push and contact resolution.
// Fixed initial position and input timing intentionally make source J1 overlap
// the signed F34/F35/F39 dash body, without browser, audio or rendering claims.
function duel(jAt,{mirror=false,check=null}={}){
 let p1={...createLocalStockActor("ichigo",{slot:"p1",x:mirror?648:452,y:570,facing:mirror?-1:1}),actorSymbol:642,hpMax:1000,qi:0,fzqi:100};
 let p2={...createLocalStockActor("gaara",{slot:"p2",x:mirror?460:640,y:570,facing:mirror?1:-1}),actorSymbol:500,hpMax:1000,qi:0,fzqi:100,energy:100,energyMax:100};
 let tick=0,freeze=0;const rows=[];
 for(let outer=1;outer<=180;outer++){
  if((freeze=Math.max(0,freeze-1))>0)continue;
  tick++;
  const world={mode:40,stage:XIANSHI_STAGE,camera,tick,outerTick:outer,animation:tick%2===0,actionEnabled:true};
  const i=hook.stepActor(p1,p2,{attack:tick===jAt},world);
  const g=hook.stepActor(p2,i,{jump:tick===1,dash:tick>1&&tick<=12&&p2.inAir},world);
  const pushed=hook.pushBodies(i,g,world),a=pushed.p1,b=pushed.p2;
  const marker=a.active==="attack"&&a.cachedBodyFrame===a.frame&&readStockFirstJFrame("ichigo",a.frame)?.attack;
  const dash=b.active==="dash"&&isGaaraAirDashReceipt(entry.dash,b.gaaraDash)&&b.cachedBodyFrame===b.frame;
  const bb=dash&&entry.dash.body(b),ar=marker&&stockSecondJWorldRect(marker,a);
  const overlap=ar&&bb&&stockSecondJIntersection(ar,{left:bb.x,top:bb.y,right:bb.x+bb.width,bottom:bb.y+bb.height});
  check?.(a,b,world,overlap);
  const result=hook.resolveContacts(a,b,world);
  rows.push({tick,outer,pre:b,p1:a,overlap:overlap||null,post:result.p2,p1after:result.p1,freeze:result.freeze,contacts:result.contacts});
  p1=result.p1;p2=result.p2;freeze=result.freeze;
  if(tick>50&&p2.pose==="idle"&&p2.frame===1&&p2.y===570)break;
 }
 return rows;
}
const contacts=rows=>rows.flatMap(r=>r.contacts);
function witness(r){return {tick:r.tick,outer:r.outer,F:r.pre.frame,ATK:r.p1.frame,y:r.pre.y,overlap:r.overlap,canHit:r.pre.isAllowBeHit,hits:r.contacts.length,HP:r.post.hp};}

test("ordinary Ichigo J1 source body overlap F33–34 never hits invulnerable #500",()=>{
 const rows=duel(13),pre=rows.filter(r=>[33,34].includes(r.pre.frame)&&r.overlap);
 assert(pre.some(r=>r.pre.frame===34));
 console.log("negative",JSON.stringify(pre.map(witness)));
 assert(pre.every(r=>r.pre.canBeHit===false&&r.pre.isAllowBeHit===false));
 assert.equal(contacts(rows).length,0);
 assert.equal(rows.at(-1).post.hp,1000);
});

for(const [target,jAt] of [[35,15],[39,25]])test("ordinary Ichigo J1 positive overlap on #500 F"+target+" brake hits exactly once, restores gravity and finishes airborne hurt",()=>{
 const rows=duel(jAt),pre=rows.find(r=>r.pre.frame===target&&r.overlap);
 assert(pre,"actual K/L and J input must yield signed dash-body overlap");
 assert.equal(pre.pre.isAllowBeHit,true);
 assert.equal(pre.pre.move.jumpState.jumpTimes,0);
 assert(pre.overlap.width>0&&pre.overlap.height>0);
 console.log("positive",JSON.stringify(witness(pre)));
 if(target===35){
  const before=rows.filter(r=>r.tick<pre.tick&&r.pre.frame===34&&r.overlap);
  assert(before.length>0&&before.every(r=>r.pre.isAllowBeHit===false&&r.contacts.length===0));
  console.log("before-brake",JSON.stringify(before.map(witness)));
 }
 const hs=contacts(rows),h=pre.contacts[0];
 assert.equal(hs.length,1,"native F"+target+" brake must admit one original signed J1, not zero or repeated hits");
 assert(h&&h.hitVO===readStockFirstJHitVO("ichigo")&&h.kind==="hit"&&h.attacker==="p1"&&h.target==="p2");
 assert.deepEqual([h.hitVO.power,h.hpBefore,h.hpAfter,h.hurtVelocity.y],[40,1000,960,-3]);
 assert.deepEqual([pre.freeze,pre.p1after.qi,pre.post.qi],[3,6.800000000000001,3.2]);
 assert(!isGaaraAirDashBrake(entry.dash,pre.pre),"interrupted signed live receipt cannot be replayed");
 const v=pre.post;assert.equal(v.jumpTimes,0,"same hit callback keeps the spent native jump state");
 assert.deepEqual([v.hp,v.active,v.actionState,v.frame,v.vecY,v.inAir,v.grounded,v.isApplyG,v.gravityEnabled,v.isCross,v.airDash],[960,"candidate-hurt",21,1005,-3,true,false,true,true,false,false]);
 // Do not assume a particular implementation-specific air-hurt receipt name.
 // The visible motion must be physical (Y decreases from -3 kick before landing),
 // and whenever the authenticated fall move becomes visible, spent jumps stay zero.
 const later=rows.filter(r=>r.tick>pre.tick);
 assert(later.some(r=>r.post.y<v.y),"airborne hurt must move vertically; frozen Y is not an air reaction");
 assert(later.filter(r=>r.post.active==="move"&&r.post.inAir).every(r=>r.post.move?.jumpState?.jumpTimes===0));
 assert(later.every(r=>r.post.hp===960),"no extra hit while the same J active marker is retained");
 const hurt=later.filter(r=>r.post.active==="candidate-hurt");assert(hurt.every(r=>r.post.isApplyG&&r.post.jumpTimes===0&&r.post.frame>=1005&&r.post.frame<=1012));
 assert(hurt.some(r=>r.post.hurtAge>=4&&r.post.canBeHit===true));
 assert(hurt.some(r=>r.post.hurtAge<4&&r.post.canBeHit===false));
 const end=later.at(-1).post;
 assert.deepEqual([end.frame,end.pose,end.y,end.grounded,end.hp],[1,"idle",570,true,960]);
 console.log("recovery",JSON.stringify({startY:v.y,minY:Math.min(...later.map(r=>r.post.y)),resume:later.filter(r=>r.post.active==="move"&&r.post.inAir).map(r=>[r.tick,r.post.frame,r.post.move.jumpState.jumpTimes]),end:[end.frame,end.y,end.hp]}));
});

test("mirrored actual brake contact reverses hurt X and rejects forged receipt, wrong attack, role and unsupported wall",()=>{
 let checked=false;
 const rows=duel(15,{mirror:true,check:(a,b,world,r)=>{
  if(checked||!world.animation||b.frame!==35||!r)return;
  const hit=sampleGaaraAirDashCounter(entry,a,b,world);assert(hit);checked=true;
  for(const wrong of [{...b,gaaraDash:{...b.gaaraDash}},{...b,actorSymbol:539},{...b,isTouchSide:true},{...b,isAllowBeHit:false},{...b,hp:40},{...b,cachedBodyFrame:34}]){
   assert.equal(sampleGaaraAirDashCounter(entry,a,wrong,world),null);
  }
  assert.equal(sampleGaaraAirDashCounter(entry,{...a,actionLabel:"砍2"},b,world),null);
  assert.equal(sampleGaaraAirDashCounter(entry,a,b,{...world,mode:22}),null);
 }});
 assert(checked);const h=contacts(rows);
 assert.equal(h.length,1);assert.deepEqual([h[0].hurtVelocity.x,h[0].hurtVelocity.y,rows.at(-1).post.hp],[-3,-3,960]);
 assert.equal(rows.at(-1).post.frame,1);assert.equal(rows.at(-1).post.y,570);
});
