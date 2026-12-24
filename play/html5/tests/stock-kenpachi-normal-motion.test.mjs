import test from "node:test";
import assert from "node:assert/strict";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
function trace(input,last){
 let s=createJumpPreviewState(createStockWalk("kenpachi",{x:400,y:570,facing:1}));const rows=[];
 for(let t=1;t<=last;t++){s=stepJumpPreview(s,input(t),{world:t,animation:t%2===0});rows[t]=s;}return rows;
}
test("Kenpachi direct source walk F10–18, F19→10 loop and F12/16 footsteps",()=>{
 const w=trace(()=>({right:true}),30);assert.deepEqual([1,2,4,12,16,18,20].map(t=>w[t].actor.frame),[10,11,12,16,18,10,11]);
 assert(w.every(s=>s.evidence.childFrame===0));
 assert.deepEqual(w.filter((s,t)=>!(t%2)&&s.actor.footstepFrame!==null).map(s=>s.actor.footstepFrame),[12,16,12,16]);
});
test("Kenpachi jump F48 direct, original F53 retained six-frame clip and F63 nine-frame landing",()=>{
 const w=trace(t=>({jump:t===2}),82),pick=t=>[w[t].actor.frame,w[t].evidence.childFrame];
 assert.deepEqual([2,4,26,28,30,32,34,36,68,70,72,74,76].map(pick),[[43,0],[48,0],[53,2],[53,3],[53,4],[53,5],[53,6],[53,1],[64,4],[65,6],[66,8],[67,1],[1,0]]);
 assert.equal(w[4].actor.vecY,-16);assert(w.some(s=>s.evidence.event==="land"));assert.equal(w.at(-1).actor.frame,1);
});
