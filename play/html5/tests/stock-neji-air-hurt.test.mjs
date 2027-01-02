import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadOriginalArcadeSecondFighter,isOriginalArcadeSecondFighter} from "../core/original-arcade-second-stage.mjs";
import {createTrainingCandidateHooks} from "../core/stock-training-candidate-lane.mjs";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
import {hasNejiAirUSkillGrant,readNejiAirJHitVO,sampleNejiAirJ} from "../core/stock-neji-air-j.mjs";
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

import {readStockFirstJFrame} from "../core/stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "../core/stock-second-j.mjs";
import {sampleNejiAirCounter} from "../core/stock-gaara-air-dash-hurt.mjs";
import {hasNejiAirMovementReceipt} from "../core/jump-preview-state.mjs";
import {isNejiAirJ} from "../core/stock-neji-air-j.mjs";
import {isNejiAirU} from "../core/stock-neji-air-u.mjs";
import {isNejiAirDashReceipt,hasNejiAirDashBishaGrant} from "../core/stock-ground-dash.mjs";
const dashBody=a=>isNejiAirDashReceipt(entry.dash,a.nejiDash)?entry.dash.body(a):null;
function route({face=-1,dist=35,kind="jump",p1Attack=1,actAt=7,x=face===-1?640:460,p1Y=570,max=150,superFrom=0,superTo=0}={}){
 let b={...createLocalStockActor("neji",{slot:"p2",x,y:570,facing:face}),hpMax:1000,qi:300,fzqi:100,energy:100,energyMax:100},
 a={...createLocalStockActor("ichigo",{slot:"p1",x:x+face*dist,y:p1Y,facing:-face}),hpMax:1000,qi:0,fzqi:100};
 let tick=0,freeze=0;const rows=[];
 for(let outer=1;outer<=max;outer++){
  if((freeze=Math.max(0,freeze-1))>0)continue;tick++;
  const world={mode:40,stage:XIANSHI_STAGE,camera,tick,outerTick:outer,animation:tick%2===0,actionEnabled:true};
  const ctl={jump:tick===1,attack:kind==="neji-air-j"&&tick===actAt,skill:kind==="neji-air-u"&&tick===actAt,dash:kind==="dash"&&tick===actAt,super:tick>=superFrom&&tick<=superTo};
  const i=hook.stepActor(a,b,{attack:tick===p1Attack},world),g=hook.stepActor(b,i,ctl,world),pushed=hook.pushBodies(i,g,world),c=pushed.p1,v=pushed.p2;
  const mark=c.active==="attack"&&c.cachedBodyFrame===c.frame&&readStockFirstJFrame("ichigo",c.frame)?.attack;
  const box=v.cachedBodyFrame===v.frame&&(v.active==="neji-air-j"||v.active==="neji-air-u"?entry.nejiAir.bodyArea(v.frame,v.x,v.y,v.facing):v.active==="move"&&v.inAir?entry.movement.bodyArea(v.frame,v.x,v.y,v.facing):v.active==="dash"?dashBody(v):null);
  const overlap=mark&&box&&stockSecondJIntersection(stockSecondJWorldRect(mark,c),{left:box.x,top:box.y,right:box.x+box.width,bottom:box.y+box.height});
  const sample=sampleNejiAirCounter(entry,c,v,world);
  if(sample){for(const wrong of [{...v,actorSymbol:500},{...v,isTouchSide:true},{...v,hp:40},{...v,cachedBodyFrame:v.frame-1},{...v,isAllowBeHit:false},{...v,move:{...v.move},nejiDash:{...v.nejiDash},nejiAirJ:{...v.nejiAirJ},nejiAirU:{...v.nejiAirU}}])assert(!sampleNejiAirCounter(entry,c,wrong,world));assert(!sampleNejiAirCounter(entry,{...c,actionLabel:"砍2"},v,world));assert(!sampleNejiAirCounter(entry,c,v,{...world,mode:22}));}
  const result=hook.resolveContacts(c,v,world);rows.push({tick,animation:world.animation,v,c,overlap:overlap||null,hits:result.contacts,post:result.p2,p1:result.p1,freeze:result.freeze,ctl});
  a=result.p1;b=result.p2;freeze=result.freeze;
 }
 return rows;
}
const witness=r=>({tick:r.tick,active:r.v.active,frame:r.v.frame,p1Frame:r.c.frame,x:r.v.x,y:r.v.y,overlap:r.overlap,canHit:r.v.canBeHit,allowHit:r.v.isAllowBeHit,hits:r.hits.map(h=>h.id),hp:r.post.hp});

