import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk,stepStockWalk,advanceStockWalkPosition} from "../core/stock-walk.mjs";
import {createStockJump,stepStockJumpWorld} from "../core/stock-jump.mjs";
test("Half-hollow #1855 pays real 12-speed walk and source F11/F15 feet",()=>{
 for(const dir of [1,-1]){
  let s=createStockWalk("ichigo_xuhua_half",{x:500,y:570,facing:dir}),feet=[],frames=new Set();
  for(let i=0;i<20;i++){s=stepStockWalk(advanceStockWalkPosition(s),{[dir===1?"right":"left"]:true,animate:i%2===1});frames.add(s.frame);if(s.footstepFrame)feet.push(s.footstepFrame);}
  assert.equal(s.x,500+19*6*dir);assert.equal(s.vecX,12*dir);assert(frames.has(10)&&frames.has(17)&&!frames.has(18));assert.deepEqual(feet,[11,15,11]);
 }
});
test("Half-hollow #1855 uses original 16-power launch and F67 land callback",()=>{
 let s=createStockJump("ichigo_xuhua_half",{x:500,y:570,gravity:4}),frames=new Set(),highest=570,launch;
 for(let i=0;i<300;i++){
  s=stepStockJumpWorld(s,{jump:i<5},{animate:i%2===0});frames.add(s.frame);highest=Math.min(highest,s.y);if(s.frame===47&&!launch)launch=[s.vecY,s.jumpTimes];
  if(i>10&&s.phase==="idle")break;
 }
 assert.deepEqual(launch,[-16,1]);assert.equal(highest,438);assert.deepEqual([...frames],[42,47,52,62,63,64,65,66,1]);assert.equal(s.y,570);assert.equal(s.jumpTimes,2);
});
