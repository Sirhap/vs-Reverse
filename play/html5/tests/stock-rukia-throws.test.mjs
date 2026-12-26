import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaWalk,stepStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaThrow as enter,stepStockRukiaThrow as step,readStockRukiaThrowMarker as marker,sampleStockThrowButton as button} from "../core/stock-rukia-throws.mjs";
const floor=570,a=(f=1)=>createStockRukiaWalk({x:410,y:floor,facing:f});
const target=(x=429,f=-1)=>({id:"naruto",pose:"idle",frame:1,alive:true,x,y:floor,facing:f,actionState:0});
const keys={right:true},opts={ownerWarm:true,targetWarm:true,attackBuffer:{left:6},skillBuffer:{left:6},qi:80};
test("mode2 buffer lasts six walls including edge, not held repeats; classic unpolled key does not latch",()=>{
 let s;const left=[];for(let i=0;i<9;i++){s=button(s,true);left.push(s.left);}assert.deepEqual(left,[6,5,4,3,2,1,0,0,0]);s=button(s,false,{poll:false});assert(s.held);s=button(s,false);assert.equal(button(s,true).left,6);
 assert.equal(button(null,true,{poll:false}).left,0);
});
test("source throw grants from walk/idle: strict facing, distance, altitude, actual target state, J wins over U",()=>{
 const x=a(),b=target();assert.equal(enter(x,b,{left:true},opts).state.frame,480);assert.equal(enter(x,b,keys,{...opts,attackBuffer:null}).state.frame,510);
 assert(enter(a(-1),target(391,1),keys,opts));assert(!enter(a(-1),b,keys,opts));
 for(const [v,k,o] of [[target(450),keys,opts],[{...b,y:floor-1},keys,opts],[{...b,actionState:21},keys,opts],[b,{},opts],[b,keys,{...opts,ownerWarm:false}],[b,keys,{...opts,targetWarm:false}]])assert(!enter(x,v,k,o));
 assert(!enter({...x},b,keys,opts));const w=stepStockRukiaWalk(x,{right:true}).state;assert.equal(enter(w,b,keys,opts).state.x,413);
});
test("source timelines add qi with no spend, show only original hit zones, signed both direction motion, #142/#143 at F522",()=>{
 for(const f of [1,-1])for(const first of [true,false]){
  const b=target(f===1?429:391,-f);let s=enter(a(f),b,{left:true},{...opts,attackBuffer:first?{left:6}:null}).state;
  const zones=[],log=[];let F515,F522;
  for(let i=1;s.phase==="throw";i++){if(marker(s)&&i%2===1)zones.push(s.frame);assert(!marker({...s}));let n=step(s,{animation:i%2===0});s=n.state;log.push(...n.receipt.events);
    if(s.frame===515&&!F515)F515=s;if(s.frame===522&&!F522)F522=s;
  }
  assert.equal(s.qi,first?90:100);assert.deepEqual(zones,first?[481,482,487,488]:[511,512,522,523,524,525]);
  assert.equal(log.at(-1).callbackFrame,first?495:535);if(!first){assert.equal(F515.vecX,-12*f);assert.equal(F522.vecX,12*f);assert(Math.abs(F522.x-F515.x+33*f)<1e-8);assert.deepEqual(log.filter(e=>e.type==="swing").map(e=>[e.frame,e.soundId]),[[522,142],[522,143]]);}
 }
});

test("a 24-wall hitstop cannot preserve a previous catch edge; an unpolled release is not a new edge",()=>{
 const start=button(null,true,{wall:100});
 assert.equal(button(start,true,{wall:105}).left,1);
 let s=button(start,false,{poll:false,wall:124});assert.equal(s.left,0);assert(s.held);
 assert.equal(button(s,true,{wall:125}).left,0);
 s=button(s,false,{wall:125});assert.equal(button(s,true,{wall:126}).left,6);
});
