import test from "node:test";
import assert from "node:assert/strict";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
function trace(input,last){
 let s=createJumpPreviewState(createStockWalk("chad",{x:400,y:570,facing:1}));const rows=[];
 for(let t=1;t<=last;t++){s=stepJumpPreview(s,input(t),{world:t,animation:t%2===0});rows[t]=s;}
 return rows;
}
test("Chad source direct walk F10–26, F27→10 loop and F16/24 footfalls",()=>{
 const w=trace(()=>({right:true}),40),shown=[1,2,12,28,32,34,36].map(t=>w[t].actor.frame);
 assert.deepEqual(shown,[10,11,16,24,26,10,11]);
 assert(w.every(s=>s.evidence.childFrame===0));
 assert.deepEqual(w.filter((s,t)=>!(t%2)&&s.actor.footstepFrame!==null).map(s=>s.actor.footstepFrame),[16,24]);
});
test("Chad source four-cel jump: F52 windup, F57 power15 and F62 new child",()=>{
 const w=trace(t=>({jump:t===2}),72),pick=t=>[w[t].actor.frame,w[t].evidence.childFrame];
 assert.deepEqual([2,4,6,8,10,24,26].map(pick),[[52,0],[57,2],[57,3],[57,4],[57,1],[62,2],[62,3]]);
 assert.equal(w[4].actor.vecY,-15);assert(w.some(s=>s.evidence.event==="land"));assert.equal(w.at(-1).actor.frame,1);
});
