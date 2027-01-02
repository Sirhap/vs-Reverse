import assert from "node:assert/strict";
import test from "node:test";
import {beginStockSakuraSkill2,stepStockSakuraSkill2,readStockSakuraSkill2Hit} from "../core/stock-sakura-skill2.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
import {readIchigoNarutoJ1TargetBody} from "../core/stock-naruto-j.mjs";
import {stockSecondJWorldRect} from "../core/stock-second-j.mjs";
import {stockHitWallRecoil} from "../core/stock-guard.mjs";
const seed=facing=>({id:"sakura",actorSymbol:629,slot:"p2",alive:true,grounded:true,inAir:false,active:"move",actionState:0,pose:"walk",frame:15,x:500,y:570,facing,isTouchBottom:true});
function source(facing){
 let s=beginStockSakuraSkill2(seed(facing),{action:"skill2"},{enabled:true});
 while(s.frame<328)s=stepStockSakuraSkill2(s,{stage:XIANSHI_STAGE,animation:true});
 // Anchor the *source-only kernel* at the measured wall sample; the
 // real browser acceptance must reach it by native input, not set state.
 const x=facing===-1?29.45:970.55,position={...s,x:x-s.vecX*.5,y:570};
 return stepStockSakuraSkill2(s,{stage:XIANSHI_STAGE,animation:true,position});
}
test("original final skill2 F329 actual warm air-hurt rectangle, left/right owner recoil clock",()=>{
 for(const facing of [-1,1]){
  let s=source(facing);assert.equal(s.frame,329);
  const v={id:"ichigo",actorSymbol:642,slot:"p1",frame:783,x:facing===-1?7.55:992.45,y:538.65,facing:-facing,isTouchSide:true,grounded:false,inAir:true};
  assert(Math.abs(s.x-(facing===-1?29.45:970.55))<1e-8);
  const body=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(783),v),h=readStockSakuraSkill2Hit(s,body,{animation:true,opposingPair:true,spent:[315,323]});
  assert(h);assert.deepEqual(h.hitVO,{id:"kj2",power:60,hitType:3,hitx:4,hity:-5,hurtTime:500,hurtType:0,isBreakDef:false});
  assert.equal(readStockSakuraSkill2Hit(s,body,{animation:true,opposingPair:true,spent:[315,323,329]}),null);
  assert.equal(readStockSakuraSkill2Hit(s,body,{animation:false,opposingPair:true,spent:[315,323]}),null);
  const recoil=stockHitWallRecoil(s,v,h.hitVO);assert(Math.abs(recoil.x+facing*5.6)<1e-9);assert(Math.abs(recoil.dampingX-.9)<1e-9);
  assert.equal(stockHitWallRecoil(s,{...v,isTouchSide:false},h.hitVO),null);
  const position={...s,vec2X:recoil.x,damping2X:recoil.dampingX};
  assert.equal(stepStockSakuraSkill2(s,{stage:XIANSHI_STAGE,worldRan:false,position}),s);
  const next=stepStockSakuraSkill2(s,{stage:XIANSHI_STAGE,animation:false,position});
  assert(Math.abs(next.x-(s.x+(s.vecX+recoil.x)*.5))<1e-8);
  assert(Math.abs(next.vec2X+facing*4.7)<1e-8,"original secondary damping must spend .9 once");
 }
});

test("a copied or fabricated final wall report cannot mint a new hurt receipt",async()=>{
 const {ownsArcadeSakuraSkill2FinalWallHit,beginArcadeSakuraLift}=await import("../core/stock-arcade-candidate-strike.mjs");
 const mission={},entry={},owner={skill2:{}},v={id:"ichigo",actorSymbol:642,slot:"p1",sakuraLift:{},hp:440,frame:783,cachedBodyFrame:783,active:"suigetsu-hurt",pose:"hurt",actionState:21,hitGap:0,isTouchSide:true,inAir:true,grounded:false};
 const h={sourceAction:"sakura-skill2",window:329,frame:329,hpBefore:440,hpAfter:380,wall:true,recoil:5.6,recoilDamping:.9,hitVO:{id:"kj2",power:60,hitType:3,hitx:4,hity:-5,hurtTime:500,hurtType:0,isBreakDef:false}};
 for(const hit of [h,{...h,window:323},{...h,sourceAction:"sakura-zhao2"},{...h,hpAfter:0}]){
   assert.equal(ownsArcadeSakuraSkill2FinalWallHit(hit,mission,entry,v,owner),false);
   assert.equal(beginArcadeSakuraLift({hit,mission,entry,victim:v}),null);
 }
});
