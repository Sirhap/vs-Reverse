import test from 'node:test';
import assert from 'node:assert/strict';
import {createJumpPreviewState,stepJumpPreview} from '../core/jump-preview-state.mjs';
import {createStockWalk} from '../core/stock-walk.mjs';
function trace(input,last){
 let s=createJumpPreviewState(createStockWalk('aizen',{x:400,y:570,facing:1}));const rows=[];
 for(let t=1;t<=last;t++){s=stepJumpPreview(s,input(t),{world:t,animation:t%2===0});rows[t]=s;}return rows;
}
test('Aizen silent source walk F10–26, loop F27, raw speed13',()=>{
 const w=trace(()=>({right:true}),36);
 assert(w.filter(Boolean).every(s=>s.actor.vecX===13&&s.actor.footstepFrame==null&&s.evidence.childFrame===0));
 assert.deepEqual([1,2,32,34,36].map(t=>w[t].actor.frame),[10,11,26,10,11]);
});
test('Aizen source F58/63 retains same nested masked #37; natural jump then landing',()=>{
 const w=trace(t=>({jump:t===2}),100);
 assert.deepEqual([2,4,6,8,10,24,26].map(t=>[w[t].actor.frame,w[t].evidence.childFrame]),[[53,0],[58,2],[58,3],[58,4],[58,1],[63,1],[63,2]]);
 assert.equal(w[4].actor.vecY,-15);assert(w.filter(Boolean).some(s=>s.evidence.event==='land'));assert.equal(w.at(-1).actor.frame,1);
});
