import test from 'node:test';import assert from 'node:assert/strict';
import {createJumpPreviewState,stepJumpPreview} from '../core/jump-preview-state.mjs';
import {createStockWalk} from '../core/stock-walk.mjs';
function run(input){let s=createJumpPreviewState(createStockWalk('toushirou_wanjie',{x:400,y:570,facing:1}));const rows=[];
 for(let t=1;t<=100;t++){s=stepJumpPreview(s,input(t),{world:t,animation:t%2===0});rows[t]=s;}return rows;}
test('toushirou_wanjie original walk loop, sound cadence and no child substitution',()=>{
 const w=run(()=>({right:true}));assert(w.every(s=>!s.evidence.childFrame));
 assert.deepEqual(w.filter((s,t)=>t%2===0&&s.actor.footstepFrame!=null).slice(0,3).map(s=>s.actor.footstepFrame),[12,12,12]);
});
test('toushirou_wanjie source jump roots and independent child loop through launch and land',()=>{
 const a=run(t=>({jump:t===2}));assert.deepEqual([2,4,6,8,10].map(t=>[a[t].actor.frame,a[t].evidence.childFrame]),[[35,0],[40,2],[40,3],[40,4],[40,1]]);
 assert.equal(a[4].actor.vecY,-18);assert(a.some(s=>s.evidence.event==="land"));assert.equal(a.at(-1).actor.frame,1);
});
