import test from "node:test";import assert from "node:assert/strict";
import {createStockGuard,pollStockGuard,stepStockGuardAnimation,RENJI_GUARD_PROFILE,stockLightGuardLoss,STOCK_NARUTO_LIGHT_GUARD_FX,applyStockGuardContact} from "../core/stock-guard.mjs";
import {readStockFirstJHitVO} from "../core/stock-first-j.mjs";
import {stockContactEffectFreezeFrames} from "../core/stock-hit-effect-freeze.mjs";
const vo=readStockFirstJHitVO("naruto");
test("original Naruto type2 onto Renji type0: shared source chip/debit/break boundaries",()=>{
 assert.deepEqual([vo.power,vo.hitType,RENJI_GUARD_PROFILE.defenseType,STOCK_NARUTO_LIGHT_GUARD_FX.symbolId],[20,2,0,571]);
 assert.deepEqual(stockLightGuardLoss(vo.power,500,4),{chip:1,energyCost:4,breakGuard:false,extraChip:0,hpAfter:499,energyAfter:0});
 assert.deepEqual(stockLightGuardLoss(vo.power,500,3),{chip:1,energyCost:4,breakGuard:true,extraChip:2,hpAfter:497,energyAfter:0});
 assert.equal(stockContactEffectFreezeFrames({kind:"block",hitType:2}),3);assert.equal(stockContactEffectFreezeFrames({kind:"break",hitType:2}),30);
 assert.equal(stockLightGuardLoss(vo.power,1,0).hpAfter,0);
 assert.equal(stockLightGuardLoss(vo.power,500,-1),null);
});
test("source Renji guard startup, 4-frame recontact gate, hold and real release on ordinary contact",()=>{
 let g=createStockGuard({id:"renji",actorSymbol:696,x:500,y:570,facing:-1,energy:100,hp:500,hpMax:500},{profile:RENJI_GUARD_PROFILE});
 g=pollStockGuard(g,{down:true});assert.equal(g.frame,1017);assert.equal(g.defenseActive,false);
 for(let i=0;i<4;i++)g=stepStockGuardAnimation(g,{down:true});
 assert.equal(g.frame,1020);assert.equal(g.defenseActive,true);
 g=applyStockGuardContact(g,{kind:"block",hpBefore:500,hpAfter:499,energyBefore:100,energyAfter:96,victimQiGain:1.6,holdAnimation:5,hitGap:4,vectorX:0,dampingX:1,hitVO:vo});
 assert.equal(g.hitGap,4);assert.equal(g.canBeHit,false);assert.equal(g.energyCooldown,24);
 for(let i=0;i<4;i++)g=stepStockGuardAnimation(g,{down:false});
 assert.equal(g.hitGap,0);assert.equal(g.canBeHit,true);assert.equal(g.energyCooldown,20);
 for(let i=0;i<20;i++)g=stepStockGuardAnimation(g,{down:false});
 assert.equal(g.frame,1);assert.equal(g.defenseActive,false);assert.equal(g.energyCooldown,0);
});

test("R2 exact Renji air gates preserve source attack>skill>jump>dash, no unsupported substitution",async()=>{
 const {selectArcadeRenjiJumpAction:choose}=await import("../core/stock-arcade-candidate-ai.mjs");
 const base={jumpState:{inAir:true,jumpTimes:1,jumpGranted:true},energy:100,energyOverLoad:false};
 assert.equal(choose({...base,airAttack:true,skillAIR:true,jump:true,dash:true}),"attackAIR");
 assert.equal(choose({...base,skillAIR:true,jump:true,dash:true}),"skillAIR");
 assert.equal(choose({...base,jump:true,dash:true}),"jump");
 assert.equal(choose({...base,dash:true}),"air-dash");
 assert.equal(choose({...base,energy:29,energyOverLoad:true,dash:true}),"jump-motion");
 assert.equal(choose({...base,energy:29,energyOverLoad:false,dash:true}),"air-dash");
 assert.equal(choose({...base,jumpState:{inAir:true,jumpTimes:0,jumpGranted:true,airHitTimes:0},airAttack:true,skillAIR:true,jump:true,dash:true}),"jump-motion");
 assert.equal(choose({...base,jumpState:{inAir:false,jumpTimes:2},landingAttack:true,dash:true}),"landing-j");
});
