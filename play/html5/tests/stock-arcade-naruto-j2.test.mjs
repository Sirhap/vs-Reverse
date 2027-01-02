import {ICHIGO_GUARD_PROFILE} from "../core/stock-guard.mjs";
import {stepNarutoZhao3Victim,releaseNarutoZhao3HurtResume} from "../core/stock-naruto-zhao3-victim.mjs";
// Source-only Node callback exercise; renderer/decoder methods mocked for map
// admission, but the map manifest and local media bytes use actual pinned SHA.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {decodeOriginalArcadeMission,createStockSingleArcade} from "../core/stock-arcade-mission.mjs";
import {loadOriginalMode40MuyecunPack} from "../core/original-mode40-muyecun-resources.mjs";
import * as level from "../core/stock-arcade-level1-neutral.mjs";
import * as chain from "../core/stock-arcade-naruto-j-chain.mjs";
import {loadOriginalNarutoJChain,loadOriginalNarutoJ4} from "../core/original-naruto-j-chain.mjs";
import {resolveLocalStockContacts,localStockWorldBody} from "../core/local-duel-contact.mjs";
import {enterStockJAction,advanceStockJAction} from "../core/stock-j-action.mjs";
import {enterNarutoJ1Action,advanceNarutoJ1Action} from "../core/stock-naruto-j.mjs";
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

