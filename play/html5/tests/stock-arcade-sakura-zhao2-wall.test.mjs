import assert from "node:assert/strict";
import test from "node:test";
import {beginSakuraZhao2,stepSakuraZhao2,readSakuraZhao2Hit} from "../core/stock-sakura-zhao2.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";
import {readStockFirstJFrame} from "../core/stock-first-j.mjs";
import {stockSecondJWorldRect} from "../core/stock-second-j.mjs";
import {stockHitWallRecoil} from "../core/stock-guard.mjs";
const seed=facing=>({id:"sakura",actorSymbol:629,slot:"p2",alive:true,grounded:true,inAir:false,active:"move",actionState:0,pose:"idle",frame:1,x:500,y:570,facing,isTouchBottom:true,cachedBodyFrame:1,hitGap:0,isAllowBeHit:true});
test("original F425 actual warm ground idle rectangle and mirrored owner recoil clock",()=>{
 for(const facing of [-1,1]){
  let s=beginSakuraZhao2(seed(facing),{action:"zhao2"},{enabled:true});
  for(let i=0;s.frame<424;i++)s=stepSakuraZhao2(s,{stage,animation:i%2===0});
  // Exact measured natural stage coordinates in the source-only kernel,
  // no such position injection is used in actual entrance acceptance.
  const x=facing===-1?28.53333333333334:971.4666666666667;
  s=stepSakuraZhao2(s,{stage,animation:true,position:{...s,x:x-s.vecX*.5,y:570}});
  assert.equal(s.frame,425);assert(s.steel);assert(Math.abs(s.x-x)<1e-8);
  const v={id:"ichigo",actorSymbol:642,slot:"p1",frame:1,x:facing===-1?10:990,y:570,facing:-facing,isTouchSide:true,grounded:true,inAir:false};
  const body=stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,v),h=readSakuraZhao2Hit(s,body,{animation:true,opposingPair:true});
  assert(h);assert.deepEqual(h.hitVO,{id:"zh2",power:60,hitType:3,hitx:7,hity:-8,hurtTime:700,hurtType:0,isBreakDef:false});
  assert.equal(readSakuraZhao2Hit(s,body,{animation:true,opposingPair:true,spent:[425]}),null);
  const recoil=stockHitWallRecoil(s,v,h.hitVO);assert(Math.abs(recoil.x+facing*9.8)<1e-8);assert(Math.abs(recoil.dampingX-.9)<1e-8);
  assert.equal(stockHitWallRecoil(s,{...v,isTouchSide:false},h.hitVO),null);
  const position={...s,vec2X:recoil.x,damping2X:recoil.dampingX};
  assert.equal(stepSakuraZhao2(s,{stage,worldRan:false,position}),s);
  const next=stepSakuraZhao2(s,{stage,animation:false,position});
  assert.equal(next.frame,425);assert(next.steel);
  assert(Math.abs(next.x-(s.x+(s.vecX+recoil.x)*.5))<1e-8);
  assert(Math.abs(next.vec2X+facing*8.9)<1e-8,"original secondary damping must spend .9 exactly once");
 }
});

test("fabricated or copied ground wall 招2 cannot mint a surviving hit",async()=>{
 const {ownsArcadeSakuraSpecialWallHit,beginArcadeSakuraLift}=await import("../core/stock-arcade-candidate-strike.mjs");
 const mission={},entry={},victim={id:"ichigo",actorSymbol:642,slot:"p1",frame:1,cachedBodyFrame:1,pose:"idle",active:"move",hp:410,isTouchSide:true,grounded:true,inAir:false};
 const h={sourceAction:"sakura-zhao2",window:425,frame:425,hpBefore:410,hpAfter:350,wall:true,recoil:9.8,recoilDamping:.9,hitVO:{id:"zh2",power:60,hitType:3,hitx:7,hity:-8,hurtTime:700,hurtType:0,isBreakDef:false}};
 for(const hit of [h,{...h},{...h,sourceAction:"sakura-skill2"},{...h,window:426},{...h,hpAfter:0}]){
  assert.equal(ownsArcadeSakuraSpecialWallHit(hit,mission,entry,victim,{skill2:{}}),false);
  assert.equal(beginArcadeSakuraLift({hit,mission,entry,victim}),null);
 }
});
