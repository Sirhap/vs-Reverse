import assert from "node:assert/strict";
import test from "node:test";
import {createStockRukiaJump,stepStockRukiaJump} from "../core/stock-rukia-jump.mjs";
import {stepStockJumpPhysics} from "../core/stock-jump.mjs";
import {enterStockRukiaAirJ,stepStockRukiaAirJ,isStockRukiaAirJReceipt,isStockRukiaAirJState,
  advanceStockRukiaAirJTimeline} from "../core/stock-rukia-air-j.mjs";

function jumpUntil(predicate,facing=1){
  let k=createStockRukiaJump({facing});
  for(let i=0;i<150;i++){
    k=stepStockRukiaJump(k,{jump:i===0},{animation:i%2===0}).state;
    if(predicate(k))return k;
  }
  throw new Error("Requested real K state not reached");
}

test("held Air J requires actual K airborne and spends old physical world before authored entry",()=>{
  const launch=jumpUntil(k=>k.frame===53);
  assert.equal(launch.inAir,false);
  assert.equal(enterStockRukiaAirJ(launch,{attack:true}),null);
  const mid=jumpUntil(k=>k.frame===58&&k.inAir);
  assert.equal(enterStockRukiaAirJ(mid,{attack:false}),null,"earlier released input does not become an air attack");
  assert.equal(enterStockRukiaAirJ({...mid},{attack:true}),null);
  assert.equal(enterStockRukiaAirJ(mid,{attack:true,jump:true}),null);
  const p=stepStockJumpPhysics(mid),r=enterStockRukiaAirJ(mid,{attack:true});
  assert.deepEqual([r.state.frame,r.state.y,r.state.vecY,r.state.dampingY],[86,p.y,0,0]);
  assert.deepEqual([r.state.airHitTimes,r.state.jumpTimes],[0,0]);
  assert(isStockRukiaAirJState(r.state));
  assert(isStockRukiaAirJReceipt(r.receipt));
  assert(!isStockRukiaAirJReceipt({...r.receipt}));
  const late=jumpUntil(k=>k.inAir&&!stepStockJumpPhysics(k).inAir);
  assert.equal(enterStockRukiaAirJ(late,{attack:true}),null,"same-wall actual landing excludes Air J");
});

for(const facing of [-1,1])test(`actual owned K → two authored cues and physical dive/landing, facing ${facing}`,()=>{
  const k=jumpUntil(k=>k.phase==="midair"&&k.inAir,facing);
  let {state,receipt}=enterStockRukiaAirJ(k,{attack:true},{animation:true});
  assert.deepEqual([state.frame,state.childFrame,state.vecX,state.vecY],[87,2,6*facing,12]);
  const rows=[receipt],entryX=state.x,entryY=state.y;
  assert.deepEqual(stepStockRukiaAirJ(state,{worldRan:false}),{state,receipt:null});
  for(let i=0;i<150&&state.phase!=="idle";i++){
    ({state,receipt}=stepStockRukiaAirJ(state,{animation:i%2===1}));
    rows.push(receipt);
  }
  assert.equal(rows[1].x-entryX,3*facing);
  assert(rows[1].y>=entryY+6);
  const events=rows.flatMap(r=>r.events);
  assert.deepEqual(events.filter(e=>e.type==="swing").map(e=>[e.frame,e.soundId,e.outPoint44100]),[[87,71,undefined],[88,72,5286]]);
  const hitFloor=rows.find(r=>r.events.some(e=>e.type==="land"));
  assert(hitFloor);
  assert.deepEqual([hitFloor.y,hitFloor.childFrame,hitFloor.jumpTimes,hitFloor.airHitTimes],[576,null,2,1]);
  assert.deepEqual([state.frame,state.phase,state.y,state.vecX,state.vecY],[1,"idle",570,0,0]);
  assert.equal(events.at(-1).callbackFrame,76);
});

