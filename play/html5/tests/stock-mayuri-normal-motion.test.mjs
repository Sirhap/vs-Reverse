import test from "node:test";import assert from "node:assert/strict";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
import {enterMayuriFirstJ as enter,stepMayuriFirstJ as step} from "../core/stock-mayuri-first-j.mjs";
function trace(input,last){
 let s=createJumpPreviewState(createStockWalk("mayuri",{x:400,y:570,facing:1}));const rows=[];
 for(let t=1;t<=last;t++){s=stepJumpPreview(s,input(t),{world:t,animation:t%2===0});rows[t]=s;}return rows;
}
test("Mayuri walks raw6, wraps F27 and emits only F14/F22 steps",()=>{
 const r=trace(()=>({right:true}),70);assert.deepEqual(r.filter((s,i)=>i%2===0&&s.actor.footstepFrame).map(s=>s.actor.footstepFrame),[14,22,14,22]);assert(r.every(s=>s.actor.vecX===6&&s.actor.frame<27));
});
test("Mayuri natural jump skips the authored F55 clip; three-frame #40 retained through landing",()=>{
 const r=trace(t=>({jump:t===2}),84),pick=t=>[r[t].actor.frame,r[t].evidence.childFrame];
 assert.deepEqual([2,4,24,62,64,66,68,70].map(pick),[[53,0],[58,0],[63,0],[74,1],[75,3],[76,2],[77,1],[1,0]]);
 assert(!r.some(s=>s.actor.frame===55));assert.equal(r[4].actor.vecY,-15);
});
test("F146 movePercent(1.5), F147 cue, F151 cancel, F157 endAct and F162 idle use Mayuri only",()=>{
 const a={id:"mayuri",actorSymbol:474,pose:"idle",frame:1,x:100,y:570,facing:-1,vecX:0,vecY:0},opts={alive:true,grounded:true};let s=enter(a,{attack:true},opts),cues=[];
 assert.equal(enter({...a,actorSymbol:503},{attack:true},opts),null);
 while(s.frame!==1){if(s.frame===146)assert.deepEqual([s.x,s.vecX,s.dampingX],[100,-9,.9]);if(s.frame===147)assert.equal(s.x,95.5);
  if(s.frame===151)assert.equal(step(s,{input:{attack:true}}).frame,166);if(s.frame===157)assert.equal(s.actionState,40);if(s.soundFrame)cues.push(s.soundFrame);s=step(s,{animation:true});
 }
 assert.deepEqual(cues,[147]);assert.equal(s.pose,"idle");
});
