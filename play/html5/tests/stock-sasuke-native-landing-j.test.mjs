import test from "node:test";
import assert from "node:assert/strict";
import {createJumpPreviewState,stepJumpPreview,hasJumpLandingAttack} from "../core/jump-preview-state.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
import {enterSasukeFirstJ} from "../core/stock-sasuke-first-j.mjs";

test("ordinary jump: floor-J uses the delayed source grant, not just a matching pose",()=>{
 let m=createJumpPreviewState(createStockWalk("sasuke",{x:600,y:570,facing:-1}));const early=[],granted=[];
 for(let world=1;world<150;world++){
  m=stepJumpPreview(m,{jump:world<5},{world,animation:world%2===0,targetX:380});
  if(!m.jumpState)continue;
  const pose={...m.actor,move:m};
  const tryJ=(move=m,walk=pose,keys={attack:true})=>enterSasukeFirstJ(walk,keys,{grounded:!walk.inAir,alive:true,jumpMove:move});
  if(!hasJumpLandingAttack(m)){
   assert.equal(tryJ(),null);if(m.jumpState.phase==="landing")early.push(pose.frame);
  }else{
   assert.equal(m.jumpState.phase,"landing");assert(m.actor.frame>=74&&m.actor.frame<78);
   assert.equal(tryJ()?.frame,161);granted.push(pose.frame);
   const copied={...m};
   assert.equal(tryJ(copied,{...pose,move:copied}),null);
   assert.equal(tryJ(m,{...pose,frame:67}),null);
   assert.equal(tryJ(m,pose,{attack:true,down:true}),null);
  }
 }
 assert(early.length&&granted.includes(75));assert.equal(m.actor.frame,1);
});
