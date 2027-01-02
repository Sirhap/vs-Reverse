import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {loadOriginalSakuraGroundBisha} from "../core/original-stock-sakura-ground-bisha.mjs";
import * as kernel from "../core/stock-arcade-sakura-ground-bisha.mjs";
const base=new URL("../assets/",import.meta.url);
async function signed(){
 const before=new Map(["fetch","location","createImageBitmap","OfflineAudioContext"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 const allowed=new Set(["stock-sakura-ground-bisha/manifest.json","stock-sakura-ground-bisha/actor.png","stock-sakura-skill2/sound-58.wav","stock-sakura-zhao1/sound-250.wav"].map(p=>new URL(p,base).href));
 try{
  globalThis.location={origin:base.origin};
  globalThis.fetch=async u=>{assert(allowed.has(u.href),u.href);const bytes=await readFile(u),mime=u.pathname.endsWith(".json")?"application/json":u.pathname.endsWith(".png")?"image/png":"audio/wav";const res=new Response(bytes,{headers:{"content-type":mime}});Object.defineProperty(res,"url",{value:u.href});return res;};
  globalThis.createImageBitmap=async blob=>{const p=Buffer.from(await blob.arrayBuffer());return {width:p.readUInt32BE(16),height:p.readUInt32BE(20),close(){}};};
  globalThis.OfflineAudioContext=class{async decodeAudioData(buf){const b=Buffer.from(buf);return {numberOfChannels:b.readUInt16LE(22),sampleRate:b.readUInt32LE(24),length:b.readUInt32LE(40)/2/b.readUInt16LE(22)};}};
  const pack=await loadOriginalSakuraGroundBisha();assert(pack);return pack;
 }finally{for(const [k,d] of before)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
}
const pack=await signed();
const seed=(facing=1,qi=179.8)=>({id:"sakura",actorSymbol:629,slot:"p2",alive:true,grounded:true,inAir:false,isTouchBottom:true,active:"move",actionState:0,pose:"walk",frame:14,cachedBodyFrame:14,x:500,y:570,facing,qi,vecX:6*facing,vec2X:0});
test("signed Sakura F556→F560 caster-only freeze→F583 resume, original checker only while granted",()=>{
 assert.equal(typeof kernel.beginSakuraGroundBisha,"function");
 for(const facing of [-1,1]){
  const a=seed(facing),b=kernel.beginSakuraGroundBisha(pack,a,{action:"bisha"},{enabled:true});
  assert(b);assert.deepEqual([b.frame,b.actionState,b.casterOnly,b.qi,b.x],[556,12,false,79.80000000000001,500+facing*3]);
  assert.equal(kernel.beginSakuraGroundBisha(pack,seed(facing,99.99),{action:"bisha"},{enabled:true}),null);
  assert.equal(kernel.beginSakuraGroundBisha(pack,{...a,slot:"p1"},{action:"bisha"},{enabled:true}),null);
  assert.equal(kernel.beginSakuraGroundBisha({...pack},a,{action:"bisha"},{enabled:true}),null);
  let s=b,events=[],clock=[];
  for(let i=0;i<170&&s.frame!==588;i++){
   s=kernel.stepSakuraGroundBisha(pack,s,{worldRan:!s.casterOnly,animation:i%2===0});events.push(...s.events);clock.push(s);
  }
  assert.equal(s.frame,588);assert.deepEqual(events,["cinema-start","cinema-end","cue-58"]);
  assert(clock.filter(x=>x.casterOnly).every(x=>x.x===b.x&&x.frame>=560&&x.frame<583));
  assert.equal(s.vecX,18*facing);assert.equal(s.dampingX,.6);assert(s.checker);
  assert.equal(kernel.stepSakuraGroundBisha(pack,{...s},{worldRan:true}),null);
  const target=pack.marker(s,"checker");assert(target);assert.equal(pack.marker(s,"bs1"),null);
  const next=kernel.stepSakuraGroundBisha(pack,s,{worldRan:true,animation:false,targetBody:{left:target.left-40,right:target.right+40,top:target.top,bottom:target.bottom}});
  assert(next&&next.frame===603&&next.branch&&next.actionLabel==="必杀2"&&!next.checker);
  assert.equal(next.qi,b.qi);assert.equal(next.vecX,0);assert.equal(next.events.includes("checker"),true);
  const far={left:2000,right:2010,top:500,bottom:570};
  let miss=s;
  for(let i=0;i<40&&miss.frame!==1;i++)miss=kernel.stepSakuraGroundBisha(pack,miss,{animation:true,worldRan:true,targetBody:far});
  assert.equal(miss.frame,1);assert(!miss.checker);
 }
});
