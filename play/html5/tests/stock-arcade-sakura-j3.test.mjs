import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import * as S from "../core/stock-sakura-j1.mjs";
import * as Strike from "../core/stock-arcade-candidate-strike.mjs";
const eligible={enabled:true,alive:true,grounded:true,preempted:false},attack={attack:true},opts={animationTick:true,opposed:true,previousContact:false,hitGap:0};
const body={x:-1000,y:400,width:3000,height:400};
const j2=facing=>{
 let a=S.enterStockSakuraJ1({id:"sakura",pose:"idle",frame:1,vecX:0,vecY:0,x:100,y:570,facing},attack,eligible);
 while(a.frame<164)a=S.stepStockSakuraJ1(a,{}, {animation:true});
 return S.enterStockSakuraJ2(S.stepStockSakuraJ1(a,attack));
};
test("original #629 J2 F188–193 only, one-shot J3 receipt and grounded clock/marker both faces",()=>{
 for(const facing of [-1,1]){
  let a=j2(facing);while(a.frame<187)a=S.stepStockSakuraJ2(a,{animation:true});
  assert.equal(S.stepStockSakuraJ2(a,{input:attack,animation:true}).frame,188);
  for(const f of [188,190,193]){
   let a=j2(facing);while(a.frame<f)a=S.stepStockSakuraJ2(a,{animation:true});
   assert.equal(S.stepStockSakuraJ2(a,{input:attack,worldRan:false}),a);
   const hand=S.stepStockSakuraJ2(a,{input:attack});assert.equal(hand.frame,210);assert.equal(hand.next,"砍3");
   assert.equal(S.enterStockSakuraJ3({...hand}),null);
   let s=S.enterStockSakuraJ3(hand);assert(s);assert.equal(S.enterStockSakuraJ3(hand),null);
   assert.equal(s.frame,210);assert.equal(s.vecX,0);
   assert.equal(S.stepStockSakuraJ3(s,{worldRan:false}),s);
   const windows=[],cues=[];
   while(s.frame<242){
    s=S.stepStockSakuraJ3(s,{animation:true});
    if(s.cue)cues.push([s.frame,s.cue]);
    if(s.frame===216){assert.equal(s.vecX,12*facing);assert(Math.abs(s.dampingX-.6)<1e-9);}
    const h=S.readStockSakuraJ3Hit(s,body,opts);
    if(h){windows.push([s.frame,h.hit]);assert.equal(S.readStockSakuraJ3Hit({...s},body,opts),null);assert.equal(S.readStockSakuraJ3Hit(s,body,{...opts,previousContact:true}),null);assert.equal(S.readStockSakuraJ3Hit(s,body,{...opts,hitGap:1}),null);}
    assert.equal(s.actionState,s.frame<236?10:40);
   }
   assert.deepEqual(cues,[[212,58],[218,137]]);
   const hit={id:"k3",power:60,hitType:3,hitx:5,hity:0,hurtTime:600,hurtType:0,isBreakDef:false};
   assert.deepEqual(windows,[[220,hit],[221,hit]]);
   assert.equal(S.stepStockSakuraJ3(s,{animation:true}).frame,1);
   assert(!Strike.ownsArcadeSakuraJ3Strike({read:()=>s},{},s.frame));
  }
  let late=j2(facing);while(late.frame<194)late=S.stepStockSakuraJ2(late,{animation:true});
  assert.equal(S.stepStockSakuraJ2(late,{input:attack,animation:true}).frame,195);
 }
});


test("original source-pinned J3 media, mirror body and fake identity denial",async()=>{
 const {loadOriginalStockSakuraJ3,isOriginalStockSakuraJ3}=await import("../core/original-stock-sakura-j3.mjs");
 const {sampleArcadeCandidateNeutral}=await import("../core/stock-arcade-candidate-ai.mjs");
 const root=new URL("../assets/",import.meta.url),keep=new Map(["location","fetch","createImageBitmap"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 let pack;try{
  globalThis.location={origin:root.origin};
  globalThis.fetch=async u=>{assert(u.href.startsWith(root.href));const r=new Response(await readFile(u),{headers:{"content-type":u.pathname.endsWith(".json")?"application/json":"image/png"}});Object.defineProperty(r,"url",{value:u.href});return r;};
  globalThis.createImageBitmap=async b=>{const a=Buffer.from(await b.arrayBuffer());return {width:a.readUInt32BE(16),height:a.readUInt32BE(20),close(){}};};
  pack=await loadOriginalStockSakuraJ3();
 }finally{for(const [k,d] of keep)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
 assert(isOriginalStockSakuraJ3(pack));assert(!isOriginalStockSakuraJ3({...pack}));
 const a=pack.body({frame:220,x:100,y:570,facing:1}),b=pack.body({frame:220,x:100,y:570,facing:-1});
 assert.equal(a.left+b.right,200);assert.equal(a.right+b.left,200);assert.equal(a.top,b.top);
 assert.equal(pack.body({frame:243,x:100,y:570,facing:1}),null);
 const mission={},cpu={id:"sakura",actorSymbol:629,alive:true,inAir:false,x:100,y:570,facing:1,pose:"j3",frame:225,actionState:10,qi:0,energy:100,isTouchBottom:true,strike:{}};
 const target={id:"ichigo",actorSymbol:642,alive:true,inAir:false,x:120,y:570,facing:-1,pose:"idle",frame:1,actionState:0,isAllowBeHit:true};
 assert.equal(sampleArcadeCandidateNeutral({level:1,cpu,target,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>assert.fail("forged J3 must not sample RNG")}),null);
 pack.dispose();assert(!isOriginalStockSakuraJ3(pack));assert.equal(pack.body({frame:220,x:100,y:570,facing:1}),null);
});
