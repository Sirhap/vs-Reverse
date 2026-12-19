import assert from "node:assert/strict";
import test from "node:test";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {STOCK_RUKIA_J1,enterStockRukiaJ1,stepStockRukiaJ1,resolveStockRukiaJ1Contact} from "../core/stock-rukia-j1.mjs";
import {readStockFirstJFrame} from "../core/stock-first-j.mjs";
import {stockSecondJWorldRect} from "../core/stock-second-j.mjs";

const spawn=(facing=1)=>createStockRukiaWalk({x:400,y:570,facing});
const enter=facing=>enterStockRukiaJ1(spawn(facing),{attack:true},{grounded:true,alive:true});
const step=prior=>stepStockRukiaJ1(prior,{animation:true});
test("exact neutral J1 callback window, hit-independent swing, grants and recovery",()=>{
  assert.equal(enterStockRukiaJ1(spawn(),{attack:true,right:true},{grounded:true,alive:true}),null);
  let state=enter();
  assert.equal(state.frame,149);
  const shadow=stepStockRukiaJ1(state,{animation:true,worldRan:false});
  assert.equal(shadow,state);
  const timeline=[];
  for(let i=150;i<=169;i++){state=step(state);timeline.push(state);}
  assert.equal(timeline[1].vecX,4.800000000000001);
  assert.equal(timeline[1].dampingX,.48);
  assert(Math.abs(timeline[2].x-402.4)<1e-10);
  assert.deepEqual(timeline.filter(r=>r.attackActive).map(r=>r.frame),[151,152,153]);
  assert.deepEqual(timeline.filter(r=>r.swingSoundId).map(r=>[r.frame,r.swingSoundId]),[[153,72]]);
  assert.deepEqual(timeline[7].actionGrants,{attack:"砍2",zhao1:"招1"});
  assert.equal(timeline[13].actionState,40);
  assert.deepEqual(timeline[13].actionGrants,{});
  assert.deepEqual([state.pose,state.frame,state.vecX],["idle",1,0]);
});
test("clean contact must overlap positive area, retain type2 freeze, and never fake unsupported contact",()=>{
  for(const facing of [1,-1]){
    const attacker=step(step(enter(facing)));
    const standing=readStockFirstJFrame("naruto",1).body;
    const target=stockSecondJWorldRect(standing,{x:0,y:570,facing:-facing});
    const area=stockSecondJWorldRect(STOCK_RUKIA_J1.attack,attacker);
    const edge=facing===1?area.right-target.left:area.left-target.right;
    const victim={fighterId:"naruto",actorSymbol:737,x:edge-facing*.05,y:570,facing:-facing,grounded:true,alive:true,
      frame:1,cachedBodyFrame:1,actionLabel:"站立",actionState:0,hitGap:0,canBeHit:true,allowLoseHP:true,
      defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,hpMax:1000,hp:1000};
    const flags={attacker,animationTick:true,opposingPair:true,counterContact:false};
    const hit=resolveStockRukiaJ1Contact({...flags,victim});
    assert.deepEqual([hit.hpAfter,hit.hurtVelocity.x,hit.effect.freezeMs,hit.effect.defaultFreezeCounter],[970,3*facing,50,3]);
    assert.equal(resolveStockRukiaJ1Contact({...flags,victim:{...victim,x:edge+facing*.05}}),null);
    assert.equal(resolveStockRukiaJ1Contact({...flags,victim:{...victim,defending:true}}),null);
    assert.equal(resolveStockRukiaJ1Contact({...flags,victim:{...victim,hitGap:3}}),null);
    assert.equal(resolveStockRukiaJ1Contact({...flags,victim:{...victim,hp:30}}),null);
    assert.equal(resolveStockRukiaJ1Contact({...flags,attacker:{...attacker},victim}),null);
  }
});
