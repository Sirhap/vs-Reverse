import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaJump,stepStockRukiaJump} from "../core/stock-rukia-jump.mjs";
import {enterStockRukiaAirU,stepStockRukiaAirU} from "../core/stock-rukia-air-u.mjs";
import {readStockRukiaAirUContact,isStockRukiaAirUContact} from "../core/stock-rukia-air-u-contact.mjs";

function input(facing=1){
  let k=createStockRukiaJump({x:530,y:570,facing}),t=0;
  for(;k.y>520&&t<60;t++)k=stepStockRukiaJump(k,{jump:t===0},{animation:t%2===0}).state;
  let a=enterStockRukiaAirU(k,{skill:true},{animation:t%2===0});
  assert.ok(a);
  while(a.state.frame<116)a=stepStockRukiaAirU(a.state,{animation:++t%2===0});
  return {attacker:a.state,receipt:a.receipt,animationTick:true,opposingPair:true,counterContact:false,
    victim:{fighterId:"naruto",actorSymbol:737,x:a.state.x+100*facing,y:570,facing:-facing,alive:true,
      grounded:true,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",hitGap:0,canBeHit:true,
      defending:false,steel:false,hurtOverride:false,allowLoseHP:true,defenseRate:1,flatDefense:0,hp:1000,hpMax:1000}};
}
test("live owned tzatm overlap carries exact nonlethal damage, signed velocity, Qi and type-5 effect",()=>{
  for(const facing of [1,-1]){
    const i=input(facing),h=readStockRukiaAirUContact(i);
    assert(isStockRukiaAirUContact(h));
    assert(!isStockRukiaAirUContact({...h}));
    assert(Object.isFrozen(h)&&Object.isFrozen(h.target)&&Object.isFrozen(h.attacker));
    assert.deepEqual(h.target,{fighterId:"naruto",actorSymbol:737,x:i.victim.x,y:570,facing:-facing,frame:1});
    assert.deepEqual(h.hurtVelocity,{x:6*facing,y:6});
    assert.deepEqual([h.sourceFrame,h.victimFrame,h.hpBefore,h.hpAfter,h.hpLost,h.ownerQiDelta,h.targetQiDelta],
      [116,1,1000,880,120,15,9.6]);
    assert.deepEqual(h.hitVO,{id:"tz",power:120,hitType:5,hitx:6,hity:6,hurtTime:0,hurtType:1,
      isBreakDef:false,checkDirect:true});
    assert.deepEqual([h.effect.symbolId,h.effect.soundId,h.effect.freezeMs,h.effect.defaultFreezeCounter],
      [679,6,400,24]);
    assert.equal(i.victim.hp,1000,"pure adjudication does not update HP");
  }
});
test("excludes lethal, reductions, protected/stale targets, fabricated motion and whiff",()=>{
  const i=input(),victim=i.victim;
  for(const patch of [{hp:120},{hp:0},{hp:1001},{hpMax:2000},{allowLoseHP:false},{defenseRate:.9},
    {flatDefense:1},{hitGap:1},{cachedBodyFrame:null},{defending:true},{x:victim.x+100}]){
    assert.equal(readStockRukiaAirUContact({...i,victim:{...victim,...patch}}),null);
  }
  assert.equal(readStockRukiaAirUContact({...i,receipt:{...i.receipt}}),null);
  assert.equal(readStockRukiaAirUContact({...i,counterContact:true}),null);
  assert.equal(readStockRukiaAirUContact({...i,victim:{...victim,hp:121}}).hpAfter,1);
});
