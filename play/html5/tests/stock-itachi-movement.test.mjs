import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk} from "../core/stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
test("Itachi F10–22 keeps source #30 across loop, child renders twice on F23",()=>{
 let state=createJumpPreviewState(createStockWalk("itachi",{x:300,y:570,facing:1}));
 const rows=[];
 for(let wall=1;wall<=30;wall++){
  state=stepJumpPreview(state,{right:true},{animation:wall%2===0});
  rows[wall]=[state.actor.frame,state.evidence.childFrame,state.actor.footstepFrame,state.actor.vecX];
 }
 assert.deepEqual(rows[1],[10,2,null,10]);assert.deepEqual(rows[8],[14,6,14,10]);
 assert.deepEqual(rows[20],[20,12,20,10]);assert.deepEqual(rows[24],[22,2,null,10]);
 assert.deepEqual(rows[26],[10,4,null,10]);assert.deepEqual(rows[28],[11,5,null,10]);
 state=stepJumpPreview(state,{},{animation:false});assert.equal(state.actor.frame,1);
 state=stepJumpPreview(state,{left:true},{animation:false});assert.deepEqual([state.actor.frame,state.evidence.childFrame,state.actor.vecX],[10,2,-10]);
});
test("Itachi ordinary jump uses F41/F46, raw power16, direct source shapes and F66 recovery",()=>{
 let s=createJumpPreviewState(createStockWalk("itachi",{x:400,y:570,facing:1}));const actual=[];
 for(let wall=1;wall<145;wall++){
  s=stepJumpPreview(s,{jump:wall===2},{animation:wall%2===0});
  if(s.evidence.animation)actual.push([s.actor.frame,s.actor.vecY,s.evidence.childFrame]);
 }
 assert(actual.some(([f,v,c])=>f===41&&v===0&&c===0));assert(actual.some(([f,v,c])=>f===46&&v===-16&&c===0));
 assert(actual.some(([f,,c])=>f===51&&c===0));assert(actual.some(([f,,c])=>f>=61&&f<=65&&c===0));
 assert.equal(s.actor.frame,1);assert.equal(s.actor.y,570);
});
