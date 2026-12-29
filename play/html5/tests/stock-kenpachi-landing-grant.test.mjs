import test from "node:test";
import assert from "node:assert/strict";
import {createJumpPreviewState,stepJumpPreview,hasJumpLandingAttack} from "../core/jump-preview-state.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
import {enterKenpachiFirstJ} from "../core/stock-kenpachi-first-j.mjs";
test("native #503 floor: F63/64 do not synthesize J; matching delayed F65–67 grant enters original F136",()=>{
 for(const facing of [-1,1]){
  let move=createJumpPreviewState(createStockWalk("kenpachi",{x:500,y:570,facing}));const delayed=new Set(),early=new Set();
  for(let world=1;world<110;world++){
   move=stepJumpPreview(move,{jump:world===2},{world,animation:world%2===0,targetX:500+50*facing});
   if(move.jumpState?.phase!=="landing")continue;
   const a={...move.actor,slot:"p2",move},go=(actor=a,m=move,input={attack:true})=>enterKenpachiFirstJ(actor,input,{grounded:true,alive:true,jumpMove:m});
   if(!hasJumpLandingAttack(move)){early.add(a.frame);assert.equal(go(),null);continue;}
   delayed.add(a.frame);assert.equal(go()?.frame,136);
   const copy={...move};assert.equal(go({...a,move:copy},copy),null);assert.equal(go({...a,frame:63}),null);assert.equal(go({...a,pose:"idle"}),null);assert.equal(go({...a,facing:-facing}),null);assert.equal(go(a,move,{attack:true,down:true}),null);assert.equal(go({...a,actorSymbol:541}),null);
  }
  assert(early.has(64));assert.deepEqual([...delayed],[65,66,67]);
 }
});
