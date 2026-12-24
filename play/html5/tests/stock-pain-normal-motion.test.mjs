import test from "node:test";
import assert from "node:assert/strict";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
function trace(input,last){
 let s=createJumpPreviewState(createStockWalk("pain",{x:400,y:570,facing:1}));const rows=[];
 for(let t=1;t<=last;t++){
  s=stepJumpPreview(s,input(t),{world:t,animation:t%2===0});rows[t]=s;
 }
 return rows;
}
test("Pain retains authored twelve child frames through F23→10 double render; footstep cues 14/20",()=>{
 const w=trace(()=>({right:true}),34);
 const pick=t=>[w[t].actor.frame,w[t].evidence.childFrame];
 assert.deepEqual([1,2,20,22,24,26,28].map(pick),[[10,2],[11,3],[20,12],[21,1],[22,2],[10,4],[11,5]]);
 assert.deepEqual(w.filter((s,t)=>!(t%2)&&s.actor.footstepFrame!==null).map(s=>s.actor.footstepFrame),[14,20,14]);
});
test("Pain F41 windup and F46→51 authored nested four-frame jump clip change",()=>{
 const w=trace(t=>({jump:t===2}),70);
 const pick=t=>[w[t].actor.frame,w[t].evidence.childFrame];
 assert.deepEqual([2,4,6,8,10,22,24,26].map(pick),[[41,0],[46,2],[46,3],[46,4],[46,1],[46,3],[51,2],[51,3]]);
 assert.equal(w[4].actor.vecY,-15);assert.equal(w[62].evidence.event,"land");
 assert.equal(w[70].actor.frame,1);
});
