import test from "node:test";import assert from "node:assert/strict";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
import {enterSasukeZyFirstJ as enter,stepSasukeZyFirstJ as step} from "../core/stock-sasuke-zy-first-j.mjs";
function trace(input,last){
 let s=createJumpPreviewState(createStockWalk("sasuke_zy",{x:400,y:570,facing:1}));const rows=[];
 for(let t=1;t<=last;t++){s=stepJumpPreview(s,input(t),{world:t,animation:t%2===0});rows[t]=s;}return rows;
}
test("cursed #966 walk F16 loops to10 with uninterrupted eight-frame #575 child",()=>{
 const r=trace(()=>({right:true}),32),pick=i=>[r[i].actor.frame,r[i].evidence.childFrame];
 assert.deepEqual([1,2,4,6,8,10,12,14,22,24,26].map(pick),[[10,2],[11,3],[12,4],[13,5],[14,6],[15,7],[10,1],[11,2],[15,6],[10,8],[11,1]]);
 assert(r.every(s=>s.actor.vecX===10&&s.actor.footstepFrame===null));
});
test("source F38 power15 and F57 idle, direct jump roots",()=>{
 const r=trace(t=>({jump:t===2}),72),pick=i=>[r[i].actor.frame,r[i].evidence.childFrame,r[i].actor.vecY];
 assert.deepEqual([2,4,6,24,62,64,66,68].map(pick),[[33,0,0],[38,0,-15],[38,0,-14],[43,0,-5],[54,0,0],[55,0,0],[56,0,0],[1,0,0]]);
});
test("F133 #50, F134 raw10/damp2/#53; F139 chain grant, F144 idle",()=>{
 const a={id:"sasuke_zy",actorSymbol:966,pose:"idle",frame:1,x:200,y:570,vecX:0,vecY:0,facing:-1},opts={alive:true,grounded:true};
 assert.equal(enter({...a,actorSymbol:548},{attack:true},opts),null);
 let s=enter(a,{attack:true},opts),cues=[];
 while(s.frame!==1){if(s.frame===134)assert.deepEqual([s.x,s.vecX,s.dampingX],[200,-10,2]);if(s.frame===135)assert.equal(s.x,195);
  if(s.frame===139)assert.equal(step(s,{input:{attack:true}}).frame,150);
  if(s.soundFrame)cues.push(s.soundFrame);assert.equal(step(s,{worldRan:false,animation:true}),s);s=step(s,{animation:true});}
 assert.deepEqual(cues,[133,134]);assert.equal(s.pose,"idle");
});
