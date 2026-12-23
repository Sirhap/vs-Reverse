import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaWalk,stepStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaDash as enter,stepStockRukiaDash as step,ownsStockRukiaDashBisha as grant,dashCanReceiveAttack} from "../core/stock-rukia-dash.mjs";
import {enterStockRukiaGroundBisha as ground} from "../core/stock-rukia-ground-bisha.mjs";
import {enterStockRukiaSuperBisha as superCast} from "../core/stock-rukia-super-bisha.mjs";
const start=(x=500)=>createStockRukiaWalk({x,y:570,facing:1}),L={dash:true},I={super:true},SI={super:true,down:true},full={qi:300};
test("original first-form main-floor L pays 20, admits one overdraft, rejects a copy/air/down and no cue on freeze",()=>{
 const p=start();assert.equal(enter({...p},L,{energy:100}),null);assert.equal(enter(start(500),{...L,down:true},{energy:100}),null);
 assert.equal(enter(createStockRukiaWalk({x:500,y:492.2,facing:1}),L,{energy:100}),null);
 assert.deepEqual(enter(p,L,{energy:0}).events[0],{type:"dash-enter",frame:28,energyBefore:0,energyAfter:0,energyOverLoad:true});
 assert.equal(enter(p,L,{energy:19,energyOverLoad:true}),null);assert(enter(p,L,{energy:20,energyOverLoad:true}));
 const walk=stepStockRukiaWalk(p,{left:true}).state;
 const q=enter(walk,{...L,left:true,right:true},{energy:20});assert.equal(q.state.x,497);assert.equal(q.state.facing,-1);assert.equal(q.events[0].energyOverLoad,false);
 assert.equal(step(q.state,{animation:true,worldRan:false}).state,q.state);
});
test("F29 through 37 grants I/S+I only; physical movement is spent before the 38 stop and cancel; only brake is hittable",()=>{
 for(const facing of [-1,1]){
   const p=start();let a=enter(p,{...L,left:facing<0},{energy:100}).state;
   assert(!grant(a));assert(!ground(a,I,full));assert(!superCast(a,SI,full));
   let x=500;
   for(let f=29;f<=42;f++){
     x+=a.vecX*.5;const n=step(a,{animation:true});a=n.state;assert.equal(a.frame,f);assert.equal(a.x,x);
     assert.equal(grant(a),f<38);assert.equal(dashCanReceiveAttack(a),f>=38);
     assert(!grant({...a}));assert(!ground(a,{super:true,up:true},full));
     for(const [fn,key,cost] of [[ground,I,100],[superCast,SI,300]]){
       const c=fn(a,key,full);
       if(f>=38){assert.equal(c,null);continue;}
       assert.equal(c.state.x,x+9*facing);assert.equal(c.state.facing,facing);assert.equal(c.state.qi,300-cost);
       assert.deepEqual([c.events?.[0]?.from??c.receipt.events[0].from,c.receipt.events[0].grantFrame],["dash",f]);
     }
     if(f===29)assert.deepEqual(n.events.map(e=>[e.type,e.effect,e.sound]),[["dash-launch",386,18]]);
     if(f===38)assert.equal(a.dampingX,9);
   }
   const rest=step(a,{animation:true});assert.equal(rest.state.frame,1);assert.equal(rest.events[0].frame,43);
 }
});
