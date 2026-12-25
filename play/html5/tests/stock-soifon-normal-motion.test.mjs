import test from "node:test";import assert from "node:assert/strict";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
import {createStockWalk,stepStockWalk,advanceStockWalkPosition} from "../core/stock-walk.mjs";
import {enterSoifonFirstJ as enter,stepSoifonFirstJ as step} from "../core/stock-soifon-first-j.mjs";
test("source walk raw12 and exact four footstep frame calls per loop",()=>{
 let a=createStockWalk("soifon",{x:200,y:570,facing:1}),feet=[],roots=[];
 for(let i=0;i<34;i++){
  a=stepStockWalk(advanceStockWalkPosition(a),{right:true,animate:i%2===1});
  roots.push(a.frame);if(a.footstepFrame!==null)feet.push(a.footstepFrame);assert.equal(a.vecX,12);
 }
 assert.deepEqual(feet,[13,16,20,24]);assert.equal(roots[31],10);assert.equal(roots[33],11);assert.equal(a.x,398);
});
test("source jump direct cels, F59 power16 and F82 idle",()=>{
 let s=createJumpPreviewState(createStockWalk("soifon",{x:400,y:570,facing:1}));const rows=[];
 for(let t=1;t<=84;t++){s=stepJumpPreview(s,{jump:t===2},{world:t,animation:t%2===0});rows[t]=[s.actor.frame,s.evidence.childFrame,s.actor.vecY];}
 assert.deepEqual([2,4,6,24,26,68,80,82].map(i=>rows[i]),[[54,0,0],[59,0,-16],[59,0,-15],[59,0,-6],[64,0,-5],[75,0,0],[81,0,0],[1,0,0]]);
});
test("F376 simultaneously launches raw6/damp .6 and #94, F379 grant, end/return original",()=>{
 const a={id:"soifon",actorSymbol:492,pose:"idle",frame:1,x:200,y:570,vecX:0,vecY:0,facing:-1},opts={alive:true,grounded:true};let s=enter(a,{attack:true},opts),cues=[];
 assert.equal(enter({...a,actorSymbol:492+1},{attack:true},opts),null);
 while(s.frame!==1){if(s.frame===376)assert.deepEqual([s.x,s.vecX,s.dampingX],[200,-6,.6]);if(s.frame===377)assert.equal(s.x,197);
  if(s.frame===379)assert.equal(step(s,{input:{attack:true}}).frame,399);if(s.frame===383)assert.equal(s.actionState,40);
  if(s.soundFrame)cues.push(s.soundFrame);assert.equal(step(s,{worldRan:false,animation:true}),s);s=step(s,{animation:true});
 }
 assert.deepEqual(cues,[376]);assert.equal(s.pose,"idle");
});
