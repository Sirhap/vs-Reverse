import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadOriginalArcadeSecondFighter,isOriginalArcadeSecondFighter} from "../core/original-arcade-second-stage.mjs";
import {createTrainingCandidateHooks} from "../core/stock-training-candidate-lane.mjs";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
import {hasGaaraAirUSkillGrant,isGaaraAirJ,readGaaraAirJHitVO,sampleGaaraAirJ} from "../core/stock-gaara-air-j.mjs";
import {sampleGaaraAirCounter} from "../core/stock-gaara-air-dash-hurt.mjs";
import {isGaaraAirU} from "../core/stock-gaara-air-u.mjs";
import {readStockFirstJFrame} from "../core/stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "../core/stock-second-j.mjs";
import {hasStockAirStrikeGrant,hasJumpLandingAttack,hasGaaraAirDashGrant,hasGaaraAirMovementReceipt} from "../core/jump-preview-state.mjs";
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

function route({face=-1,dist=45,input=t=>({jump:t===1}),p1Attack=0,x=face===-1?640:460,max=180,view=camera,p1Y=570}={}){
 let b={...createLocalStockActor("gaara",{slot:"p2",x,y:570,facing:face}),actorSymbol:500,hpMax:1000,qi:0,fzqi:100,energy:100,energyMax:100},
 a={...createLocalStockActor("ichigo",{slot:"p1",x:x+face*dist,y:p1Y,facing:-face}),actorSymbol:642,hpMax:1000,qi:0,fzqi:100};
 let tick=0,freeze=0;const rows=[];
 for(let outer=1;outer<=max;outer++){
  if((freeze=Math.max(0,freeze-1))>0)continue;tick++;
  const world={mode:40,stage:XIANSHI_STAGE,camera:view,tick,outerTick:outer,animation:tick%2===0,actionEnabled:true};
  const pre=b,i=hook.stepActor(a,b,{attack:tick===p1Attack},world),g=hook.stepActor(b,i,input(tick,b,rows),world),pushed=hook.pushBodies(i,g,world);
  const c=pushed.p1,v=pushed.p2,mark=c.active==="attack"&&c.cachedBodyFrame===c.frame&&readStockFirstJFrame("ichigo",c.frame)?.attack;
  const frameMatch=v.cachedBodyFrame===v.frame;
  const box=frameMatch&&(v.active==="gaara-air-j"||v.active==="gaara-air-u"?entry.gaaraAir.bodyArea(v.frame,v.x,v.y,v.facing):v.active==="move"&&v.inAir?entry.movement.bodyArea(v.frame,v.x,v.y,v.facing):null);
  const r=mark&&box&&stockSecondJIntersection(stockSecondJWorldRect(mark,c),{left:box.x,top:box.y,right:box.x+box.width,bottom:box.y+box.height});
  const sample=sampleGaaraAirCounter(entry,c,v,world);
  if(sample){
   assert(!sampleGaaraAirCounter(entry,c,{...v,isTouchSide:true},world));
   assert(!sampleGaaraAirCounter(entry,c,{...v,actorSymbol:539},world));
   assert(!sampleGaaraAirCounter(entry,c,{...v,hp:40},world));
   assert(!sampleGaaraAirCounter(entry,c,{...v,cachedBodyFrame:v.frame-1},world));
   assert(!sampleGaaraAirCounter(entry,c,{...v,isAllowBeHit:false},world));
   assert(!sampleGaaraAirCounter(entry,c,{...v,move:{...v.move},gaaraAirJ:{...v.gaaraAirJ},gaaraAirU:{...v.gaaraAirU}},world));
   assert(!sampleGaaraAirCounter(entry,{...c,actionLabel:"砍2"},v,world));
   assert(!sampleGaaraAirCounter(entry,c,v,{...world,mode:22}));
  }
  const result=hook.resolveContacts(c,v,world);rows.push({tick,outer,animation:world.animation,pre,v,c,overlap:r||null,post:result.p2,hits:result.contacts,freeze:result.freeze,p1after:result.p1,grant:hasStockAirStrikeGrant(v.move,"gaara"),landing:hasJumpLandingAttack(v.move),dash:hasGaaraAirDashGrant(v.move)});
  a=result.p1;b=result.p2;freeze=result.freeze;
 }
 return rows;
}
const starts=(r,k)=>r.filter((x,i)=>x.v.active===k&&r[i-1]?.v.active!==k);
test("full native airborne directional and simultaneous priority source matrix",()=>{
 for(const extra of [{up:true},{down:true},{up:true,jump:true},{down:true,jump:true},{skill:true},{dash:true}]){
  const r=route({dist:190,input:t=>({jump:t===1, ...(t===7?{attack:true,...extra}:{})})});
  assert.equal(starts(r,"gaara-air-j").length,1,JSON.stringify(extra));assert.equal(starts(r,"gaara-air-u").length,0);assert.equal(starts(r,"dash").length,0);
 }
 for(const extra of [{up:true},{down:true},{up:true,jump:true},{down:true,jump:true},{dash:true}]){
  const r=route({dist:190,input:t=>({jump:t===1,...(t===7?{skill:true,...extra}:{})})});
  assert.equal(starts(r,"gaara-air-u").length,1,JSON.stringify(extra));assert.equal(starts(r,"gaara-air-j").length,0);assert.equal(starts(r,"dash").length,0);
 }
 const r=route({dist:190,input:t=>({jump:t===1,...(t===7?{down:true,dash:true}:{})})});assert.equal(starts(r,"dash").length,0);
 const n=route({dist:190,input:t=>({jump:t===1,...(t===7?{super:true}:{})})});assert.equal(starts(n,"gaara-air-u").length,0);assert.equal(starts(n,"gaara-air-j").length,0);assert.equal(starts(n,"dash").length,0);
});
test("air dash retains original unspent attack, then air actions consume it and true landing re-arms the next jump",()=>{
 for(const key of ["attack","skill"]){
  let did=false,after=false,landed=false,launched=false;
  const r=route({dist:190,input:(t,b,prior)=>{
   if(t===1)return {jump:true};
   if(t===7)return {dash:true};
   if(!did&&prior.some(q=>q.v.active==="dash")&&b.active==="move"&&b.inAir){did=true;return {[key]:true};}
   if(did&&!landed&&b.active==="move"&&b.inAir&&b.move?.jumpState?.airHitTimes===0){after=true;return {[key]:true,jump:true,dash:true};}
   if(did&&!landed&&b.active==="move"&&b.frame>=65&&b.frame<=69&&!b.inAir){landed=true;}
   if(landed&&!launched&&b.active==="move"&&b.frame===1){launched=true;return {jump:true};}
   if(launched&&b.active==="move"&&b.frame===50&&b.inAir)return {[key]:true};
   return {};
  }});
  const k=key==="attack"?"gaara-air-j":"gaara-air-u";
  console.log(JSON.stringify({key,did,after,landed,launched,starts:starts(r,k).map(z=>[z.tick,z.v.frame,z.v.y]),dashEnd:r.find(z=>z.v.active==="move"&&z.v.move?.evidence.event==="dash-end")?.v.move?.jumpState}));
  assert(did&&after&&landed&&launched);assert.equal(starts(r,k).length,2);assert.equal(starts(r,"dash").length,1);
 }
});
test("known vulnerable signed jump and air J/U admit one ordinary Ichigo contact, retain budgets, retire prior action, recover",()=>{
 for(const face of [-1,1])for(const kind of ["jump","gaara-air-j","gaara-air-u"]){
  const rs=route({face,dist:45,p1Attack:1,input:t=>({jump:t===1,...(t===7&&kind!=="jump"?kind==="gaara-air-j"?{attack:true}:{skill:true}:{})})});
  const row=rs.find(q=>q.animation&&q.overlap&&q.v.inAir&&q.v.isAllowBeHit!==false&&q.v.canBeHit!==false&&q.v.cachedBodyFrame===q.v.frame&&q.v.active===(kind==="jump"?"move":kind)&&!q.hits.some(x=>x.attacker==="p2"));
  assert(row);const {v,post,hits,freeze}=row;
  assert.equal(rs.flatMap(q=>q.hits).length,1);assert.equal(hits.length,1);
  assert.deepEqual([hits[0].attacker,hits[0].target,hits[0].hitVO.power,hits[0].hpBefore,hits[0].hpAfter,hits[0].hurtVelocity.x,hits[0].hurtVelocity.y,freeze],["p1","p2",40,1000,960,-3*face,-3,3]);
  const budgets=kind==="jump"?[1,1]:[0,0],t=post.gaaraAirDashHurt;
  assert.deepEqual([post.frame,post.actionState,post.active,post.vecY,t.from,t.fromFrame,t.jumpTimes,t.airHitTimes],[1005,21,"candidate-hurt",-3,kind==="jump"?"jump":kind.slice(6),v.frame,...budgets]);
  assert.equal(t.fromFrame,kind==="jump"?50:kind==="gaara-air-j"?81:97);
  assert.equal(v.qi,kind==="gaara-air-u"?5:0);assert.equal(post.qi,v.qi+3.2);assert.equal(row.p1after.qi,6.800000000000001);
  assert(!post.gaaraAirJ&&!post.gaaraAirU);assert.equal(post.gaaraAirInterruptedCue,null);assert.equal(kind==="jump"?hasGaaraAirMovementReceipt(v.move):kind==="gaara-air-j"?isGaaraAirJ(entry.gaaraAir,v.gaaraAirJ):isGaaraAirU(entry.gaaraAir,v.gaaraAirU),false);
  const later=rs.filter(q=>q.tick>row.tick),hurt=later.filter(q=>q.post.active==="candidate-hurt");
  assert(hurt.length&&hurt.every(q=>q.post.jumpTimes===budgets[0]&&q.post.airHitTimes===budgets[1]&&q.post.isApplyG&&q.post.frame>=1005&&q.post.frame<=1012));
  assert(later.some(q=>q.post.y<post.y));assert(hurt.some(q=>q.post.hurtAge>=4&&q.post.canBeHit===true));assert(hurt.some(q=>q.post.hurtAge<4&&q.post.canBeHit===false));
  const end=later.at(-1).post;assert.deepEqual([end.frame,end.pose,end.y,end.hp],[1,"idle",570,960]);
  assert(later.every(q=>q.post.hp===960)&&later.every(q=>q.post.active!=="gaara-air-j"&&q.post.active!=="gaara-air-u"));
  console.log("air-counter "+JSON.stringify({kind,face,tick:row.tick,ownerFrame:row.c.frame,fromFrame:v.frame,overlap:row.overlap,hurt:post.frame,budgets,end:[end.frame,end.y,end.hp]}));
 }
});
test("authentic platform-edge airborne ordinary hurt resumes fall with original remaining budgets before actual floor",()=>{
 for(const kind of ["jump","gaara-air-j","gaara-air-u"]){
  let positive=null;
  for(const p1Attack of [13,15,17,19,21,23,25,27,29,31,33,35,37,39,41,43]){
   const rs=route({x:320,face:-1,dist:42,p1Attack,p1Y:XIANSHI_STAGE.floors[0].y,view:{zoom:1,targetRect:{x:0,y:0,width:800,height:600}},max:205,
    input:t=>({jump:t===1,...(t===p1Attack+5&&kind!=="jump"?kind==="gaara-air-j"?{attack:true}:{skill:true}:{})})});
   const hit=rs.find(q=>q.hits.some(h=>h.attacker==="p1"&&h.target==="p2")&&q.v.active===(kind==="jump"?"move":kind));
   const resume=hit&&rs.find(q=>q.tick>hit.tick&&q.post.active==="move"&&q.post.inAir&&q.post.move?.evidence.event==="gaara-air-hurt-resume");
   if(resume){positive={p1Attack,hit,resume,rs};break;}
  }
  assert(positive,"find genuine platform-edge "+kind+" contact with airborne hurt expiration");
  const {p1Attack,hit,resume,rs}=positive,budgets=kind==="jump"?[1,1]:[0,0];assert.deepEqual([hit.post.gaaraAirDashHurt.jumpTimes,hit.post.gaaraAirDashHurt.airHitTimes],budgets);
  assert.deepEqual([resume.post.move.jumpState.jumpTimes,resume.post.move.jumpState.airHitTimes],budgets);assert.equal(resume.post.frame,60);
  const cue=kind==="gaara-air-j"?82:kind==="gaara-air-u"?98:null;
  assert.equal(hit.post.gaaraAirInterruptedCue,cue);assert(rs.filter(q=>q.post.gaaraAirInterruptedCue!=null).length===Number(cue!=null));
  assert(rs.filter(q=>q.tick>hit.tick).every(q=>q.post.gaaraAirInterruptedCue==null));
  assert(rs.some(q=>q.tick>resume.tick&&q.post.move?.jumpState?.phase==="landing"&&q.post.move.jumpState.jumpTimes===2&&q.post.move.jumpState.airHitTimes===1));
  console.log("high-air "+JSON.stringify({kind,p1Attack,contact:[hit.tick,hit.v.frame,hit.v.y],resume:[resume.tick,resume.post.frame,resume.post.y],budgets,last:rs.at(-1).post.y}));
 }
});

 test("Gaara ordinary platform drop S+K shares real floor gate, not a main-bottom extra jump",()=>{
 const ground=route({dist:190,input:t=>({jump:t===1,down:t===1})});assert(ground.every(r=>r.v.frame===1));
 let dropped=false,platform=false;
 const r=route({x:220,face:-1,dist:190,max:240,view:{zoom:1,targetRect:{x:0,y:0,width:800,height:600}},input:(t,b)=>{
  if(t===1)return {jump:true};
  if(!dropped&&b.frame===1&&b.y<570&&b.grounded){platform=true;dropped=true;return {down:true,jump:true};}
  return {};
 }});
 console.log(JSON.stringify({drop:platform,first:r.find(q=>q.v.frame===65&&q.v.y<570)?.v.y,frames:r.filter(q=>q.v.move?.jumpState?.phase==="drop").map(q=>[q.tick,q.v.y,q.v.move.jumpState.jumpTimes,q.v.move.jumpState.airHitTimes]),last:[r.at(-1).v.frame,r.at(-1).v.y]}));
 assert(platform&&r.some(q=>q.v.move?.jumpState?.phase==="drop"&&q.v.move.jumpState.airHitTimes===1&&q.v.move.jumpState.jumpTimes===0)&&r.at(-1).v.y===570&&r.at(-1).v.frame===1);
 for(const key of ["attack","skill"]){
  let didDrop=false,didAir=false;
  const rows=route({x:220,face:-1,dist:190,max:240,view:{zoom:1,targetRect:{x:0,y:0,width:800,height:600}},input:(t,b)=>{
   if(t===1)return {jump:true};
   if(!didDrop&&b.frame===1&&b.y<570&&b.grounded){didDrop=true;return {down:true,jump:true};}
   if(didDrop&&!didAir&&b.inAir&&hasStockAirStrikeGrant(b.move,"gaara")){didAir=true;return {[key]:true};}
   return {};
  }});
  const k=key==="attack"?"gaara-air-j":"gaara-air-u",entered=starts(rows,k);
  console.log(JSON.stringify({platformAir:key,drop:didDrop,air:didAir,entered:entered.map(q=>[q.tick,q.v.frame,q.v.y]),last:[rows.at(-1).v.frame,rows.at(-1).v.y]}));
  assert(didDrop&&didAir&&entered.length===1&&(rows.at(-1).v.y===570||XIANSHI_STAGE.floors.some(f=>f.y===rows.at(-1).v.y))&&rows.at(-1).v.frame===1);
 }
});