async function signedChain(j4=false){
 const dir=j4?"naruto-j4":"naruto-j-chain";
 const allow=new Set([dir+"/manifest.json",dir+"/move.png","effects/naruto-j-swing.wav","naruto-zhao3/sound-84.wav","naruto-zhao3/sound-115.wav"].map(p=>new URL(p,assets).href));
 const before=new Map(["fetch","location","createImageBitmap","OfflineAudioContext"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  globalThis.location={origin:assets.origin};
  globalThis.fetch=async url=>{assert(allow.has(url.href));const data=await readFile(url),mime=url.pathname.endsWith(".json")?"application/json":url.pathname.endsWith(".png")?"image/png":"audio/wav";const r=new Response(data,{headers:{"content-type":mime}});Object.defineProperty(r,"url",{value:url.href});return r;};
  globalThis.createImageBitmap=async blob=>{const p=Buffer.from(await blob.arrayBuffer());return {width:p.readUInt32BE(16),height:p.readUInt32BE(20),close(){}};};
  globalThis.OfflineAudioContext=class {
   async decodeAudioData(buffer){const b=Buffer.from(buffer),numberOfChannels=b.readUInt16LE(22),sampleRate=b.readUInt32LE(24),length=(b.length-44)/2/numberOfChannels;return {numberOfChannels,sampleRate,length,getChannelData:()=>new Float32Array(length)};}
   createBuffer(numberOfChannels,length,sampleRate){return {numberOfChannels,length,sampleRate,copyToChannel(){},getChannelData:()=>new Float32Array(length)};}
  };
  const p=await (j4?loadOriginalNarutoJ4():loadOriginalNarutoJChain());assert(p);return p;
 }finally{for(const [k,d] of before)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
}
const pack=await signedChain(),j4Pack=await signedChain(true);
const run=mission(1);
function worldFollow(frame=137){
 const w=world(run,{distance:30});let n=enterNarutoJ1Action(w.p2);
 while(n.frame<frame)n=advanceNarutoJ1Action(n,{animation:true});
 return {...w,p2:{...n,active:"attack",cachedBodyFrame:n.frame},p1:{...w.p1,frame:782,cachedBodyFrame:782,pose:"hurt",active:"hurt",actionState:21,actionLabel:"被打",hitGap:0}};
}
function decide(w,roll=.0048,options={}){
 let i=0;const cpu=make({mission:run,map,chain:pack,rng:()=>i++===1?roll:.95,...options});
 cpu.afterWorld(w,{tick:1},true);return cpu;
}
test("real signed Level1 J1 recovery admits J2 and does not substitute unsupported follow-up",()=>{
 const w=worldFollow(),cpu=decide(w);
 assert.equal(cpu.read().reason,null);assert.equal(cpu.next({enabled:true}).attack,true);
 assert.equal(cpu.read().decision.action,"naruto-j2");
 assert.equal(threshold(cpu,"attack"),1);
 const unsupported=decide(w,.0048,{chain:null});assert.equal(unsupported.read().reason,"naruto-j2");
 assert.equal(decide(w,.1).next({enabled:true}).attack,false);
 const cold={...w,p1:{...w.p1,hitGap:1}};assert.equal(decide(cold).next({enabled:true}).attack,false);
 const early=worldFollow(133);assert.equal(decide(early).next({enabled:true}).attack,false);
});
test("J2 uses exact F145/F148/F149/F151–152/F154/F163, signed shape and single hit; bad stage and forged body yield no action",()=>{
 const w=worldFollow(),ctx={mode:20,arcadeMission:run,stage:map.stage,camera,tick:3,animation:false,actionEnabled:true};
 const step=(a,k,animation=false,extra={})=>chain.stepStockArcadeCpuNarutoChain?.(a,w.p1,k,{...ctx,animation,...extra},{mission:run,map,pack});
 const cpu=decide(w),input=cpu.next({enabled:true});
 let n=step(w.p2,input);
 assert(n);assert.equal(n.frame,145);assert.equal(n.actionLabel,"砍2");assert.equal(n.vecX,0);
 assert.equal(step(w.p2,input,false,{stage:{...map.stage}}),null);
 assert.equal(step(w.p2,input,false,{mode:22}),null);
 assert.equal(step(worldFollow(133).p2,input),null);
 const states=new Map([[145,n]]);
 for(let f=146;f<=163;f++){n=step(n,{},true);assert(n);states.set(f,n);}
 assert.equal(states.get(148).vecX,-4);assert.equal(states.get(149).chainCue,149);
 assert.equal(pack.sounds(149)[0].length,8064);assert.equal(states.get(154).actionGrants.attack,"砍3");
 assert.equal(states.get(155).vecX,0);assert.equal(states.get(163).frame,1);
 const active=states.get(151);assert.equal(active.cachedBodyFrame,151);
 assert(localStockWorldBody(active));assert.equal(localStockWorldBody({...w.p2,active:"naruto-j-chain",actionLabel:"砍2",frame:151,cachedBodyFrame:151}),null);
 const target={...w.p1,x:active.x-20,renderX:active.x-20,hp:500,hpMax:1000};
 const opts={...ctx,animation:true,trackQi:true},r=resolveLocalStockContacts(target,active,opts);
 assert.equal(r.p1.hp,480);assert.equal(r.p1.hitGap,4);assert.equal(r.p1.hurtHold,12);
 assert.equal(r.contacts[0].sourceAction,"naruto-ground-j2");assert.equal(r.contacts[0].sourceFrame,151);
 assert(Math.abs(r.p2.qi-3.4)<1e-9);assert(Math.abs(r.p1.qi-1.6)<1e-9);assert.equal(r.freeze,3);
 assert.equal(resolveLocalStockContacts(r.p1,states.get(152),opts).contacts.length,0);
 assert.equal(resolveLocalStockContacts({...target,x:active.x-200},active,opts).contacts.length,0);
 assert.equal(resolveLocalStockContacts(target,active,{...opts,arcadeMission:{...run}}).contacts.length,0);
 const fatal=resolveLocalStockContacts({...target,hp:20},active,opts);
 assert.equal(fatal.p1.hp,20);assert.equal(fatal.contacts[0].kind,"boundary");
 assert.equal(fatal.contacts[0].sourceAction,"naruto-j2-fatal");
 // The genuinely signed J2 warm body is not an invulnerability frame.
 const startup=states.get(149);let player=enterStockJAction({...w.p1,pose:"idle",frame:1,actionState:0,actionLabel:"站立"});
 while(player.frame<131)player=advanceStockJAction(player,{animation:true});
 player={...player,active:"attack",cachedBodyFrame:131,hp:500,x:startup.x-23,renderX:startup.x-23,canBeHit:true,hitGap:0};
 const reverse=resolveLocalStockContacts(player,startup,opts);
 assert.equal(reverse.p2.hp,960);assert.equal(reverse.p2.active,"hurt");
 assert.equal(reverse.contacts[0].sourceAction,"ichigo-j-on-naruto-j2");
 const reciprocal=resolveLocalStockContacts({...player,x:active.x-23,renderX:active.x-23},active,opts);
 assert.equal(reciprocal.contacts[0].sourceAction,"naruto-j2-reciprocal");
 const late=states.get(154),after=decide({...w,p2:{...late,renderX:late.x,renderY:late.y}});
 assert.equal(after.read().reason,null);assert.equal(after.read().decision.action,"naruto-j3");
});

test("signed J2 follow consumes exact J3 source, raw k3 and 600ms hurt, with one contact and true F192 idle",()=>{
 const w=worldFollow(),ctx={mode:20,arcadeMission:run,stage:map.stage,camera,tick:3,animation:false,actionEnabled:true};
 const step=(a,k,animation=false,extra={})=>chain.stepStockArcadeCpuNarutoChain(a,w.p1,k,{...ctx,animation,...extra},{mission:run,map,pack});
 let n=step(w.p2,{attack:true});assert.equal(n.frame,145);
 while(n.frame<154)n=step(n,{},true);
 const follow=decide({...w,p2:{...n,renderX:n.x,renderY:n.y}});
 assert.equal(follow.read().reason,null);assert.equal(follow.read().decision.action,"naruto-j3");
 n=step(n,follow.next({enabled:true}));assert.equal(n.frame,165);assert.equal(n.actionLabel,"砍3");
 const end=new Map([[165,n]]);
 for(let f=166;f<=192;f++){n=step(n,{},true);assert(n);end.set(f,n);}
 assert.equal(end.get(167).chainCue,167);assert.deepEqual(pack.sounds(167).map(b=>[b.length,b.sampleRate,b.numberOfChannels]),[[6814,22050,2],[8261,22050,2]]);
 assert.equal(end.get(169).vecX,-10.4);assert.equal(end.get(169).dampingX,.8);
 assert.equal(end.get(178).actionGrants.attack,"砍4");assert.equal(end.get(185).actionState,40);assert.equal(end.get(192).frame,1);
 const active=end.get(171),target={...w.p1,x:active.x-20,renderX:active.x-20,hp:460,hpMax:1000};
 const opts={...ctx,animation:true,trackQi:true},hit=resolveLocalStockContacts(target,active,opts);
 assert.equal(hit.p1.hp,420);assert.equal(hit.p1.hurtHold,21);assert.equal(hit.p1.hitGap,4);
 assert.equal(hit.contacts[0].sourceAction,"naruto-ground-j3");assert.equal(hit.contacts[0].sourceFrame,171);
 assert.deepEqual(hit.contacts[0].hitVO,{id:"k3",power:40,hitType:2,hitx:5,hity:0,hurtTime:600,hurtType:0,isBreakDef:false});
 assert.equal(hit.contacts[0].hurt.initialHold,21);assert.equal(hit.contacts[0].hurt.resumeCallback,22);
 assert.deepEqual(hit.contacts[0].hurtVelocity,{x:-5,y:0});
 assert(Math.abs(hit.p2.qi-6.8)<1e-9);assert(Math.abs(hit.p1.qi-3.2)<1e-9);assert.equal(hit.freeze,3);
 assert.equal(resolveLocalStockContacts(hit.p1,end.get(172),opts).contacts.length,0);
 assert.equal(resolveLocalStockContacts({...target,hp:40},active,opts).contacts[0].sourceAction,"naruto-j3-fatal");
 assert.equal(resolveLocalStockContacts({...target,isTouchSide:true},active,opts).contacts[0].sourceAction,"naruto-j3-wall");
 const late=end.get(178),next=decide({...w,p2:{...late,renderX:late.x,renderY:late.y}});
 assert.equal(next.read().reason,"naruto-j4");
 const recover=end.get(185),recoveryAI=decide({...w,p2:{...recover,renderX:recover.x,renderY:recover.y}});
 assert(localStockWorldBody(recover));assert.equal(threshold(recoveryAI,"attack"),undefined);assert.equal(threshold(recoveryAI,"jump"),.01);
 const startup=end.get(167);let player=enterStockJAction({...w.p1,pose:"idle",frame:1,actionState:0,actionLabel:"站立"});
 while(player.frame<131)player=advanceStockJAction(player,{animation:true});
 player={...player,active:"attack",cachedBodyFrame:131,hp:460,x:startup.x-23,renderX:startup.x-23,canBeHit:true,hitGap:0};
 const reverse=resolveLocalStockContacts(player,startup,opts);
 assert.equal(reverse.p2.hp,960);assert.equal(reverse.p2.active,"hurt");assert.equal(reverse.contacts[0].sourceAction,"ichigo-j-on-naruto-j3");
 const competing=resolveLocalStockContacts({...player,x:active.x-23,renderX:active.x-23},active,opts);
 assert.equal(competing.contacts[0].sourceAction,"naruto-j3-reciprocal");
 assert.deepEqual([competing.p1.hp,competing.p2.hp],[460,1000]);
});

test("first-stage signed J3 continuation enters authentic J4, launches living victim with original Type3 contact and native recovery",()=>{
 const w=worldFollow(),ctx={mode:20,arcadeMission:run,stage:map.stage,camera,tick:3,animation:false,actionEnabled:true};
 const step=(a,k,animation=false,extra={})=>chain.stepStockArcadeCpuNarutoChain(a,w.p1,k,{...ctx,animation,...extra},{mission:run,map,pack,j4Pack});
 let n=step(w.p2,{attack:true});
 while(n.frame<154)n=step(n,{},true);
 n=step(n,{attack:true});
 while(n.frame<178)n=step(n,{},true);
 const follow=decide({...w,p2:{...n,renderX:n.x,renderY:n.y}},.005,{j4Pack});
 assert.equal(follow.read().reason,null);assert.equal(follow.read().decision.action,"naruto-j4");
 n=step(n,follow.next({enabled:true}));assert.equal(n.frame,194);assert.equal(n.actionLabel,"砍4");
 const states=new Map([[194,n]]);
 for(let f=195;f<=217;f++){n=step(n,{},true);assert(n);states.set(f,n);}
 assert.equal(states.get(196).vecX,-8);assert.equal(states.get(200).chainCue,200);
 assert.deepEqual(j4Pack.sounds(200).map(b=>[b.length,b.sampleRate,b.numberOfChannels]),[[6814,22050,2],[8261,22050,2]]);
 assert.equal(states.get(204).vecX,0);assert.equal(states.get(212).actionState,40);assert.equal(states.get(217).frame,1);
 const a=states.get(202),target={...w.p1,x:a.x-20,renderX:a.x-20,hp:420,hpMax:1000,currentHurtDamage:80};
 const opts={...ctx,animation:true,trackQi:true},r=resolveLocalStockContacts(target,a,opts),h=r.contacts[0];
 assert.equal(r.p1.hp,370);assert.equal(r.p1.vecY,-13);assert.equal(r.p1.vecX,-5);assert.equal(r.p1.actionState,21);
 assert.equal(r.p1.frame,777);assert.equal(r.p1.hitGap,4);assert.equal(r.freeze,24);
 assert.equal(h.sourceAction,"naruto-ground-j4");assert.equal(h.hitVO.id,"k4");assert.equal(h.hitVO.hitType,3);assert.equal(h.hitVO.power,50);assert.equal(h.hitVO.hurtTime,500);
 assert.equal(h.effectClass,"XG_qdjx");assert.equal(h.hurt.initialHold,18);
 assert(Math.abs(r.p2.qi-8.5)<1e-9);assert(Math.abs(r.p1.qi-4)<1e-9);
 assert.equal(resolveLocalStockContacts(r.p1,states.get(203),opts).contacts.length,0);
 assert.equal(resolveLocalStockContacts({...target,hp:50},a,opts).contacts[0].sourceAction,"naruto-j4-fatal");
 assert.equal(resolveLocalStockContacts({...target,isTouchSide:true},a,opts).contacts[0].sourceAction,"naruto-j4-wall");
 const guard={...target,active:"guard",pose:"guard",actionState:20,frame:753,cachedBodyFrame:753,guardProfile:ICHIGO_GUARD_PROFILE,defenseActive:true};
 assert.equal(resolveLocalStockContacts(guard,a,opts).contacts[0].sourceAction,"naruto-j4-guard");
 let victim=r.p1,animations=0,minY=victim.y;
 for(let i=0;i<120&&victim.active!=="move";i++){const animation=i%2===0;animations+=Number(animation);victim=stepNarutoZhao3Victim(victim,{stage:map.stage,camera,animation});assert(victim);minY=Math.min(minY,victim.y);}
 assert.equal(animations,19);assert(minY<target.y-50);assert.equal(victim.active,"move");assert(victim.inAir);
 assert(chain.isStockArcadeCpuNarutoJ4Recovery(victim,run,map));
 const base=makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:["walk","jump"]}});
 const frames=new Set();
 for(let i=0;i<180&&victim.frame!==1;i++){const animation=i%2===0;victim=releaseNarutoZhao3HurtResume(victim,animation);victim=base(victim,a,{}, {...ctx,tick:i+100,animation});assert(victim);frames.add(victim.frame);}
 assert.equal(victim.frame,1);assert.equal(victim.grounded,true);assert.equal(victim.hp,370);
 assert(frames.has(74)||frames.has(75));assert.equal(chain.retireStockArcadeCpuNarutoJ4Victim(victim).arcadeNarutoJ4Victim,null);
});

