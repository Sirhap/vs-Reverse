import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {createStockRukiaJump,stepStockRukiaJump} from "../core/stock-rukia-jump.mjs";
import {enterStockRukiaUpJ,stepStockRukiaUpJ} from "../core/stock-rukia-up-j.mjs";
import {enterStockRukiaAirBisha as enter,stepStockRukiaAirBisha as step,readStockRukiaAirBishaMarker as marker} from "../core/stock-rukia-air-bisha.mjs";
const I={super:true},opts={animation:true,qi:100},jump=(dir=1)=>{let s=createStockRukiaJump({facing:dir});while(s.frame!==53)s=stepStockRukiaJump(s,{jump:true},{animation:true}).state;return s;};
test("real K launch, independent once-per-air action and priority, both directions; no copy or windup",()=>{
 for(const facing of [1,-1]){
  const k=jump(facing);assert(!k.inAir&&k.vecY===-15);
  assert.equal(enter({...k},I,opts),null);assert.equal(enter(createStockRukiaJump(),I,opts),null);
  for(const q of [0,99.999,301,Infinity])assert.equal(enter(k,I,{qi:q}),null);
  for(const key of ["skill","attack","assist"])assert.equal(enter(k,{...I,[key]:true},opts),null);
  const s=enter(k,{...I,down:true},{qi:100}).state;assert.deepEqual([s.from,s.frame,s.y,s.vecY,s.airHitTimes,s.jumpTimes,s.qi],["jump",635,562.5,0,0,0,0]);
  assert.equal(enter(s,I,opts),null);
 }});
test("W+J only exact F317–323; attack held is not an air-J grant, held U preempts this cancel",()=>{
 let s=enterStockRukiaUpJ(createStockRukiaWalk({x:479,y:570,facing:1}),{up:true,attack:true}).state;
 for(let f=302;f<=328;f++){
  assert.equal(!!enter(s,{...I,up:true,attack:true},opts),f>=317&&f<=323,"F"+f);
  if(f===317){assert.equal(enter({...s},I,opts),null);assert.equal(enter(s,{...I,skill:true},opts),null);}
  s=stepStockRukiaUpJ(s,{animation:true}).state;
 }});
test("source 41 held actor pulses, F678 (-12,-14), affine hit markers F680–683 only, callback 700 and native landing",()=>{
 for(const f of [-1,1]){
  let s=enter(jump(f),I,{qi:300}).state;const log=[],markers=[];let anchor;
  for(let i=635;i<=699;i++){
   assert.equal(s.frame,i);if(s.casterOnly){anchor??=[s.x,s.y];assert.deepEqual([s.x,s.y],anchor);}
   assert.equal(s.casterOnly,i>=637&&i<=677);assert.equal(step(s,{paused:true,animation:true}).state,s);
   if(!s.casterOnly)assert.equal(step(s,{worldRan:false,animation:true}).state,s);
   if(marker(s))markers.push([i,marker(s)]);assert.equal(marker({...s}),null);
   if(i===678)assert.deepEqual([s.vecX,s.vecY,s.dampingX,s.dampingY],[-12*f,-14,.5,.5]);
   const n=step(s,{worldRan:!s.casterOnly,animation:true});s=n.state;log.push(...n.receipt.events);
  }
  assert.deepEqual(markers.map(e=>e[0]),[680,681,682,683]);assert(markers[0][1].x<11.85&&markers[0][1].x>11.849);
  assert.deepEqual(log.filter(e=>e.sound).map(e=>[e.frame,e.sound]),[[637,284],[637,8],[675,285],[680,82]]);
  assert.deepEqual([s.frame,s.phase,s.vecX],[63,"fall",0]);for(let i=0;i<250&&s.phase!=="idle";i++)s=step(s,{animation:i%2===1}).state;
  assert.deepEqual([s.frame,s.phase],[1,"idle"]);
 }});
