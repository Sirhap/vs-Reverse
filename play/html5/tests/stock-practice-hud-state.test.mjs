import assert from "node:assert/strict";
import test from "node:test";
import {createStockPracticeHudState,isStockPracticeHudState,stepStockPracticeHudState} from "../core/stock-practice-hud-state.mjs";

const fresh={hp:1000,qi:0,actionState:0};
const run=(prior,p2,opts={})=>stepStockPracticeHudState(prior,{p1:fresh,p2:{...fresh,...p2}},opts);
const close=(actual,expected)=>assert(Math.abs(actual-expected)<1e-12,`${actual} != ${expected}`);

test("outer HUD samples prior combat values, continues during hitstop and returns identity only for pause",()=>{
  const init=createStockPracticeHudState(),beforeHit=run(init,{});
  assert(isStockPracticeHudState(beforeHit));
  assert.deepEqual([beforeHit.p2.hpLive,beforeHit.p2.qiProcess,beforeHit.tick],[1,0,1]);
  const contact={hp:960,qi:3.2,actionState:21};
  const first=run(beforeHit,contact),second=run(first,contact);
  close(first.p2.hpLive,.984);
  close(second.p2.hpLive,.9744);
  close(first.p2.qiProcess,.0128);
  close(second.p2.qiProcess,.02048);
  assert.equal(second.p2.hpTrailing,1);
  assert.equal(second.p2.hpTrailingDelay,100);
  assert.equal(run(second,{hp:840},{paused:true}),second);
  assert.throws(()=>run({...second},{}),TypeError);
});

test("source red layer state: ordinary hold resets, fly/down countdown, release blend, hit interrupts a moving trail",()=>{
  let s=run(createStockPracticeHudState(),{hp:960,actionState:21});
  s=run(s,{hp:840,actionState:22});
  assert.deepEqual([s.p2.hpTrailing,s.p2.hpTrailingDelay,s.p2.justHurtFly],[1,90,true]);
  for(let i=0;i<89;i++)s=run(s,{hp:840,actionState:23});
  assert.equal(s.p2.hpTrailingDelay,1);assert.equal(s.p2.hpTrailing,1);
  s=run(s,{hp:840,actionState:23});
  close(s.p2.hpTrailing,.984);
  assert.deepEqual([s.p2.hpTrailingDelay,s.p2.hpTrailingMoving],[0,true]);
  s=run(s,{hp:740,actionState:21});
  assert.deepEqual([s.p2.hpTrailing,s.p2.hpTrailingDelay,s.p2.hpTrailingMoving],[.84,100,false]);
  s=run(s,{hp:740,actionState:24});
  close(s.p2.hpTrailing,.83);
  assert.deepEqual([s.p2.hpTrailingDelay,s.p2.justHurtFly],[0,false]);
  const direct=run(createStockPracticeHudState(),{hp:880,actionState:22});
  close(direct.p2.hpTrailing,.988);
  assert.equal(direct.p2.hpTrailingDelay,0,"air-type hurt by itself need not initialize an existing red delay");
});

test("Qi uses strict snap and authored stacked bar thresholds, including 300 saturation",()=>{
  const init=createStockPracticeHudState();
  close(run(init,{qi:1}).p2.qiProcess,.004,"exact .01 does not snap");
  close(run(init,{qi:.9}).p2.qiProcess,.009);
  const low=run(init,{qi:260});
  close(low.p2.qiProcess,1.04);
  assert.deepEqual(low.p2.qiSegments.map(v=>Number(v.toFixed(4))),[1,.04,0]);
  assert.deepEqual([low.p2.qiStack,low.p2.qiCaptionFrame,low.p2.qiFull],[1,2,false]);
  let s=init;
  for(let i=0;i<25;i++)s=run(s,{qi:310});
  assert.deepEqual([s.p2.qiRate,s.p2.qiProcess,s.p2.qiStack,s.p2.qiCaptionFrame,s.p2.qiFull],[3,3,3,4,true]);
  assert.deepEqual(s.p2.qiSegments,[1,1,1]);
  s=run(s,{qi:200});
  assert.equal(s.p2.qiProcess,2.6);assert.equal(s.p2.qiFull,false);
  for(let i=0;i<25;i++)s=run(s,{qi:100});
  assert.deepEqual(s.p2.qiSegments,[1,0,0]);
  assert.equal(s.p2.qiCaptionFrame,2);
});
