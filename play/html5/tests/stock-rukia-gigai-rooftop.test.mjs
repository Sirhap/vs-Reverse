import assert from "node:assert/strict";
import test from "node:test";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
import {admitsStockRukiaJumpFloor} from "../core/stock-rukia-jump.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";
test("Gigai steers after launch, lands on a real roof, then jumps back to the main floor",()=>{
 let s=create({training:true,allowAirJump:true,allowUpJ:true});const events=[];
 const go=(p1={})=>{const n=step(s,{p1},{animation:s.tick%2===1});s=n.state;events.push(...n.receipt.events);};
 const until=(cond,k)=>{for(let i=0;i<200&&!cond();i++)go(k);assert(cond(),"expected reachable authenticated motion");};
 go({jump:true});until(()=>s.p1.y<560);
 const x=s.p1.x;go({left:true,right:true});assert.equal(s.p1.x,x);go({left:true});assert.equal(s.p1.x,x-3);
 until(()=>s.p1.x<285,{left:true});until(()=>s.p1Mode==="walk");assert.equal(s.p1.y,stage.floors[0].y);
 const top=s.p1.y;go({jump:true});until(()=>s.p1.y<top-10);until(()=>s.p1.x>315,{right:true});until(()=>s.p1Mode==="walk");
 assert.equal(s.p1.y,stage.playerBottom);assert.deepEqual(events.filter(e=>e.effectId).map(e=>e.effectId),[181,196,181,196]);
 assert.equal(s.p1Hp,1000);assert.equal(s.p1Energy,100);
});

test("signed elevated jump rejects outside floor, an almost-matching Y, stale coordinates and unsigned entry",()=>{
 const {xFrom,xTo,y}=stage.floors[0];assert(admitsStockRukiaJumpFloor(xTo-.001,y,true));
 for(const [x,py,signed] of [[xFrom,y,true],[xTo,y,true],[xTo-1,y+.001,true],[xTo-1,undefined,true],[xTo-1,y,false]])
  assert.equal(admitsStockRukiaJumpFloor(x,py,signed),false);
});
