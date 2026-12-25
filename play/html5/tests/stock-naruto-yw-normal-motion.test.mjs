import test from 'node:test';import assert from 'node:assert/strict';
import {createJumpPreviewState,stepJumpPreview} from '../core/jump-preview-state.mjs';
import {createStockWalk} from '../core/stock-walk.mjs';
function run(input){let s=createJumpPreviewState(createStockWalk('naruto_yw',{x:400,y:570,facing:1}));const rows=[];
 for(let t=1;t<=100;t++){s=stepJumpPreview(s,input(t),{world:t,animation:t%2===0});rows[t]=s;}return rows;}
test('naruto_yw original walk loop, sound cadence and no child substitution',()=>{
 const w=run(()=>({right:true}));assert(w.every(s=>!s.evidence.childFrame));
 assert.deepEqual(w.filter((s,t)=>t%2===0&&s.actor.footstepFrame!=null).slice(0,3).map(s=>s.actor.footstepFrame),[18,22,18]);
});
test('naruto_yw source jump roots and independent child loop through launch and land',()=>{
 const a=run(t=>({jump:t===2}));assert.deepEqual([2,4,6,8,10].map(t=>[a[t].actor.frame,a[t].evidence.childFrame]),[[55,0],[60,0],[60,0],[60,0],[60,0]]);
 assert.equal(a[4].actor.vecY,-15);assert(a.some(s=>s.evidence.event==="land"));assert.equal(a.at(-1).actor.frame,1);
});
