import test from 'node:test';
import assert from 'node:assert/strict';
import {createJumpPreviewState,stepJumpPreview} from '../core/jump-preview-state.mjs';
import {createStockWalk} from '../core/stock-walk.mjs';
function trace(input,last){
 let s=createJumpPreviewState(createStockWalk('didala',{x:400,y:570,facing:1}));const rows=[];
 for(let t=1;t<=last;t++){s=stepJumpPreview(s,input(t),{world:t,animation:t%2===0});rows[t]=s;}return rows;
}
test('Didala original walk F10–26, raw speed10 and only F14/22 footsteps',()=>{
 const w=trace(()=>({right:true}),40);assert.deepEqual([1,2,8,24,32,34].map(t=>w[t].actor.frame),[10,11,14,22,26,10]);
 assert.deepEqual(w.filter((s,t)=>!(t%2)&&s.actor.footstepFrame!==null).map(s=>s.actor.footstepFrame),[14,22]);
 assert(w.every(s=>s.actor.vecX===10));
});
test('Didala original jump power16, direct airborne cels and six-frame landing child',()=>{
 const w=trace(t=>({jump:t===2}),82);assert.equal(w[4].actor.vecY,-16);
 assert.deepEqual([2,4,26,68,70,72,74,76].map(t=>w[t].actor.frame),[45,50,55,66,67,68,69,1]);
 assert(w.filter(s=>s.actor.frame===50||s.actor.frame===55).every(s=>s.evidence.childFrame===0));
 assert(w.filter(s=>s.actor.frame>=65&&s.actor.frame<70).every(s=>s.evidence.childFrame>=1&&s.evidence.childFrame<=6));
});
