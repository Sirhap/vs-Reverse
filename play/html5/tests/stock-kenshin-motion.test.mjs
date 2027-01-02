import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk,stepStockWalk,advanceStockWalkPosition} from "../core/stock-walk.mjs";
import {createStockJump,stepStockJumpWorld} from "../core/stock-jump.mjs";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
test("Kenshin #618 holds root F20, no footsteps, but four-child walking clock continues",()=>{
 for(const dir of [1,-1]){
  let s=createStockWalk("kenshin",{x:500,y:570,facing:dir});
  for(let i=0;i<40;i++){s=stepStockWalk(advanceStockWalkPosition(s),{[dir===1?"right":"left"]:true,animate:i%2===1});assert.equal(s.footstepFrame,null);}
  assert.equal(s.x,500+39*6*dir);assert.equal(s.vecX,12*dir);assert.equal(s.frame,20);
 }
 let s=createJumpPreviewState(createStockWalk("kenshin",{x:375,y:570,facing:1})),held=new Set();
 for(let i=1;i<42;i++){s=stepJumpPreview(s,{right:true},{world:i,animation:i%2===0});if(s.actor.frame===20)held.add(s.evidence.childFrame);}
 assert.deepEqual([...held].sort(),[1,2,3,4]);
 s=stepJumpPreview(s,{},{world:42,animation:true});assert.equal(s.actor.frame,1);
});
test("Kenshin #618 launches with source power17 and lands from F63 through F68",()=>{
 let s=createStockJump("kenshin",{x:500,y:570,gravity:4}),frames=new Set(),highest=570,launch;
 for(let i=0;i<300;i++){s=stepStockJumpWorld(s,{jump:i<5},{animate:i%2===0});frames.add(s.frame);highest=Math.min(highest,s.y);if(s.frame===48&&!launch)launch=[s.vecY,s.jumpTimes];if(i>10&&s.phase==="idle")break;}
 assert.deepEqual(launch,[-17,1]);assert.equal(highest,421.25);assert.deepEqual([...frames],[43,48,53,64,65,66,67,1]);assert.equal(s.y,570);assert.equal(s.jumpTimes,2);
});

import {enterKenshinFirstJ} from "../core/stock-kenshin-first-j.mjs";
test("Kenshin touchFloor grants only J after two animation callbacks, bound to the live move",()=>{
 let move=createJumpPreviewState(createStockWalk("kenshin",{x:500,y:570,facing:-1}));
 const accepted=new Set();
 for(let world=1;world<110;world++){
  move=stepJumpPreview(move,{jump:world===1},{world,animation:world%2===0,airJumpEnabled:true});
  if(move.jumpState?.phase!=="landing")continue;
  const a=move.actor;
  const press=(keys={},source=move)=>enterKenshinFirstJ(a,{attack:true,...keys},{alive:true,grounded:true,fromLanding:true,actorSnapshot:{move:source}});
  if(press())accepted.add(a.frame);
  assert.equal(press({down:true}),null);assert.equal(press({jump:true}),null);
  assert.equal(press({},{...move}),null);
  if(a.frame>=65)assert.equal(press({left:true})?.frame,156);
 }
 assert.deepEqual([...accepted],[65,66,67]);
});
