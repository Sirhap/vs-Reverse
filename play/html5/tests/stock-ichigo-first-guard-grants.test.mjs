import test from "node:test";
import assert from "node:assert/strict";
import {createStockGuard,pollStockGuard,stepStockGuardAnimation,hasFirstIchigoGuardGrant,ICHIGO_GUARD_PROFILE} from "../core/stock-guard.mjs";
const idle={...createStockGuard({id:"ichigo",actorSymbol:642,x:300,y:570,facing:1},{profile:ICHIGO_GUARD_PROFILE}),slot:"p1",active:"guard"};
test("first Ichigo guard grant needs the genuine guard entry and original state",()=>{
 assert.equal(hasFirstIchigoGuardGrant({...idle,frame:756,pose:"guard",actionState:20}),false);
 let s=pollStockGuard(idle,{down:true});assert.equal(s.frame,753);assert.equal(hasFirstIchigoGuardGrant(s),true);
 for(let i=0;i<3;i++){s=stepStockGuardAnimation(s,{down:true});assert.equal(hasFirstIchigoGuardGrant(s),true);}
 assert.equal(s.frame,756);
 for(const patch of [{actorSymbol:1168},{slot:"p2"},{id:"ichigo_wanjie"},{grounded:false},{inAir:true},{defenseHiting:true},{actionState:21},{alive:false}]){
  assert.equal(hasFirstIchigoGuardGrant({...s,...patch}),false);
 }
 while(s.frame!==759)s=stepStockGuardAnimation(s,{});
 assert.equal(s.isDefensing,false);assert.equal(hasFirstIchigoGuardGrant(s),true);
 s=stepStockGuardAnimation(stepStockGuardAnimation(s,{}),{});assert.equal(s.frame,1);assert.equal(hasFirstIchigoGuardGrant(s),false);
});
