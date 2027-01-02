import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {spawnSync} from "node:child_process";
import {decodeOriginalArcadeMission,createStockSingleArcade} from "../core/stock-arcade-mission.mjs";
import {loadOriginalArcadeCandidateEntry} from "../core/original-arcade-candidate-entry.mjs";
import {loadOriginalMode40MuyecunPack} from "../core/original-mode40-muyecun-resources.mjs";
import {openArcadeCandidateStrike} from "../core/stock-arcade-candidate-strike.mjs";
import {beginArcadeCandidateHurt,isArcadeSakuraIdleHurtResume} from "../core/stock-arcade-candidate-hurt.mjs";
import {sampleArcadeCandidateNeutral} from "../core/stock-arcade-candidate-ai.mjs";
import {beginSakuraZhao2,beginSakuraZhao2FromHurt,stepSakuraZhao2} from "../core/stock-sakura-zhao2.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";
const assets=new URL("../assets/",import.meta.url);
async function setup(){
 const keep=new Map(["location","fetch","createImageBitmap","OfflineAudioContext"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  globalThis.location={origin:assets.origin};
  globalThis.fetch=async url=>{const u=new URL(url,assets);assert(u.href.startsWith(assets.href));const b=await readFile(u),r=new Response(b,{headers:{"content-type":u.pathname.endsWith("json")?"application/json":u.pathname.endsWith("png")?"image/png":u.pathname.endsWith("mp3")?"audio/mpeg":"audio/wav"}});Object.defineProperty(r,"url",{value:u.href});return r;};
  globalThis.createImageBitmap=async blob=>{const p=Buffer.from(await blob.arrayBuffer());return {width:p.readUInt32BE(16),height:p.readUInt32BE(20),close(){}};};
  globalThis.OfflineAudioContext=class{
   constructor(channels,_length,rate){this.rate=rate;this.channels=channels;}
   createBuffer(numberOfChannels,length,sampleRate){const tracks=Array.from({length:numberOfChannels},()=>new Float32Array(length));return {length,numberOfChannels,sampleRate,getChannelData:i=>tracks[i]};}
   async decodeAudioData(raw){const b=Buffer.from(raw);
    if(b.toString("ascii",0,4)!=="RIFF"){const r=spawnSync("ffmpeg",["-v","error","-i","pipe:0","-f","s16le","-acodec","pcm_s16le","-ar",String(this.rate),"-ac",String(this.channels),"pipe:1"],{input:b,maxBuffer:8*1024*1024});assert.equal(r.status,0);return this.createBuffer(this.channels,r.stdout.length/(2*this.channels),this.rate);}
    const ch=b.readUInt16LE(22),n=b.readUInt32LE(40)/(2*ch),r=this.createBuffer(ch,n,b.readUInt32LE(24));
    for(let c=0;c<ch;c++)for(let i=0;i<n;i++)r.getChannelData(c)[i]=b.readInt16LE(44+2*(i*ch+c))/32768;
    return r;
   }
  };
  const mission=createStockSingleArcade(await decodeOriginalArcadeMission(await readFile(new URL("stock-arcade/mission.json",assets))),{comicType:0,p1:"ichigo",assist:"kon",aiLevel:1},()=>.5);
  return {mission,entry:await loadOriginalArcadeCandidateEntry({id:"sakura",seat:2,includeReactions:true}),map:await loadOriginalMode40MuyecunPack({id:"muyecun"})};
 }finally{for(const [k,d] of keep)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
}
const role=(id,facing,x)=>({id,actorSymbol:id==="sakura"?629:642,slot:id==="sakura"?"p2":"p1",alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,pose:"idle",active:"move",frame:1,child:3,cachedBodyFrame:1,actionState:0,hitGap:0,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,vecX:0,vecY:0,x,y:570,facing,hp:500,hpMax:500,qi:40,energy:100});
function hurtAtIdle({mission,entry},face){
 const player=role("ichigo",face,500),victim=role("sakura",-face,500+22*face);
 const strike=openArcadeCandidateStrike({mission,entry,seat:1,attacker:player,input:{attack:true},enabled:true,preempted:false});assert(strike);
 let hit;while(!hit){strike.step({worldRan:true,animationTick:true});hit=strike.contact(victim,{hitEnabled:true,simultaneous:false,earlierContact:false});}
 const hurt=beginArcadeCandidateHurt({hit,victim,mission,entry});assert(hurt);
 let old=hurt.read(),current=old;
 for(let i=0;i<13;i++){old=current;current=hurt.step({animation:true,worldRan:true});}
 const packet=r=>({...victim,...r,hurt,active:r.actionState===21?"hurt":"move",pose:r.actionState===21?"hurt":"idle",retainedGrant:"idle",retainedGrantFrame:1});
 return {prior:packet(old),resume:packet(current),hurt};
}
test("signed ordinary J1 final hurt callback: only its original retained idle 招2 grant, no cold cache/forged or replay permission",async()=>{
 const kit=await setup();assert(kit.mission,"mission");assert(kit.entry,"entry");assert(kit.map,"map");
 for(const d of [-1,1]){
  const {prior,resume,hurt}=hurtAtIdle(kit,d);assert.equal(prior.frame,939);assert.equal(resume.frame,1);assert.equal(resume.cachedBodyFrame,null);assert.equal(resume.isAllowBeHit,false);
  assert(isArcadeSakuraIdleHurtResume(resume,kit.mission,kit.entry));assert(!isArcadeSakuraIdleHurtResume({...resume,hurt:{}},kit.mission,kit.entry));
  const target={...role("ichigo",resume.facing,resume.x+85*resume.facing),pose:"walk",frame:15,cachedBodyFrame:15};
  let n=0;const tape=[.95,.95,.95,.95,.95,0,.95]; // zhao2 from original retained idle grant order
  const o={...kit,cpu:resume,target,level:1,moveFrame:0,otherTargets:0,defenseWasHeld:false,resumePrior:prior,rng:()=>tape[n++]??.95};
  const cmd=sampleArcadeCandidateNeutral(o);assert.equal(cmd.action,"zhao2");assert.equal(cmd.draws.find(r=>r.key==="zhao2").threshold,.1);
  assert.equal(beginSakuraZhao2(resume,cmd,{enabled:true}),null);
  const start=(a=resume,c=cmd,enabled=true)=>beginSakuraZhao2FromHurt(a,c,{enabled,mission:kit.mission,entry:kit.entry});
  assert.equal(start(resume,{...cmd}),null);assert.equal(beginSakuraZhao2FromHurt(resume,cmd,{enabled:true,mission:kit.mission,entry:{...kit.entry}}),null);assert.equal(start(resume,cmd,false),null);assert.equal(start(prior),null);
  assert.equal(hurt.step({animation:true,worldRan:false}).isAllowBeHit,false);
  const s=start();assert(s);assert.equal(s.frame,411);assert.equal(s.cachedBodyFrame,null);assert.equal(s.isAllowBeHit,true);assert.equal(s.hurt,null);assert.equal(start(),null);
  const frozen=stepSakuraZhao2(s,{stage,animation:true,worldRan:false});assert.equal(frozen,s);
  const warm=stepSakuraZhao2(s,{stage,animation:true});assert.equal(warm.frame,412);assert.equal(warm.justHurtResume,false);
 }
 const {prior,resume,hurt}=hurtAtIdle(kit,1);
 const pass=sampleArcadeCandidateNeutral({...kit,cpu:resume,target:role("ichigo",resume.facing,resume.x+85*resume.facing),level:1,moveFrame:0,otherTargets:0,defenseWasHeld:false,resumePrior:prior,rng:()=>.95});
 assert.notEqual(pass.action,"zhao2");assert.equal(beginSakuraZhao2FromHurt(resume,pass,{enabled:true,mission:kit.mission,entry:kit.entry}),null);
 assert.equal(hurt.step({animation:false,worldRan:true}).isAllowBeHit,false);
 const live=hurt.step({animation:true,worldRan:true});assert.deepEqual([live.frame,live.cachedBodyFrame,live.isAllowBeHit,live.finished],[1,1,true,true]);
 assert(!isArcadeSakuraIdleHurtResume(resume,kit.mission,kit.entry));
 kit.entry.dispose();kit.map.dispose?.();
});
