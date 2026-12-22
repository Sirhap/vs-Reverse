// Source-clock branch tests. No HP or random-number setup / no fabricated KO receipt.
import assert from "node:assert/strict";
import test from "node:test";
import {readExpiredIchigoZhao3Hurt} from "../core/stock-naruto-zhao3-victim.mjs";
test("dead airborne mid hurt uses secondary, not primary, velocity for direct F790; no intermediate F777",()=>{
  const a={inAir:true,x:60,y:466,facing:-1,vecX:8,vecY:-4,vec2X:2,vec2Y:0};
  const t=readExpiredIchigoZhao3Hurt(a);
  assert.deepEqual([t.phase,t.frame,t.childFrame,t.actionState,t.vecX,t.vecY,t.facing,t.flyLeft,t.events.map(e=>e.type)],
    ["fly",790,2,22,-2,0,1,15,["death-voice"]]);
});
test("already on floor: go immediately to F805, preserve primary motion and state 21, low impact *then* death voice",()=>{
  const a={inAir:false,x:54,y:405,facing:1,vecX:-3,vecY:0,vec2X:0,vec2Y:0};
  const t=readExpiredIchigoZhao3Hurt(a);
  assert.deepEqual([t.phase,t.frame,t.actionState,t.dampingX,t.vecX,t.events.map(e=>e.type),t.events[0].shakeY],
    ["direct-down",805,21,2,-3,["low-floor","death-voice"],2]);
});

test("the same grounded launch reaches the native left platform, but remains airborne in the central gap",async()=>{
  const {createStockJump,stepStockJumpPhysics}=await import("../core/stock-jump.mjs");
  const {XIANSHI_STAGE:stage}=await import("../core/xianshi-stage.mjs");
  for(const [x,phase] of [[320,"direct-down"],[550,"fly"]]){
    let a={...createStockJump("ichigo",{x,y:stage.playerBottom,facing:1}),vecX:-10,vecY:-13,dampingX:.1,dampingY:.5};
    for(let w=0;w<38;w++)a=stepStockJumpPhysics(a);
    assert.equal(readExpiredIchigoZhao3Hurt(a).phase,phase);
    assert.equal(a.platformContact,phase==="direct-down"?stage.floors[0]:null);
  }
});
