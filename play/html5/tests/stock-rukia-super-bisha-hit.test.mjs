import test from "node:test";import assert from "node:assert/strict";
import {enterStockRukiaSuperBisha as enter,stepStockRukiaSuperBisha as step,applyStockRukiaSuperBishaWallKick as kick} from "../core/stock-rukia-super-bisha.mjs";
import {resolveStockRukiaSuperBishaHit as hit,isStockRukiaSuperBishaHit as owns} from "../core/stock-rukia-super-bisha-hit.mjs";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
import {stepStockNarutoPracticeGuard as guard,applyStockNarutoSuperBishaGuard as apply} from "../core/stock-rukia-j1-guard.mjs";
import {beginStockNarutoSuperBishaFly as fly,stepStockNarutoGroundUFly as fall} from "../core/stock-naruto-ground-u-fly.mjs";
const options={animationTick:true,opposingPair:true,counterContact:false},go=(a,b,o)=>hit({attacker:a,victim:b,...options,...o});
function caster(frame,facing=1){let s=enter(createStockRukiaWalk({x:500,y:570,facing}),{down:true,super:true},{qi:300}).state;while(s.frame!==frame)s=step(s,{animation:true}).state;return s;}
const plain=(x,facing)=>({id:"naruto",fighterId:"naruto",actorSymbol:737,x,y:570,facing,grounded:true,inAir:false,alive:true,canBeHit:true,hitGap:0,frame:1,cachedBodyFrame:1,pose:"idle",actionLabel:"站立",actionState:0,hp:1000,hpMax:1000,allowLoseHP:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,isTouchSide:true});
function defend(x,facing,energy=100){let v=createStockWalk("naruto",{x,y:570,facing});for(let i=0;i<4;i++)v=guard(v,{down:true},{animation:true,energy,energyCooldown:20,hp:1000});return v;}
test("signed hits: horizontal 20/4 then vertical ice 450/8; original first fly -21 and normal floor, owner no qi",()=>{
 for(const dir of [-1,1])for(const [f,stage] of [[769,0],[790,0],[791,1],[796,1]]){
   const a=caster(f,dir),v=plain(a.x+dir*45,-dir),q=go(a,v),ice=!!stage;
   assert(owns(q,v)&&!owns(q,{...v}));assert.deepEqual([q.rawDamage,q.hpAfter,q.effect.symbolId,q.effect.soundId,q.attackerQiGain,q.victimQiGain,q.hurtVelocity.y],
     ice?[450,550,765,13,0,20,-21]:[20,980,690,3,0,1.6,0]);assert.equal(kick(a,q).vec2X,-q.hitVO.hitx*1.4*dir);
   if(!ice)assert.equal(fly(v,q),null);else{let r=fly(v,q);assert(r);assert(!fly(v,q));const log=[];for(let i=0;i<330&&r.state.phase!=="idle";i++){r=fall(r.state,{animation:i%2===1});log.push(...r.receipt.events);}
     assert(log.some(e=>e.type==="normal-bounce"));assert(!log.some(e=>e.type==="heavy-down"));assert.equal(r.state.phase,"idle");}
   assert(!go({...a},v));assert(!go(a,{...v,hp:10}));assert(!go(a,{...v,hitGap:1}));assert(!go(a,{...v,x:a.x+400}));assert(!go(a,v,{animationTick:false}));
 }
});
test("genuine front, rear, exact energy cost and broken guard retain distinct effects/slides/gaps",()=>{
 for(const dir of [-1,1])for(const f of [769,791]){
   const a=caster(f,dir),ice=f===791,cost=ice?50:4,power=ice?450:20;
   const v=defend(a.x+dir*40,-dir,cost),c=go(a,v);assert.equal(c.kind,"block");assert.equal(c.energyAfter,0);assert.equal(c.hpLost,power*.05);
   assert.deepEqual([c.hitGap,c.holdAnimation,c.effect.symbolId,c.effect.soundId],ice?[8,10,754,26]:[4,5,678,14]);
   const u=apply(v,c);assert.equal(u.canBeHit,false);assert.equal(u.energyCooldown,24);assert(!apply(v,c));assert(!go(a,{...v}));
   const poor=defend(v.x,-dir,cost-.01),br=go(a,poor);assert.deepEqual([br.kind,br.hpLost,br.holdAnimation,br.hitGap,br.breakFx.symbolId],
      ["break",power*.15,42,ice?10:4,679]);assert(!apply(poor,br));
   const rear=go(a,defend(v.x,dir));assert.equal(rear.reason,"rear");assert.equal(rear.hpLost,power);
 }
});
