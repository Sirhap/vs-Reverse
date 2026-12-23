import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaJump,stepStockRukiaJump} from "../core/stock-rukia-jump.mjs";
import {enterStockRukiaAirBisha as enter,stepStockRukiaAirBisha as step} from "../core/stock-rukia-air-bisha.mjs";
import {resolveStockRukiaAirBishaHit as hit,isStockRukiaAirBishaHit as owns,getStockRukiaAirBishaWallKick as kick} from "../core/stock-rukia-air-bisha-hit.mjs";
import {beginStockNarutoAirBishaHeavyDown as start,stepStockNarutoAirUHeavyDown as next} from "../core/stock-naruto-air-u-heavy-down.mjs";
const go=(fn,s,...args)=>fn(s,...args).state;
function pose(f,dir){let k=createStockRukiaJump({x:560,y:570,facing:dir});while(k.frame!==53)k=go(stepStockRukiaJump,k,{jump:true},{animation:true});let a=enter(k,{super:true},{qi:200}).state;while(a.frame<f)a=go(step,a,{animation:true});return a;}
const v=(x,dir)=>({fighterId:"naruto",actorSymbol:737,x,y:570,frame:1,facing:-dir,grounded:true,alive:true,inAir:false,canBeHit:true,hitGap:0,cachedBodyFrame:1,hp:1000,hpMax:1000,
 actionState:0,actionLabel:"站立",defending:false,steel:false,hurtOverride:false,allowLoseHP:true,defenseRate:1,flatDefense:0,isTouchSide:true});
const args=(a,b)=>({attacker:a,victim:b,animationTick:true,opposingPair:true,counterContact:false});
test("four original air markers, both sides: sbs distinct from ground 280/+20/ordinary bounce",()=>{
 for(const dir of [-1,1])for(const f of [680,681,682,683]){
   const a=pose(f,dir),b=v(a.x+42*dir,dir),c=hit(args(a,b));assert(owns(c,b));assert(!owns(c,{...b}));assert.equal(kick(c,a),-20*dir);
   assert.deepEqual([c.hitVO.id,c.rawDamage,c.hpAfter,c.hurtVelocity.x,c.hurtVelocity.y,c.ownerQiDelta,c.targetQiDelta],["sbs",240,760,15*dir,10,0,19.2]);
   assert.equal(start({...b},c),null);let n=start(b,c);assert.equal(start(b,c),null);const events=[];
   assert.equal(n.state.frame,1033);for(let i=0;i<250&&n.state.phase!=="idle";i++){n=next(n.state,{animation:i%2===1});events.push(...n.receipt.events);}
   const floor=events.find(e=>e.type==="heavy-floor");
   assert.deepEqual(floor.effects.map(e=>[e.symbol,e.soundId]),[[280,19],[246,undefined]]);assert(!events.some(e=>e.type==="normal-bounce"));
   assert.deepEqual([n.state.hp,n.state.phase,n.state.actionState],[760,"idle",0]);
 }});
test("copy, stale body, unsupported guard/air/low HP, tangency/miss and wrong clocks never become a hit",()=>{
 const a=pose(680,1),b=v(a.x+40,1);
 for(const q of [{x:900},{canBeHit:false},{hitGap:1},{cachedBodyFrame:null},{hp:240},{hp:0},{actorSymbol:736},{steel:true},{defending:true},{inAir:true,grounded:false}])
   assert.equal(hit(args(a,{...b,...q})),null);
 for(const q of [{attacker:{...a}},{counterContact:true},{animationTick:false},{opposingPair:false}])assert.equal(hit({...args(a,b),...q}),null);
 for(const f of [679,684])assert.equal(hit(args(pose(f,1),b)),null);
});
