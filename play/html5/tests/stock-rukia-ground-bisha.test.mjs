import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaJ1,stepStockRukiaJ1} from "../core/stock-rukia-j1.mjs";
import {enterStockRukiaJ2,stepStockRukiaJ2} from "../core/stock-rukia-j2.mjs";
import {enterStockRukiaJ3,stepStockRukiaJ3} from "../core/stock-rukia-j3.mjs";
import {enterStockRukiaDownJ,stepStockRukiaDownJ} from "../core/stock-rukia-down-j.mjs";
import {enterStockRukiaGroundBisha as enter,stepStockRukiaGroundBisha as step,readStockRukiaBishaMarker as marker} from "../core/stock-rukia-ground-bisha.mjs";
const I={super:true},J={attack:true},anim={animation:true},walk=facing=>createStockRukiaWalk({x:374.1,y:570,facing});
const next=(s,f,n)=>{for(let i=0;i<n;i++)s=f(s,anim);return s;};
const go=(s,qi=100)=>enter(s,I,{qi});
test("neutral super costs exactly one bar, never mode spoof, air/up/down or an unauthenticated actor",()=>{
  const s=walk(1);for(const qi of [0,99.999,301,NaN])assert.equal(go(s,qi),null);
  for(const q of [100,100.5,300])assert.equal(go(s,q).state.qi,q-100);
  for(const k of ["up","down","assist","attack","skill","jump","dash"])assert.equal(enter(s,{...I,[k]:true},{qi:100}),null);
  assert.equal(go({...s}),null);assert.equal(go(createStockRukiaWalk({x:374.1,y:390,facing:1})),null);
  assert.equal(enter(s,I,{preempted:true,qi:100}),null);
});
test("only authentic J3 F220–235 and down J F270–275, one tick past grant rejected",()=>{
  let s=enterStockRukiaJ1(walk(1),J,{grounded:true,alive:true});s=enterStockRukiaJ2(next(s,stepStockRukiaJ1,8),J);s=enterStockRukiaJ3(next(s,stepStockRukiaJ2,6),J);
  for(let f=204;f<=236;f++){assert.equal(!!go(s),f>=220&&f<=235);s=stepStockRukiaJ3(s,anim);}
  s=enterStockRukiaDownJ(walk(1),{down:true,attack:true}).state;
  for(let f=251;f<=276;f++){assert.equal(!!go(s),f>=270&&f<=275);s=stepStockRukiaDownJ(s,anim).state;}
});
test("original freeze independent of victim/world, exact release, apparent miss and recoil both facings",()=>{
  for(const facing of [-1,1]){
    let {state:s}=go(walk(facing));const events=[],hits=[];
    for(let f=543;f<=625;f++){
      assert.equal(s.frame,f);assert.equal(s.casterOnly,f>=547&&f<=591);
      assert.equal(s.actionState,f>=599?40:12);
      const m=marker(s);if(m)hits.push([f,m]);assert.equal(marker({...s}),null);
      assert.equal(step(s,{paused:true,animation:true}).state,s);
      if(!s.casterOnly)assert.equal(step(s,{worldRan:false,animation:true}).state,s);
      const n=step(s,{worldRan:!s.casterOnly,animation:true});events.push(...n.receipt.events);s=n.state;
    }
    assert.deepEqual(hits.map(([f])=>f),[593,594,595,596]);assert.equal(hits[0][1],hits[1][1]);assert.equal(hits[2][1],hits[3][1]);
    assert.equal(hits[0][1].x,7.6);assert.equal(hits[0][1].y,-58.7);assert.equal(hits[2][1].y,-76.65);assert(hits[2][1].width>hits[0][1].width);
    assert.deepEqual(events.filter(e=>e.sound).map(e=>[e.frame,e.sound]),[[547,8],[554,284],[592,285],[593,82]]);
    assert.equal(s.frame,1);assert.equal(s.phase,"idle");assert.equal(s.x,374.1-15*facing);assert.equal(s.qi,0);assert.equal(marker(s),null);
  }
});
