import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk,stepStockWalk,advanceStockWalkPosition} from "../core/stock-walk.mjs";
import {createStockJump,stepStockJumpWorld} from "../core/stock-jump.mjs";
test("Full-hollow #2310 pays real 14-speed walk and source F11/F15 feet",()=>{
 for(const dir of [1,-1]){
  let s=createStockWalk("ichigo_xuhua",{x:500,y:570,facing:dir}),feet=[],frames=new Set();
  for(let i=0;i<20;i++){s=stepStockWalk(advanceStockWalkPosition(s),{[dir===1?"right":"left"]:true,animate:i%2===1});frames.add(s.frame);if(s.footstepFrame)feet.push(s.footstepFrame);}
  assert.equal(s.x,500+19*7*dir);assert.equal(s.vecX,14*dir);assert(frames.has(10)&&frames.has(17)&&!frames.has(18));assert.deepEqual(feet,[11,15,11]);
 }
});
test("Full-hollow #2310 uses original 19-power launch and F70 land callback",()=>{
 let s=createStockJump("ichigo_xuhua",{x:500,y:570,gravity:4}),frames=new Set(),highest=570,launch;
 for(let i=0;i<300;i++){
  s=stepStockJumpWorld(s,{jump:i<5},{animate:i%2===0});frames.add(s.frame);highest=Math.min(highest,s.y);if(s.frame===49&&!launch)launch=[s.vecY,s.jumpTimes];
  if(i>10&&s.phase==="idle")break;
 }
 assert.deepEqual(launch,[-19,1]);assert.equal(highest,384.75);assert.deepEqual([...frames],[44,49,54,67,68,69,1]);assert.equal(s.y,570);assert.equal(s.jumpTimes,2);
});
