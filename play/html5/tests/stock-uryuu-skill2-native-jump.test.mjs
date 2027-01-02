import test from "node:test";
import assert from "node:assert/strict";
import {seedUryuuUpJFallJump,selectUryuuSkill2NativeJumpAction} from "../core/stock-uryuu-ground.mjs";
import {createStockJump,pollStockJump,stepStockJumpAnimation} from "../core/stock-jump.mjs";
test("original #387 native air grant order and jump count after grounded lift",()=>{
 const state=createStockJump("uryuu",{phase:"fall",frame:63,inAir:true,controllerOnFloor:false,falling:true,jumpGranted:true,horizontalAirGrant:true,jumpTimes:2,airHitTimes:1,gravity:8.4,y:420.5});
 assert.equal(seedUryuuUpJFallJump({},state),null,"copy or unsigned original motion cannot authorize a handoff");
 const select=flags=>selectUryuuSkill2NativeJumpAction({state,airGrant:true,energy:150,jump:true,dash:true,...flags});
 assert.equal(select({airAttack:true,skillAIR:true,bishaAIR:true}),"attackAIR");
 assert.equal(select({skillAIR:true,bishaAIR:true}),"skillAIR");
 assert.equal(select({bishaAIR:true}),"bishaAIR");
 assert.equal(select({}),"jump");assert.equal(select({jump:false}),"air-dash");
 assert.equal(select({jump:false,energy:20,energyOverLoad:true}),"jump-motion");
 assert.equal(select({airGrant:false,landingGrant:true,attack:true}),"landing-j");
 assert.equal(select({state:{...state,jumpTimes:0},airAttack:false}),"jump-motion");
 assert.equal(select({state:{...state,airHitTimes:0},airAttack:true}),"jump");
 const pending=pollStockJump(state,{jump:true}),launch=stepStockJumpAnimation(pending);
 assert.deepEqual([pending.frame,pending.jumpDelay,pending.jumpTimes],[63,1,2]);
 assert.deepEqual([launch.frame,launch.jumpTimes,launch.airHitTimes,launch.vecY,launch.inAir],[53,1,1,-15,true]);
});


test("Uryuu grounded landing enters original F68 and shares the same-wall animation if due",()=>{
 const descending=createStockJump("uryuu",{phase:"descent",frame:58,inAir:false,isTouchBottom:true,controllerOnFloor:false,falling:true,jumping:false,landingGrant:true,jumpTimes:1,airHitTimes:1,vecY:0});
 const land=pollStockJump(descending,{});assert.deepEqual([land.phase,land.frame,land.jumpTimes],["landing",68,2]);
 const first=stepStockJumpAnimation(land);assert.equal(first.frame,69);assert.equal(first.landingAttackGranted,false);
 const next=stepStockJumpAnimation(first);assert.equal(next.frame,70);assert.equal(next.landingAttackGranted,true);
 assert.equal(stepStockJumpAnimation(next).frame,1);
});
