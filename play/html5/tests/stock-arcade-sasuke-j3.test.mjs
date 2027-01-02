import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {spawnSync} from "node:child_process";
import {decodeOriginalArcadeMission,createStockSingleArcade} from "../core/stock-arcade-mission.mjs";
import {loadOriginalArcadeCandidateEntry} from "../core/original-arcade-candidate-entry.mjs";
import {loadOriginalMode40MuyecunPack} from "../core/original-mode40-muyecun-resources.mjs";
import {ownsArcadeSasukeJ3Strike} from "../core/stock-arcade-candidate-strike.mjs";
import {sampleArcadeCandidateNeutral} from "../core/stock-arcade-candidate-ai.mjs";
import {enterSasukeFirstJ,stepSasukeFirstJ,readSasukeFirstJHit,ownsStockSasukeJ3,hasSasukeJ3DownJGrant} from "../core/stock-sasuke-first-j.mjs";
import {isOriginalSasukeThirdJ} from "../core/original-stock-sasuke-third-j.mjs";
import {isOriginalTentenType6} from "../core/original-tenten-type6.mjs";
import {stockHitEffectFreezeFrames} from "../core/stock-hit-effect-freeze.mjs";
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
  const mission=createStockSingleArcade(await decodeOriginalArcadeMission(await readFile(new URL("stock-arcade/mission.json",assets))),{comicType:0,p1:"ichigo",assist:"kon",aiLevel:1},()=>.9);
  return {mission,entry:await loadOriginalArcadeCandidateEntry({id:"sasuke",seat:2,includeReactions:true,combat:true,arcadeGuard:true}),map:await loadOriginalMode40MuyecunPack({id:"muyecun"})};
 }finally{for(const [k,d] of keep)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
}

test("signed native Sasuke Mode20 entry contains every original J3 actor/contact/voice resource",async()=>{const kit=await setup();assert(kit.entry);assert(isOriginalSasukeThirdJ(kit.entry.j3),"missing native J3 signed pack");assert(isOriginalTentenType6(kit.entry.j3Impact));assert(kit.entry.j3HurtVoice);kit.entry.dispose();kit.map.dispose?.();});

test("original J2→J3 grant F203–209, one true Type6 contact window, source clock, PCM and mirror, no fake or early/late entry",async()=>{
 const kit=await setup(),e=kit.entry;assert(e&&isOriginalSasukeThirdJ(e.j3));
 const wide={left:-1000,right:2000,top:-500,bottom:650},hitVO={id:"k3",power:80,hitType:6,hitx:8,hity:0,hurtTime:500,hurtType:0,isBreakDef:false};
 for(const facing of [-1,1]){
  const start=()=>enterSasukeFirstJ({id:"sasuke",actorSymbol:548,pose:"idle",frame:1,x:500,y:570,facing,vecX:0,vecY:0},{attack:true},{grounded:true,alive:true});
  const step=(a,input={},animation=true,worldRan=true,j3Pack=e.j3)=>stepSasukeFirstJ(a,{animation,worldRan,input,chainPack:e.j2,j3Pack});
  const j2=()=>{let a=start();while(a.frame<169)a=step(a);return step(a,{attack:true},false);};
  for(const frame of [202,203,205,209,210]){
   let a=j2();while(a.frame<frame)a=step(a);
   assert.equal(step(a,{attack:true},false,false),a);
   assert(!ownsStockSasukeJ3(step(a,{attack:true},false,true,{...e.j3})));
   const next=step(a,{attack:true},false);
   if(frame<203||frame>=210){assert(!ownsStockSasukeJ3(next));continue;}
   assert(ownsStockSasukeJ3(next));assert.equal(next.frame,224);assert(!ownsStockSasukeJ3({...next}));assert(!ownsArcadeSasukeJ3Strike({read:()=>next},kit.mission,224));
   let cur=next;const hits=[],sounds=[];
   while(cur.frame<246){cur=step(cur);if(cur.soundId)sounds.push([cur.frame,cur.soundId]);const h=readSasukeFirstJHit(cur,wide);
    if(h){hits.push([cur.frame,h.hitVO]);assert.equal(readSasukeFirstJHit({...cur},wide),null);}
    if(cur.frame===227){assert.equal(cur.vecX,16*facing);assert.equal(cur.dampingX,1.6);}
    assert.equal(hasSasukeJ3DownJGrant(cur),cur.frame>=233&&cur.frame<240);assert.equal(cur.actionState,cur.frame>=240?40:10);}
   assert.deepEqual(hits,[[230,hitVO],[231,hitVO],[232,hitVO]]);assert.deepEqual(sounds,[[228,115],[229,118]]);assert.equal(step(cur).frame,1);
  }
 }
 assert.equal(stockHitEffectFreezeFrames(6),24);
 assert.deepEqual([e.j3.sound(115).length,e.j3.sound(118).length,e.j3Impact.voice.length],[17280,8261,9024]);
 const cpu={id:"sasuke",actorSymbol:548,alive:true,inAir:false,x:100,y:570,facing:1,pose:"j3",frame:233,actionState:10,qi:0,energy:100,isTouchBottom:true,strike:{}};
 const target={id:"ichigo",actorSymbol:642,alive:true,inAir:false,x:120,y:570,facing:-1,pose:"idle",frame:1,actionState:0,isAllowBeHit:true};
 assert.equal(sampleArcadeCandidateNeutral({mission:kit.mission,level:1,cpu,target,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>assert.fail("forged J3 must not sample RNG")}),null);
 e.dispose();kit.map.dispose?.();
});