test("authored timeline callback loops F100 to F92 and advances attached child twice",()=>{
  let root=86,child=null;
  for(let i=87;i<=99;i++){
    const row=advanceStockRukiaAirJTimeline(root,child);
    assert.equal(row.frame,i);root=row.frame;child=row.childFrame;
  }
  assert.deepEqual([root,child],[99,6]);
  assert.deepEqual(advanceStockRukiaAirJTimeline(root,child),{frame:92,childFrame:8,looped:true});
});

import {createStockRukiaWalk,stepStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
import {STOCK_RUKIA_AIR_J,resolveStockRukiaAirJContact,isStockRukiaAirJContact} from "../core/stock-rukia-air-j.mjs";

function approachThenK(){
  const stage=XIANSHI_STAGE;
  let walk=createStockRukiaWalk({x:stage.p1pos.x,y:stage.playerBottom,facing:1});
  for(let i=0;i<75;i++)walk=stepStockRukiaWalk(walk,{right:true,animate:i%2===0}).state;
  walk=stepStockRukiaWalk(walk).state; // physically spend residual old vector
  let k=createStockRukiaJump({x:walk.x,y:walk.y,facing:walk.facing});
  for(let i=0;i<100;i++){
    k=stepStockRukiaJump(k,{jump:i===0},{animation:i%2===0}).state;
    if(k.inAir&&k.phase==="midair")return k;
  }
  throw new Error("K did not rise into its real midair phase");
}
function target(x=XIANSHI_STAGE.p2pos.x){
  return {fighterId:"naruto",actorSymbol:737,x,y:XIANSHI_STAGE.playerBottom,facing:-1,
    frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",alive:true,grounded:true,
    hitGap:0,canBeHit:true,allowLoseHP:true,defending:false,steel:false,hurtOverride:false,
    defenseRate:1,flatDefense:0,hpMax:1000,hp:1000};
}
const probe=(attacker,victim,animationTick=true)=>resolveStockRukiaAirJContact({
  attacker,victim,animationTick,opposingPair:true,counterContact:false,
});

test("actual birth walk then owned midair K gives genuine warm tk contact and retains fixed shear",()=>{
  const k=approachThenK();
  assert(Math.abs(k.x-599.1)<1e-10);
  const foe=target();
  assert.equal(STOCK_RUKIA_AIR_J.attack.width-(1319*23230/65536/20),810/65536/20);
  let {state}=enterStockRukiaAirJ(k,{attack:true});
  assert.equal(state.frame,86);
  assert.equal(probe(state,foe),null);
  let hit=null;
  for(let i=0;i<80&&state.phase==="air-j";i++){
    const animation=i%2===0;
    state=stepStockRukiaAirJ(state,{animation}).state;
    hit=probe(state,foe,animation);
    if(hit)break;
  }
  assert(hit);
  assert(isStockRukiaAirJContact(hit));assert(!isStockRukiaAirJContact({...hit}));
  assert.deepEqual([hit.hitVO.id,hit.hitType,hit.hpAfter,hit.hurtVelocity.x,hit.hurtVelocity.y],["tk",4,960,3,6]);
  assert.deepEqual([hit.hurt.initialHold,hit.hurt.resumeCallback,hit.hurt.gap],[15,16,4]);
  assert.deepEqual([hit.effect.symbolId,hit.effect.soundId,hit.effect.freezeMs,hit.effect.defaultFreezeCounter],[690,3,50,3]);
  assert(hit.hitRect.width>0&&hit.hitRect.height>0);
  for(const patch of [{cachedBodyFrame:null},{hitGap:1},{hp:40},{defending:true},{steel:true},{grounded:false}]){
    assert.equal(probe(state,{...foe,...patch}),null);
  }
  assert.equal(probe({...state},foe),null);
  assert.equal(probe(state,foe,false),null);
  assert.equal(probe(state,target(900)),null);
  for(let i=0;i<80&&state.phase==="air-j";i++)state=stepStockRukiaAirJ(state,{animation:i%2===0}).state;
  assert.equal(state.phase,"landing");
  assert.equal(probe(state,foe),null);
});
