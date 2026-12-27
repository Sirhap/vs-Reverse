import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {pollStockRukiaWanKai,stepStockRukiaWanKai} from "../core/stock-rukia-wankai.mjs";
import {acceptStockRukiaShikaiHandoff,stepStockRukiaShikaiHost,acceptStockRukiaShikaiDashReturn} from "../core/stock-rukia-shikai-host.mjs";
import {enterStockRukiaShikaiJump,stepStockRukiaShikaiJump,acceptStockRukiaShikaiAirDashFall} from "../core/stock-rukia-shikai-jump.mjs";
import {enterStockRukiaShikaiAirDash,stepStockRukiaShikaiAirDash,enterStockRukiaShikaiDash,stepStockRukiaDash,isStockRukiaShikaiDash,ownsStockRukiaShikaiDashBisha,readStockRukiaShikaiDashBody} from "../core/stock-rukia-dash.mjs";
import {pollStockRukiaShikaiGroundBisha} from "../core/stock-rukia-shikai-ground-bisha.mjs";
import {pollStockRukiaShikaiUpperBisha} from "../core/stock-rukia-shikai-upper-bisha.mjs";
import {pollStockRukiaShikaiSuperBisha} from "../core/stock-rukia-shikai-super-bisha.mjs";
function host(facing){const old=createStockRukiaWalk({x:400,y:570,facing});let w=pollStockRukiaWanKai(old,{attack:true,jump:true},{qi:300}).motion.state;
 while(w.frame!==1097)w=stepStockRukiaWanKai(w,{animation:true}).state;
 let s=acceptStockRukiaShikaiHandoff(w).state;while(s.phase==="opening")s=stepStockRukiaShikaiHost(s,{animation:true}).state;return s;}
test("transformed F33–48 dash original low energy, dual directions, all three bisha grants revoked by F45",()=>{
 for(const dir of [-1,1]){
  const h=host(-dir),held={dash:true,[dir===1?"right":"left"]:true};
  assert(!enterStockRukiaShikaiDash({...h},held,{energy:100}));assert(!enterStockRukiaShikaiDash(h,held,{energy:19,energyOverLoad:true}));
  let q=enterStockRukiaShikaiDash(h,held,{energy:19});assert.equal(q.events[0].energyAfter,0);assert(q.events[0].energyOverLoad);
  let a=q.state;assert(isStockRukiaShikaiDash(a)&&!ownsStockRukiaShikaiDashBisha(a)&&!a.allowBeHit);
  const opts={qi:300};assert(!pollStockRukiaShikaiGroundBisha(a,{super:true},opts));
  function at(f){while(a.frame<f)a=stepStockRukiaDash(a,{animation:true}).state;return a;}
  at(34);assert.equal(a.vecX,22.5*dir);assert(a.cross&&ownsStockRukiaShikaiDashBisha(a)&&readStockRukiaShikaiDashBody(a)&&!a.allowBeHit);
  for(const [poll,input,cost] of [[pollStockRukiaShikaiGroundBisha,{super:true},100],[pollStockRukiaShikaiUpperBisha,{up:true,super:true},100],[pollStockRukiaShikaiSuperBisha,{down:true,super:true},300]]){
   const r=poll(a,input,opts);assert(r&&r.state.qi===300-cost&&r.state.cross===false&&r.state.allowBeHit&&r.receipt.events[0].grantFrame===34);
  }
  assert.equal(at(43).childFrame,2);assert(ownsStockRukiaShikaiDashBisha(at(44)));
  at(45);assert(!a.cross&&a.allowBeHit&&a.dampingX===11.25&&!ownsStockRukiaShikaiDashBisha(a));
  assert(!pollStockRukiaShikaiGroundBisha(a,{super:true},opts));assert(!pollStockRukiaShikaiUpperBisha(a,{up:true,super:true},opts));assert(!pollStockRukiaShikaiSuperBisha(a,{down:true,super:true},opts));
  at(48);const back=acceptStockRukiaShikaiDashReturn(a).state;assert.equal(back.actorSymbol,952);assert.equal(back.actionLabel,"站立");assert.equal(back.frame,1);assert.equal(back.childFrame,null);
 }
});

test("transformed airborne dash uses source facing, one remaining jump, air-specific cost, gravity hold and true #952 fall handoff",()=>{
 for(const dir of [-1,1]){
  let j=enterStockRukiaShikaiJump(host(dir),{jump:true},{animation:true}).state;
  while(j.y>=525)j=stepStockRukiaShikaiJump(j,{},{animation:true}).state;
  const held={dash:true,[dir===1?"left":"right"]:true};
  assert(!enterStockRukiaShikaiAirDash({...j},held,{energy:100}));assert(!enterStockRukiaShikaiAirDash(j,held,{energy:29,energyOverLoad:true}));
  let d=enterStockRukiaShikaiAirDash(j,held,{energy:29,animation:true}),a=d.state;
  assert.equal(d.events[0].energyAfter,0);assert(d.events[0].energyOverLoad);assert.equal(a.facing,dir);assert.equal(a.jumpTimes,0);assert(!a.isApplyG);
  assert.equal(d.events[1].effect,365);assert.equal(d.events[1].sound,18);
  const y=a.y;assert(!ownsStockRukiaShikaiDashBisha(a));
  assert(!pollStockRukiaShikaiGroundBisha(a,{super:true},{qi:300}));assert(!pollStockRukiaShikaiSuperBisha(a,{down:true,super:true},{qi:300}));
  while(a.frame<45){a=stepStockRukiaShikaiAirDash(a,{animation:true}).state;assert.equal(a.y,y);}
  assert(!a.cross&&a.allowBeHit&&a.dampingX===11.25);
  while(a.phase==="air-dash")a=stepStockRukiaShikaiAirDash(a,{animation:true}).state;
  assert.equal(a.frame,68);assert(a.isApplyG&&a.jumpTimes===0);assert(!acceptStockRukiaShikaiAirDashFall({...a}));
  j=acceptStockRukiaShikaiAirDashFall(a).state;assert(!enterStockRukiaShikaiAirDash(j,held,{energy:100}));assert.equal(j.airHitTimes,1);
  const slash=stepStockRukiaShikaiJump(j,{attack:true},{animation:true}).state;assert.deepEqual([slash.phase,slash.airHitTimes,slash.jumpTimes,slash.childFrame],["air-j",0,0,0]);
  assert.equal(stepStockRukiaShikaiJump(j,{skill:true},{animation:true}).state.phase,"air-u");
  let n;for(let i=0;i<400&&j.phase!=="idle";i++){n=stepStockRukiaShikaiJump(j,{},{animation:i%2===0});j=n.state;}
  assert.equal(j.actorSymbol,952);assert.equal(j.frame,1);assert(j.y>=0);
 }
});
