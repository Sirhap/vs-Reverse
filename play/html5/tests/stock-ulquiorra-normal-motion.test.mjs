import test from "node:test";import assert from "node:assert/strict";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
import {createStockWalk,stepStockWalk,advanceStockWalkPosition} from "../core/stock-walk.mjs";
import {enterUlquiorraFirstJ as enter,stepUlquiorraFirstJ as step} from "../core/stock-ulquiorra-first-j.mjs";
test("source stop F16 holds while signed world keeps raw12, reverse does not replay F10",()=>{
 let a=createStockWalk("ulquiorra",{x:200,y:570,facing:1}),frames=[];
 for(let i=0;i<18;i++){
  a=stepStockWalk(advanceStockWalkPosition(a),{right:true,animate:i%2===1});frames.push(a.frame);
  assert.equal(a.vecX,12);assert.equal(a.footstepFrame,null);
 }
 assert.deepEqual(frames,[10,11,11,12,12,13,13,14,14,15,15,16,16,16,16,16,16,16]);assert.equal(a.x,302);
 a=stepStockWalk(advanceStockWalkPosition(a),{left:true,animate:true});assert.deepEqual([a.frame,a.x,a.vecX],[16,308,-12]);
 a=stepStockWalk(advanceStockWalkPosition(a),{animate:true});assert.deepEqual([a.frame,a.x,a.vecX],[1,302,0]);
 a=stepStockWalk(a,{right:true});assert.equal(a.frame,10);
 // Ordinary Mayuri remains a looping walker, not a stopped one.
 a=createStockWalk("mayuri",{x:200,y:570,facing:1});a={...a,pose:"walk",frame:26,vecX:6};
 assert.equal(stepStockWalk(a,{right:true,animate:true}).frame,10);
});
test("source jump keeps #29 across F40/45 and direct F50 then F60 hold",()=>{
 let s=createJumpPreviewState(createStockWalk("ulquiorra",{x:400,y:570,facing:1}));const trace=[];
 for(let t=1;t<=74;t++){s=stepJumpPreview(s,{jump:t===2},{world:t,animation:t%2===0});trace[t]=[s.actor.frame,s.evidence.childFrame,s.actor.vecY];}
 assert.deepEqual([2,4,6,8,22,24,62,64,66,68,70].map(t=>trace[t]),[[40,3,0],[45,1,-15],[45,2,-14],[45,3,-13],[45,2,-6],[50,0,-5],[61,0,0],[62,0,0],[63,0,0],[64,0,0],[1,0,0]]);
});
test("source F119 moves12 damp1.2, F120 PCM marker, F122 grant, F127 endAct, F132 idle",()=>{
 const a={id:"ulquiorra",actorSymbol:373,pose:"idle",frame:1,x:200,y:570,vecX:0,vecY:0,facing:1},opts={alive:true,grounded:true};
 assert.equal(enter({...a,actorSymbol:373+1},{attack:true},opts),null);
 let s=enter(a,{attack:true},opts),sounds=[];
 while(s.frame!==1){if(s.frame===119)assert.deepEqual([s.x,s.vecX,s.dampingX],[200,12,1.2]);if(s.frame===120)assert.equal(s.x,206);
  if(s.frame===122)assert.equal(step(s,{input:{attack:true}}).frame,133);
  if(s.frame===127)assert.equal(s.actionState,40);
  if(s.soundFrame)sounds.push(s.soundFrame);assert.equal(step(s,{worldRan:false,animation:true}),s);s=step(s,{animation:true});
 }
 assert.deepEqual(sounds,[120]);assert.equal(s.pose,"idle");
});