// Initial ordinary NEAR wall route from the genuine first J. Every frame is
// advanced through the signed actor chain, current body push and contact; no
// synthetic J3 receipt or forced touching-wall flag can admit the fourth J.
test("same signed paid J3 -> true wall F202 applies original J4 hurt and owner recoil",async()=>{
 const {pushLocalStockBodies}=await import("../core/local-duel-contact.mjs");
 const {resetStockFighterLife}=await import("../core/stock-fighter-life.mjs");
 const narutoJ=await import("../core/stock-naruto-j.mjs");
 const w=world(run,{distance:32}),ctx={...w,actionEnabled:true,trackQi:true,cpuP2CatchVerified:true};
 const base=makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump"],p2:["walk","jump","ground-j1"]}});
 let a={...resetStockFighterLife(w.p1,.5),x:53.1,renderX:53.1},b={...resetStockFighterLife(w.p2,.5),x:85.1,renderX:85.1};
 let freeze=0,rows=[],pre=null,paid=null,wallAt=null;
 for(let i=0;i<180;i++){
   if(freeze>0){freeze--;continue;}
   const c={...ctx,animation:i%2===0,tick:i+3,outerTick:i+3};
   const ready=b.actionGrants?.attack&&a.hitGap===0,keys=i===0||ready?{attack:true}:{};
   a=base(a,b,{},c);b=chain.stepStockArcadeCpuNarutoChain(b,a,keys,c,{mission:run,map,pack,j4Pack})??base(b,a,keys,c);
   a={...a,renderX:a.x,renderY:a.y};b={...b,renderX:b.x,renderY:b.y};
   ({p1:a,p2:b}=pushLocalStockBodies(a,b));
   if(b.frame===202&&c.animation){
      pre={a,b,c};wallAt=a.x;assert(a.isTouchSide&&a.frame===784&&a.hitGap===0);assert.equal(a.hurtHold,21);assert(a.currentHurtDamage>=40);
      // Check the private prior-hit gate before the genuine hit consumes it.
      for(const bad of [{...a,arcadeNarutoJ3Victim:{}},{...a,arcadeNarutoJ3Victim:null},{...a,currentHurtDamage:a.currentHurtDamage+1},{...a,hp:a.hp-1},{...a,hurtHold:18},{...a,isTouchSide:true,x:50},{...a,facing:b.facing},{...a,isAllowBeHit:false}]){
        const r=resolveLocalStockContacts(bad,b,c);assert.notEqual(r.contacts[0]?.sourceAction,"naruto-ground-j4");assert.equal(r.p1.hp,bad.hp);
      }
      const other=worldFollow().p2;
      let copy=chain.stepStockArcadeCpuNarutoChain(other,a,{attack:true},{...c,animation:false},{mission:run,map,pack,j4Pack});assert(copy);
      for(const f0 of [154,178,202]){
        while(copy.frame<f0)copy=chain.stepStockArcadeCpuNarutoChain(copy,a,{},c,{mission:run,map,pack,j4Pack});
        if(f0!==202)copy=chain.stepStockArcadeCpuNarutoChain(copy,a,{attack:true},{...c,animation:false},{mission:run,map,pack,j4Pack});
      }
      const mismatched=resolveLocalStockContacts(a,{...b,arcadeNarutoChain:copy.arcadeNarutoChain},c);
      assert.equal(mismatched.contacts[0]?.sourceAction,"naruto-j4-wall");assert.equal(mismatched.p1.hp,a.hp);
   }
   const next=resolveLocalStockContacts(a,b,c);
   if(next.contacts.length){rows.push(next.contacts[0]);if(next.contacts[0].sourceAction==="naruto-ground-j3")paid=next.p1;
      a=next.p1;b=next.p2;freeze=next.freeze??0;}
   if(pre)break;
 }
 assert(pre&&paid,JSON.stringify({rows:rows.map(h=>[h.sourceAction,h.sourceFrame,h.hpAfter]),a,b}));
 assert.deepEqual(rows.slice(0,3).map(h=>[h.sourceFrame,h.rawDamage,h.hpAfter]),[[132,20,480],[151,20,460],[171,40,420]]);
 const h=rows.at(-1);assert.equal(h.sourceAction,"naruto-ground-j4","true paid-J3 wall must use original J4");
 assert.deepEqual([h.sourceFrame,h.hitVO.power,h.hitType,h.hpBefore,h.hpAfter,h.wall,h.recoil,h.recoilDamping],[202,50,3,420,370,true,7,.3*.5*6]);
 assert.deepEqual(h.hurtVelocity,{x:-5,y:-13});
 assert.deepEqual([a.hp,a.actionState,a.frame,a.hitGap,a.currentHurtDamage],[370,21,777,4,pre.a.currentHurtDamage+50]);
 assert.equal(b.vec2X,7);assert.equal(b.damping2X,.3*.5*6);assert.equal(b.vecX,pre.b.vecX);assert.equal(freeze,24);
 assert(Math.abs(a.qi-(pre.a.qi+4))<1e-9);assert(Math.abs(b.qi-(pre.b.qi+8.5))<1e-9);
 assert(chain.ownsStockArcadeCpuNarutoJ4Victim(a,run,map));assert(wallAt<=map.stage.left+10);
 // The consumed paid-J3 token cannot settle the exact pre-contact wall again.
 const duplicate=resolveLocalStockContacts(pre.a,pre.b,pre.c);assert.equal(duplicate.contacts[0]?.sourceAction,"naruto-j4-wall");
 let owner=b;
 const recoilStep=chain.stepStockArcadeCpuNarutoChain(owner,a,{}, {...pre.c,animation:false},{mission:run,map,pack,j4Pack});assert(recoilStep);
 assert(Math.abs(recoilStep.x-(owner.x+(owner.vecX+owner.vec2X)*.5))<1e-9);
 assert(Math.abs(recoilStep.vec2X-6.1)<1e-9);
 owner=recoilStep;
 for(let i=0;i<14&&owner.arcadeNarutoJ4Recoil;i++)owner=chain.stepStockArcadeCpuNarutoChain(owner,a,{}, {...pre.c,animation:i%2===0},{mission:run,map,pack,j4Pack});
 assert.equal(owner.vec2X,0);assert.equal(owner.arcadeNarutoJ4Recoil,null);
 assert.notEqual(resolveLocalStockContacts({...pre.a,hp:50},pre.b,pre.c).contacts[0]?.sourceAction,"naruto-ground-j4");
 assert.equal(resolveLocalStockContacts(pre.a,{...pre.b,arcadeNarutoChain:{...pre.b.arcadeNarutoChain}},pre.c).contacts.length,0);
 assert.equal(resolveLocalStockContacts(pre.a,pre.b,{...pre.c,timeoutHpLocked:true}).contacts.length,0);
 let victim=a;const frames=new Set();for(let i=0;i<120&&victim.active!=="move";i++){victim=stepNarutoZhao3Victim(victim,{stage:map.stage,camera,animation:i%2===0});assert(victim);frames.add(victim.frame);}
 assert.equal(victim.active,"move");assert.equal(victim.hp,370);assert(victim.inAir||victim.grounded);assert(frames.has(784));
});
