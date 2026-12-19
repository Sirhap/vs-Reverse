import test from "node:test";
import assert from "node:assert/strict";
import {readStockKonAttackRect,resolveStockKonStandingContact,resolveStockKonGuardContact} from "../core/stock-kon-assist-contact.mjs";
import {createStockGuard,pollStockGuard,stepStockGuardAnimation,applyStockGuardContact} from "../core/stock-guard.mjs";

const target={id:"naruto",x:637.1,y:570,frame:1,cachedBodyFrame:1,facing:-1,pose:"idle",
  active:"move",grounded:true,alive:true,hp:1000};
const kon={active:true,direct:1,hitActive:true,frame:63,x:506.1,y:570};
const run=(a=kon,b=target,animation=true)=>resolveStockKonStandingContact(a,b,{animation});

test("Kon original ATM1 held marker has only F37–64",()=>{
  assert.equal(readStockKonAttackRect(36),null);
  assert.equal(readStockKonAttackRect(65),null);
  for(let f=37;f<65;f+=2)assert.deepEqual(readStockKonAttackRect(f),readStockKonAttackRect(f+1));
  assert.equal(readStockKonAttackRect(37).x,10.95);
  assert.equal(readStockKonAttackRect(63).x,80.45);
});

test("Independently sourced Kon true F63 west-side contact on first-form Naruto",()=>{
  assert.equal(run({...kon,frame:62}),null);
  const hit=run();
  assert.deepEqual([hit.hpBefore,hit.hpAfter,hit.freeze,hit.hitType,hit.ownerQiDelta,hit.targetQiDelta],
    [1000,990,3,2,1.5,.8]);
  assert(Math.abs(hit.hitCenter.x-623.6925083160401)<1e-9);
  assert(Math.abs(hit.hitCenter.y-554.3407079542988)<1e-9);
  assert(Math.abs(hit.hitRect.width-.6051048278809503)<1e-9);
  assert.deepEqual(hit.hurtVelocity,{x:1,y:0});
});

test("Unverified actors and tangent/default positions fail closed",()=>{
  for(const change of [{id:"gaara"},{active:"guard"},{hp:10},{hitGap:4},{cachedBodyFrame:null},{grounded:false}])
    assert.equal(run(kon,{...target,...change}),null);
  assert.equal(run({...kon,x:344.1}),null);
  assert.equal(run(kon,target,false),null);
});

const guardedKon={...kon,x:509.1};
const held={down:true};
function steadyGuard(){
  let state=createStockGuard(target);
  state=pollStockGuard(state,held);
  for(let i=0;i<4;i++)state=stepStockGuardAnimation(state,held);
  return {...state,active:"guard",cachedBodyFrame:state.frame};
}
const guarded=(a=guardedKon,b=steadyGuard(),options={})=>
  resolveStockKonGuardContact(a,b,{animation:true,guardHeld:true,...options});

test("Kon F63 front guard uses Naruto F1018 geometry, raw .5/2 chip/stamina and the separate add #571/#14 cue",()=>{
  assert.equal(guarded({...guardedKon,frame:62}),null);
  assert.equal(guarded(kon),null); // standing body F63 would already contact here.
  const hit=guarded();
  assert.deepEqual([hit.kind,hit.id,hit.sourceFrame,hit.hitType,hit.hpAfter,hit.energyAfter,hit.holdAnimation,hit.hitGap,
    hit.vectorX,hit.dampingX,hit.ownerQiDelta,hit.victimQiGain,hit.freeze],
    ["block","atm1",63,2,999.5,98,5,4,1,1,1.5,.8,3]);
  assert.deepEqual([hit.guardFx.symbolId,hit.guardFx.soundId,hit.guardFx.blendMode,hit.guardFx.freezeMs],[571,14,"add",50]);
  assert.ok(Math.abs(hit.hitRect.width-2.5984794616699673)<1e-9);
  assert.ok(Math.abs(hit.hitCenter.x-625.6958209991456)<1e-9);
  assert.ok(Math.abs(hit.hitCenter.y-555.1019932717085)<1e-9);
  const state=steadyGuard(),paid=applyStockGuardContact(state,hit);
  assert.deepEqual([paid.hp,paid.energy,paid.qi,paid.energyCooldown,paid.canBeHit,paid.defenseHold,paid.hitGap,paid.defenseHit.id],
    [999.5,98,.8,24,false,5,4,"atm1"]);
  assert.equal(guarded(guardedKon,paid),null);
});

test("Kon facing determines the mirrored push and cue, not his summoning fighter; rear and simultaneous cases fail closed",()=>{
  const b=steadyGuard();
  const a={...guardedKon,x:1000-guardedKon.x,direct:-1};
  const mir=guarded(a,{...b,x:1000-b.x,facing:1});
  assert.ok(mir);
  assert.deepEqual([mir.vectorX,mir.effectFacing],[-1,-1]);
  assert.ok(Math.abs(mir.hitCenter.x-(1000-guarded().hitCenter.x))<1e-9);
  assert.equal(guarded(a,{...b,x:1000-b.x,facing:-1}),null);
  assert.equal(guarded(guardedKon,{...b,facing:1}),null);
  assert.equal(guarded(guardedKon,b,{simultaneous:true}),null);
  assert.equal(guarded({...guardedKon,frame:37,x:590},{...b,isTouchSide:true}),null);
});

test("exactly 2 stamina blocks and preserves fractional chip; startup/recovery, low HP and unheld S never masquerade as block",()=>{
  const b=steadyGuard();
  const exact=guarded(guardedKon,{...b,hp:.5001,energy:2});
  assert.equal(exact.energyAfter,0);
  assert.ok(exact.hpAfter>0);
  for(const change of [{energy:1.999},{hp:.5},{frame:1017,cachedBodyFrame:1017},{frame:1021,pose:"guard-recovery"},
      {defenseActive:false},{isDefensing:false},{defenseHiting:true},{canBeHit:false},{hitGap:4},
      {cachedBodyFrame:1017},{actorSymbol:999},{allowLoseHP:false},{grounded:false}]){
    assert.equal(guarded(guardedKon,{...b,...change}),null);
  }
  assert.equal(guarded(guardedKon,b,{guardHeld:false}),null);
  assert.equal(guarded(guardedKon,b,{animation:false}),null);
});
