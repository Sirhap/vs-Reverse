import test from "node:test";
import assert from "node:assert/strict";
import {createStockJump,pollStockJump} from "../core/stock-jump.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
const start=(x=400,y=570)=>createJumpPreviewState(createStockWalk("sasuke",{x,y,facing:1}));
function run(s,n,input){
 const out=[];
 for(let i=1;i<=n;i++){s=stepJumpPreview(s,input(i),{animation:i%2===0});out.push(s);}
 return out;
}
test("F2 Sasuke walks at 8 raw, F14/20 callbacks and F23 immediately loops to F10",()=>{
 const states=run(start(),28,()=>({left:true}));assert.equal(states[0].actor.x,400);
 assert.equal(states[27].actor.x,292);assert.equal(states[27].actor.facing,-1);
 assert.deepEqual(states.flatMap(s=>s.actor.footstepFrame?[s.actor.footstepFrame]:[]),[14,20]);
 assert.deepEqual(states.slice(0,26).filter((_,i)=>i%2===0).map(s=>s.actor.frame),Array.from({length:13},(_,i)=>i+10));
 assert.equal(states[25].actor.frame,10);
});
test("Sasuke K renders the authored child clips at launch/apex, then its native landing callback, not Naruto roots",()=>{
 const rows=run(start(),180,i=>({jump:i===1})).map(s=>s.evidence);
 assert.equal(rows[0].frame,52);
 const launch=rows.find(r=>r.event==="launch");assert.equal(launch.frame,57);assert.equal(launch.vecY,-15);assert.equal(launch.childFrame,2);
 assert.deepEqual(new Set(rows.filter(r=>r.frame===57).map(r=>r.childFrame)),new Set([1,2,3,4]));
 assert.deepEqual(new Set(rows.filter(r=>r.frame===62).map(r=>r.childFrame)),new Set([1,2,3,4]));
 assert(rows.some(r=>r.phase==="descent"&&r.frame===62));
 const land=rows.filter(r=>r.phase==="landing");assert.deepEqual([...new Set(land.map(r=>r.frame))],[73,74,75,76,77]);
 // This route hits the floor on an animation callback: F72 is entered before that same callback advances it.
 assert.equal(pollStockJump(createStockJump("sasuke",{controllerOnFloor:false,falling:true,landingGrant:true})).frame,72);
 const end=rows.find(r=>r.event==="idle");assert.equal(end.frame,1);assert.equal(end.y,570);
});
test("walking off a ledge goes directly to source F67 (#43 child), not the K rise",()=>{
 const row=stepJumpPreview(start(400,400),{}, {animation:false}).evidence;
 assert.equal(row.frame,67);assert.equal(row.phase,"fall");assert.equal(row.childFrame,2);
});
