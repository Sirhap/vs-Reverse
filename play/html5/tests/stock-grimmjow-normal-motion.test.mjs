import test from 'node:test';
import assert from 'node:assert/strict';
import {createJumpPreviewState,stepJumpPreview} from '../core/jump-preview-state.mjs';
import {createStockWalk} from '../core/stock-walk.mjs';
function trace(input,last){let s=createJumpPreviewState(createStockWalk('grimmjow',{x:400,y:570,facing:1}));const rows=[];for(let t=1;t<=last;t++){s=stepJumpPreview(s,input(t),{world:t,animation:t%2===0});rows[t]=s;}return rows;}
test('Grimmjow ordinary F10–17 loop at F18, only reachable footstep F11',()=>{
 const w=trace(()=>({right:true}),30);
 assert.deepEqual([1,2,12,14,16,18].map(t=>w[t].actor.frame),[10,11,16,17,10,11]);
 assert.deepEqual(w.filter((s,t)=>!(t%2)&&s.actor.footstepFrame!==null).map(s=>s.actor.footstepFrame),[11,11]);
 assert(w.every(s=>s.actor.vecX===12));
});
test('Grimmjow original jump F57 #47 to F62 #52; natural landing resets to F1',()=>{
 const w=trace(t=>({jump:t===2}),82);
 assert.deepEqual([2,4,6,8,10,24,26].map(t=>[w[t].actor.frame,w[t].evidence.childFrame]),[[52,0],[57,2],[57,3],[57,4],[57,1],[62,2],[62,3]]);
 assert.equal(w[4].actor.vecY,-15);assert(w.some(s=>s.evidence.event==='land'));assert.equal(w.at(-1).actor.frame,1);
});
