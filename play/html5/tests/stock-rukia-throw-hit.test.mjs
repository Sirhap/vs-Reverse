import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaThrow as enter,stepStockRukiaThrow as step} from "../core/stock-rukia-throws.mjs";
import {resolveStockRukiaThrowHit as resolve,beginStockNarutoThrowHeld as begin,stepStockNarutoThrowHeld as hold,stockThrowJReaction as jab,stockThrowWallRecoil as kick,isStockRukiaThrowHit as owns} from "../core/stock-rukia-throw-hit.mjs";
import {beginStockNarutoThrowFly,stepStockNarutoGroundUFly} from "../core/stock-naruto-ground-u-fly.mjs";
const v0=(x,f)=>({id:"naruto",fighterId:"naruto",actorSymbol:737,x,y:570,facing:f,alive:true,hp:1000,hpMax:1000,pose:"idle",frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",hitGap:0,grounded:true,inAir:false,canBeHit:true,allowLoseHP:true,steel:false,defending:false,hurtOverride:false,flatDefense:0,defenseRate:1,isTouchSide:true});
test("distinct source two-stage hits start stopped, rebound or fly, no free-standing synthetic receiver or reused receipt; both facings",()=>{
 for(const f of [1,-1])for(const u of [false,true]){
   const v=v0(410+19*f,-f);let a=enter(createStockRukiaWalk({x:410,y:570,facing:f}),v,{right:true},{targetWarm:true,ownerWarm:true,[u?"skillBuffer":"attackBuffer"]:{left:3}}).state;
   const hit=(s,b)=>resolve({attacker:s,victim:b,animationTick:true,opposingPair:true,counterContact:false});let b=v;const taken=[];
   for(let i=0;i<70&&a.phase==="throw";i++){
     const animation=i%2===1;a=step(a,{animation}).state;if(b.phase==="throw-held")b=hold(b,animation);
     if(!animation)continue;const c=hit(a,b);if(!c)continue;taken.push(c);assert(owns(c,b));assert(!owns({...c},b));assert(!hit({...a},b));
     if(c.hitType===11){
       assert.equal(c.hpAfter,b.hp);assert.equal(c.effect.symbolId,397);assert.equal(c.effect.freezeMs,400);
       const h=begin(b,c);assert(!begin(b,c));assert.equal(h.frame,1033);assert(!h.canBeHit);b=h;
     }else{
       assert.equal(kick(c,a),u?-20*f:-7*f);assert(!kick(c,{...a}));
       assert.deepEqual(c.hurtVelocity,{x:(u?15:5)*f,y:u?0:-11});
       let n=u?beginStockNarutoThrowFly(b,c):jab.begin(b,c);assert(n);assert.equal(n.state.frame,1033);assert.equal(n.state.actionState,u?22:21);
       assert.equal(n.receipt.events[0].probability,u?1:.5);let next=n.state;
       for(let j=0;j<400&&next.phase!=="idle";j++){n=(u?stepStockNarutoGroundUFly:jab.step)(next,{animation:j%2===1});next=n.state;}
       assert.equal(next.phase,"idle");break;
     }
   }
   assert.deepEqual(taken.map(c=>[c.sourceFrame,c.hpAfter,c.ownerQiDelta,c.targetQiDelta]),u?[[511,1000,0,0],[522,850,15,12]]:[[481,1000,0,0],[487,950,8.5,4]]);
 }
});
