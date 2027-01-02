import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {loadOriginalSasukeSecondJ,isOriginalSasukeSecondJ} from "../core/original-stock-sasuke-second-j.mjs";
import {enterSasukeFirstJ,stepSasukeFirstJ,readSasukeFirstJHit,readSasukeJ2HitWindow,ownsStockSasukeJ2} from "../core/stock-sasuke-first-j.mjs";
import {sampleArcadeCandidateNeutral} from "../core/stock-arcade-candidate-ai.mjs";
import {ownsArcadeSasukeJ2Strike} from "../core/stock-arcade-candidate-strike.mjs";
const root=new URL("../assets/",import.meta.url);
async function setup(){
 const keep=new Map(["location","fetch","createImageBitmap"].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  globalThis.location={origin:root.origin};globalThis.fetch=async u=>{assert(u.href.startsWith(root.href));const r=new Response(await readFile(u),{headers:{"content-type":u.pathname.endsWith(".json")?"application/json":"image/png"}});Object.defineProperty(r,"url",{value:u.href});return r;};
  globalThis.createImageBitmap=async b=>{const a=Buffer.from(await b.arrayBuffer());return {width:a.readUInt32BE(16),height:a.readUInt32BE(20),close(){}};};
  return await loadOriginalSasukeSecondJ();
 }finally{for(const [k,d] of keep)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
}
const start=d=>enterSasukeFirstJ({id:"sasuke",actorSymbol:548,pose:"idle",frame:1,x:500,y:570,facing:d,vecX:0,vecY:0},{attack:true},{grounded:true,alive:true});
const step=(s,pack,input={},animation=true,worldRan=true)=>stepSasukeFirstJ(s,{animation,worldRan,input,chainPack:pack});
const wide={left:-1000,right:2000,top:-500,bottom:650};
test("signed original F169–174 J1 grant, both separate k2 windows, literal cues and mirror motion; fake packet and frozen callback rejected",async()=>{
 const pack=await setup();assert(isOriginalSasukeSecondJ(pack));assert(!isOriginalSasukeSecondJ({...pack}));
 for(const d of [-1,1]){
  let pre=start(d);while(pre.frame<168)pre=step(pre,pack);
  assert.equal(step(pre,pack,{attack:true}).frame,169);
  for(const f of [169,172,174]){
   let a=start(d);while(a.frame<f)a=step(a,pack);
   assert.equal(step(a,pack,{attack:true},false,false),a);
   const cold=step(a,{...pack},{attack:true},false);assert.equal(cold.pose,"handoff");
   let j=step(a,pack,{attack:true},false);assert.equal(j.frame,187);assert(ownsStockSasukeJ2(j));assert(!ownsStockSasukeJ2({...j}));
   const hits=[],cues=[];for(;j.frame<212;){j=step(j,pack);if(j.soundId)cues.push([j.frame,j.soundId]);const h=readSasukeFirstJHit(j,wide);
    if(h){hits.push([j.frame,readSasukeJ2HitWindow(j),h.hitVO.id,h.hitVO.power,h.hitVO.hitType]);assert.equal(readSasukeJ2HitWindow({...j}),null);assert.equal(readSasukeFirstJHit({...j},wide),null);assert.equal(readSasukeFirstJHit(j,{...wide,left:h.rect.x+h.rect.width}),null);}
    if(j.frame===190)assert.equal(j.vecX,8*d);
    if(j.frame===199)assert.equal(j.dampingX,.8);
   }
   assert.deepEqual(hits,[[192,192,"k2",30,2],[193,192,"k2",30,2],[198,198,"k2",30,2],[199,198,"k2",30,2]]);
   assert.deepEqual(cues,[[188,50],[189,53],[194,50],[195,53]]);
   assert.deepEqual([step(j,pack).frame,step(j,pack).actionState],[1,0]);
   assert(!ownsArcadeSasukeJ2Strike({read:()=>j},{},j.frame));
  }
  let late=start(d);while(late.frame<175)late=step(late,pack);assert.equal(step(late,pack,{attack:true}).frame,176);
 }
 assert.equal(sampleArcadeCandidateNeutral({level:1,cpu:{id:"sasuke",actorSymbol:548,alive:true,inAir:false,x:100,y:570,facing:1,pose:"j2",frame:203,actionState:10,qi:0,energy:100,isTouchBottom:true,strike:{}},target:{id:"ichigo",actorSymbol:642,alive:true,inAir:false,x:120,y:570,facing:-1,pose:"idle",frame:1,actionState:0,isAllowBeHit:true},moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>assert.fail("forged J2 must not sample RNG")}),null);
 pack.dispose();
});
