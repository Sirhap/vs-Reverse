import test from "node:test";
import assert from "node:assert/strict";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
function trace(input,last){
 let s=createJumpPreviewState(createStockWalk("madara",{x:400,y:570,facing:1}));const rows=[];
 for(let t=1;t<=last;t++){s=stepJumpPreview(s,input(t),{world:t,animation:t%2===0});rows[t]=s;}
 return rows;
}
test("Madara source direct walk F10–16 then F17→10, original footfalls 11/14",()=>{
 const w=trace(()=>({right:true}),20),shown=[1,2,4,6,8,10,12,14,16,18,20].map(t=>w[t].actor.frame);
 assert.deepEqual(shown,[10,11,12,13,14,15,16,10,11,12,13]);
 assert(w.every(s=>s.evidence.childFrame===0));
 assert.deepEqual(w.filter((s,t)=>!(t%2)&&s.actor.footstepFrame!==null).map(s=>s.actor.footstepFrame),[11,14,11]);
});
test("Madara source jump F41, F46 power16 and F51 independent four-frame child",()=>{
 const w=trace(t=>({jump:t===2}),80),pick=t=>[w[t].actor.frame,w[t].evidence.childFrame];
 assert.deepEqual([2,4,6,8,10,24,26,28].map(pick),[[41,0],[46,2],[46,3],[46,4],[46,1],[46,4],[51,2],[51,3]]);
 assert.equal(w[4].actor.vecY,-16);assert(w.some(s=>s.evidence.event==="land"));assert.equal(w.at(-1).actor.frame,1);
});