const kinds=["jump","neji-air-j","neji-air-u","dash"];
test("ordinary #539 genuine low air J1 contacts and original recovery retain paid budgets",()=>{
 for(const face of [-1,1])for(const kind of kinds){
  const rows=route({face,dist:kind==="dash"?240:35,kind,p1Attack:kind==="dash"?15:1});
  const row=rows.find(q=>q.animation&&q.overlap&&q.v.inAir&&q.v.active===(kind==="jump"?"move":kind)&&(!kind.startsWith("neji-air")||!entry.nejiAir.attackId(q.v.frame))&&(kind!=="dash"||q.v.frame>=35));assert(row);console.log(JSON.stringify({kind,face,source:{...witness(row),actorSymbol:row.v.actorSymbol??null,ownerSymbol:row.c.actorSymbol??null}}));
  assert(kind==="jump"?row.v.actorSymbol==null:row.v.actorSymbol===539);
  const hs=rows.flatMap(q=>q.hits),h=hs[0],v=row.post,budgets=kind==="jump"?[1,1]:kind==="dash"?[0,1]:[0,0];assert.equal(hs.length,1);
  assert(kind==="jump"?!hasNejiAirMovementReceipt(row.v.move):kind==="dash"?!isNejiAirDashReceipt(entry.dash,row.v.nejiDash):kind==="neji-air-j"?!isNejiAirJ(entry.nejiAir,row.v.nejiAirJ):!isNejiAirU(entry.nejiAir,row.v.nejiAirU));
  assert.deepEqual([h.attacker,h.target,h.hitVO.power,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y,row.freeze],["p1","p2",40,1000,960,-3*face,-3,3]);
  assert.deepEqual([v.frame,v.actionState,v.active,v.vecY,v.nejiAirDashHurt.jumpTimes,v.nejiAirDashHurt.airHitTimes],[962,21,"candidate-hurt",-3,...budgets]);
  assert.equal(v.nejiAirDashHurt.from,kind==="jump"?"jump":kind==="dash"?"dash":kind.slice(5));assert.equal(v.nejiAirDashHurt.fromFrame,row.v.frame);
  const later=rows.filter(q=>q.tick>row.tick),hurt=later.filter(q=>q.post.active==="candidate-hurt");assert(hurt.length&&hurt.every(q=>q.post.jumpTimes===budgets[0]&&q.post.airHitTimes===budgets[1]&&q.post.isApplyG&&q.post.frame>=962&&q.post.frame<=969));
  assert(later.some(q=>q.post.y<v.y));assert(hurt.some(q=>q.post.hurtAge>=4&&q.post.canBeHit===true));assert(hurt.some(q=>q.post.hurtAge<4&&q.post.canBeHit===false));
  assert.deepEqual([later.at(-1).post.frame,later.at(-1).post.y,later.at(-1).post.hp],[1,570,960]);
 }
});
test("F29 warm Bisha flags are not consumed by air dash; F33 clearAction retires all, even full qi I",()=>{
 const rows=route({dist:190,kind:"dash",p1Attack:100,superFrom:10,superTo:39}),active=rows.filter(q=>q.v.active==="dash"&&q.animation);assert(active.length>0);
 for(const q of active){const f=q.v.frame,g=q.v.nejiDash.bishaGrants;assert.deepEqual(g,f>=29&&f<33?["normal","up","super"]:[]);assert.equal(q.v.qi,300);}
 assert(active.some(q=>q.ctl.super&&q.v.frame===29&&q.v.actionState===15));assert(active.some(q=>q.ctl.super&&q.v.frame===33&&q.v.actionState===0));
 assert(rows.every(q=>!([12,13].includes(q.v.actionState))));assert.equal(rows.at(-1).post.y,570);
});

test("last signed F39 hot body still hits once; F33–34 source has no body despite cleared cross and permission",()=>{
 for(const face of [-1,1]){
  const cold=route({kind:"dash",face,dist:240,p1Attack:13});const marker=cold.filter(q=>q.animation&&[33,34].includes(q.v.frame)&&[131,132].includes(q.c.frame));assert(marker.length&&marker.every(q=>!dashBody(q.v)&&q.hits.length===0));
  const hot=route({kind:"dash",face,dist:240,p1Attack:25}),hit=hot.find(q=>q.hits.some(h=>h.attacker==="p1"&&h.target==="p2"));assert(hit);assert.equal(hit.v.frame,39);assert.equal(hit.post.hp,960);assert.deepEqual([hit.post.nejiAirDashHurt.jumpTimes,hit.post.nejiAirDashHurt.airHitTimes],[0,1]);
 }
});
test("three low original platform-edge interruptions retain real ungrounded fall budgets, only truthfully landing re-arms",()=>{
 for(const kind of ["jump","neji-air-j","neji-air-u"]){
  const rs=route({x:320,face:-1,dist:42,p1Attack:43,p1Y:XIANSHI_STAGE.floors[0].y,actAt:50,kind,max:205});
  const h=rs.find(q=>q.hits.some(h=>h.attacker==="p1"&&h.target==="p2")),resume=h&&rs.find(q=>q.tick>h.tick&&q.post.active==="move"&&q.post.inAir&&q.post.move?.evidence.event==="neji-air-hurt-resume");
  assert(h&&resume);const prior=kind==="jump"?[1,1]:[0,0];assert.deepEqual([resume.post.frame,resume.post.move.jumpState.jumpTimes,resume.post.move.jumpState.airHitTimes],[60,...prior]);assert(resume.post.y<570);
  assert(rs.some(q=>q.tick>resume.tick&&q.post.move?.jumpState?.phase==="landing"&&q.post.y===570&&q.post.move.jumpState.jumpTimes===2&&q.post.move.jumpState.airHitTimes===1));assert.equal(h.post.nejiAirInterruptedCue,null);
  console.log(JSON.stringify({kind,contact:[h.tick,h.v.frame,h.v.y],recover:[resume.tick,resume.post.frame,resume.post.y],budgets:prior}));
 }
});
