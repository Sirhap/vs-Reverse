import test from "node:test";import assert from "node:assert/strict";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
import {createStockWalk,stepStockWalk,advanceStockWalkPosition} from "../core/stock-walk.mjs";
import {enterKakashiSwFirstJ as enter,stepKakashiSwFirstJ as step} from "../core/stock-kakashi-sw-first-j.mjs";
test("Kamui #551 source walk raw12 and two footstep callbacks",()=>{
 let a=createStockWalk("kakashi_sw",{x:200,y:570,facing:1}),feet=[],roots=[];
 for(let i=0;i<34;i++){a=stepStockWalk(advanceStockWalkPosition(a),{right:true,animate:i%2===1});roots.push(a.frame);if(a.footstepFrame!==null)feet.push(a.footstepFrame);assert.equal(a.vecX,12);}
 assert.deepEqual(feet,[12,20]);assert.equal(roots[31],10);assert.equal(roots[33],11);assert.equal(a.x,398);
});
test("Kamui root F50, F55 power16, F76 idle and direct natural jump cels",()=>{
 let s=createJumpPreviewState(createStockWalk("kakashi_sw",{x:400,y:570,facing:1}));const rows=[];
 for(let t=1;t<=82;t++){s=stepJumpPreview(s,{jump:t===2},{world:t,animation:t%2===0});rows[t]=[s.actor.frame,s.evidence.childFrame,s.actor.vecY];}
 assert.deepEqual([2,4,6,24,26,68,76,78].map(i=>rows[i]),[[50,0,0],[55,0,-16],[55,0,-15],[55,0,-6],[60,0,-5],[71,0,0],[75,0,0],[1,0,0]]);
});
test("Kamui #97 entry sound independent of 30 Hz parity, and original F147,149,153,158",()=>{
 const a={id:"kakashi_sw",actorSymbol:551,pose:"idle",frame:1,x:200,y:570,vecX:0,vecY:0,facing:-1},opts={alive:true,grounded:true};
 assert.equal(enter({...a,actorSymbol:642},{attack:true},opts),null);
 for(const parity of [true,false]){
  let s=enter(a,{attack:true},opts),cues=[];let n=0;
  while(s.frame!==1){
   assert.equal(step(s,{worldRan:false,animation:true}),s);
   if(s.frame===153){assert.equal(s.vecX,0);assert.equal(step(s,{input:{attack:true}}).frame,163);}
   const prior=s;s=step(s,{animation:n++%2===Number(!parity)});
   if(s.soundFrame)cues.push(s.soundFrame);
   if(s.frame===147){assert.deepEqual([s.vecX,s.dampingX],[-3,0]);}
   if(s.frame===149&&prior.frame===148)assert.equal(s.soundFrame,149);
  }
  assert.deepEqual(cues,[145,149]);assert.equal(s.pose,"idle");
 }
});
