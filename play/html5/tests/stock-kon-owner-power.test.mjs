import test from "node:test";
import assert from "node:assert/strict";
import {applyStockKonOwnerPower} from "../core/stock-kon-owner-power.mjs";
import {applyStockKonPowerBuff,stepStockKonPowerBuff} from "../core/stock-kon-assist-state.mjs";

test("F69 uses raw HitVO power for charge and only scales original J damage",()=>{
  const buff=applyStockKonPowerBuff(null,{ownerId:"p1",attackRate:1});
  const k1={hitVO:{id:"k1",power:40,hitType:1,hurtTime:300},rawDamage:40,hpBefore:1000,
    hpAfter:960,hurtVelocity:{x:3,y:0}};
  const j1=applyStockKonOwnerPower(k1,buff);
  const k2={hitVO:{id:"k2",power:50,hitType:1,hurtTime:400},rawDamage:50,hpBefore:j1.hpAfter,
    hpAfter:898,hurtVelocity:{x:2,y:0}};
  const j2=applyStockKonOwnerPower(k2,buff);
  assert.deepEqual([j1.hitVO.power,j1.rawDamage,j1.hpAfter,j1.ownerQiDelta,j1.targetQiDelta],[40,52,948,6.800000000000001,3.2]);
  assert.deepEqual([j2.hitVO.power,j2.rawDamage,j2.hpAfter,j2.ownerQiDelta,j2.targetQiDelta],[50,65,883,8.5,4]);
  assert.equal(j1.hitVO.hurtTime,k1.hitVO.hurtTime);
  assert.equal(j2.hurtVelocity,k2.hurtVelocity);
});

test("No forged owner, expiry, zero-health or non-Ichigo hit falls through the boost lane",()=>{
  const hit={hitVO:{id:"k1",power:40},rawDamage:40,hpBefore:52};
  let b=applyStockKonPowerBuff(null,{ownerId:"p1",attackRate:1});
  assert.equal(applyStockKonOwnerPower(hit,b),null);
  assert.equal(applyStockKonOwnerPower({...hit,hpBefore:53},{...b,ownerId:"p2"}),null);
  assert.equal(applyStockKonOwnerPower({...hit,hitVO:{id:"atm1",power:10},rawDamage:10,hpBefore:100},b),null);
  for(let i=0;i<300;i++)b=stepStockKonPowerBuff(b,{ownerId:"p1",ownerRendered:true});
  assert.equal(b.attackRate,1);
  assert.equal(applyStockKonOwnerPower({...hit,hpBefore:53},b),null);
});
