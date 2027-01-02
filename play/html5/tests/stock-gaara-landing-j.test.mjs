import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk} from "../core/stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview,hasJumpLandingAttack} from "../core/jump-preview-state.mjs";
import {enterGaaraFirstJ,stepGaaraFirstJ} from "../core/stock-gaara-first-j.mjs";

function trajectory(id,face){
 const rows=[];let move=createJumpPreviewState(createStockWalk(id,{x:640,y:570,facing:face}));
 for(let world=1;world<=100;world++){
  move=stepJumpPreview(move,{jump:world===1},{world,animation:world%2===0,targetX:640+90*face});rows.push(move);
  if(move.evidence.event==="idle")break;
 }
 return rows;
}
function start(move,patch={},input={},opts={}){
 return enterGaaraFirstJ({...move.actor,actorSymbol:500,...patch},{attack:true,...input},
  {alive:true,grounded:true,fromLanding:true,enabled:true,preempted:false,actorSnapshot:{move},...opts});
}

test("Gaara #500 source F65–66 cold, F67–69 grants, F70 idle; both actual mirrors",()=>{
 for(const face of [-1,1]){
  const rows=trajectory("gaara",face),jump=rows.filter(r=>r.jumpState);
  assert.deepEqual([...new Set(jump.filter(hasJumpLandingAttack).map(m=>m.actor.frame))],[67,68,69]);
  assert.equal(rows.at(-1).actor.frame,1);
  const before=jump[jump.findIndex(m=>m.evidence.event==="land")-1],cold=stepJumpPreview(before,{},{animation:false});
  assert.equal(cold.actor.frame,65);assert.equal(start(cold),null);assert(jump.some(m=>m.actor.frame===66));
  for(const m of jump){const j=start(m);if(!hasJumpLandingAttack(m)){assert.equal(j,null);continue;}
   assert(j,"F"+m.actor.frame+" native landing continuation");
   assert.deepEqual([j.id,j.actorSymbol,j.frame,j.child,j.pose,j.actionLabel,j.actionState,j.facing,j.x,j.y,j.vecX],["gaara",500,126,2,"attack","砍1",10,face,m.actor.x,m.actor.y,0]);
   let state=j,cues=[];while(state.pose==="attack"){state=stepGaaraFirstJ(state,{animation:true});if(state.soundFrame)cues.push(state.soundFrame);}
   assert.equal(state.frame,1);assert.deepEqual(cues,[128]);assert.equal(state.child,3);
  }
 }
});

test("landing grant uses genuine matching #500 movement and source attack priority",()=>{
 const m=trajectory("gaara",-1).find(hasJumpLandingAttack);assert(m);
 assert.equal(start({...m}),null);
 for(const patch of [{actorSymbol:539},{frame:66},{frame:70},{x:641},{y:493.2},{facing:1},{vecX:8},{vecY:-1},{inAir:true},{pose:"idle"}])assert.equal(start(m,patch),null);
 const other=trajectory("neji",-1).find(hasJumpLandingAttack);assert.equal(start(other,{id:"gaara"}),null);
 for(const opts of [{alive:false},{grounded:false},{enabled:false},{preempted:true},{fromLanding:false}])assert.equal(start(m,{},{},opts),null);
 for(const input of [{attack:false},{up:true},{down:true},{jump:true}])assert.equal(start(m,{},input),null);
 for(const input of [{left:true},{right:true},{skill:true}])assert.equal(start(m,{},input)?.frame,126);
});
