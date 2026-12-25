import test from 'node:test';
import assert from 'node:assert/strict';
import {createJumpPreviewState,stepJumpPreview} from '../core/jump-preview-state.mjs';
import {createStockWalk} from '../core/stock-walk.mjs';
function trace(input,last){
 let s=createJumpPreviewState(createStockWalk('ikkaku',{x:400,y:570,facing:1}));const rows=[];
 for(let t=1;t<=last;t++){s=stepJumpPreview(s,input(t),{world:t,animation:t%2===0});rows.push(s);}return rows;
}
test('Ikkaku original 12-frame walk has only two authored steps, raw speed 11',()=>{
 const w=trace(()=>({left:true}),25);
 assert.equal(w[0].actor.vecX,-11);assert.deepEqual(w.filter((_,i)=>i%2).map(r=>r.actor.frame),[11,12,13,14,15,16,17,18,19,20,21,10]);
 assert.deepEqual(w.filter((s,i)=>i%2&&s.actor.footstepFrame!=null).map(s=>s.actor.footstepFrame),[12,18]);
});
test('Ikkaku starts nested #38 then resets to #43 at F60; landing uses the original direct cel',()=>{
 const w=trace(t=>({jump:t===2}),100);
 for(const f of [50,55,60,71])assert(w.some(s=>s.actor.frame===f));
 assert(w.some(s=>s.actor.frame===55&&s.actor.vecY===-15));
 const k=w.findIndex(s=>s.actor.frame===60);assert(k>0);assert.equal(w[k-1].actor.frame,55);
 assert.deepEqual(w.slice(k,k+7).filter((_,i)=>!(i%2)).map(s=>s.evidence.childFrame),[2,3,4,1]);
 assert(w.filter(s=>s.actor.frame===71).every(s=>s.evidence.childFrame===0));assert.equal(w.at(-1).actor.frame,1);
});
