import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk,stepStockWalk,advanceStockWalkPosition} from "../core/stock-walk.mjs";
import {createStockJump,stepStockJumpWorld} from "../core/stock-jump.mjs";
test("Inner-hollow #729 pays real 9-speed walk and source F12/F20 feet",()=>{
 for(const dir of [1,-1]){
  let s=createStockWalk("ichigo_neixu",{x:500,y:570,facing:dir}),feet=[],frames=new Set();
  for(let i=0;i<20;i++){s=stepStockWalk(advanceStockWalkPosition(s),{[dir===1?"right":"left"]:true,animate:i%2===1});frames.add(s.frame);if(s.footstepFrame)feet.push(s.footstepFrame);}
  assert.equal(s.x,500+19*4.5*dir);assert.equal(s.vecX,9*dir);assert(frames.has(10)&&frames.has(20)&&!frames.has(26));assert.deepEqual(feet,[12,20]);
 }
});
test("Inner-hollow #729 uses original 15-power launch and F73 land callback",()=>{
 let s=createStockJump("ichigo_neixu",{x:500,y:570,gravity:4}),frames=new Set(),highest=570,launch;
 for(let i=0;i<300;i++){
  s=stepStockJumpWorld(s,{jump:i<5},{animate:i%2===0});frames.add(s.frame);highest=Math.min(highest,s.y);if(s.frame===52&&!launch)launch=[s.vecY,s.jumpTimes];
  if(i>10&&s.phase==="idle")break;
 }
 assert.deepEqual(launch,[-15,1]);assert.equal(highest,453.75);assert.deepEqual([...frames],[48,52,58,69,70,71,72,1]);assert.equal(s.y,570);assert.equal(s.jumpTimes,2);
});

import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
test("Inner-hollow source launch child loops six while midair loops three",()=>{
 let s=createJumpPreviewState(createStockWalk("ichigo_neixu",{x:500,y:570,facing:1})),seen=new Map();
 for(let i=1;i<200;i++){s=stepJumpPreview(s,{jump:i<5},{world:i,animation:i%2===0});if(s.actor.pose==="jump"){
  const f=s.actor.frame;if(!seen.has(f))seen.set(f,new Set());seen.get(f).add(s.evidence.childFrame);
 }}
 assert.equal(Math.max(...seen.get(52)),6);assert.equal(Math.max(...seen.get(58)),3);
});
