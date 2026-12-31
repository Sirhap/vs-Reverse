import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk} from "../core/stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview,hasJumpLandingAttack} from "../core/jump-preview-state.mjs";
import {enterItachiFirstJ} from "../core/stock-itachi-first-j.mjs";
test("ordinary Itachi landing J needs the real floor callback and delayed setAttack; copied snapshots are insufficient",()=>{
 const states=[];let move=createJumpPreviewState(createStockWalk("itachi",{x:640,y:570,facing:-1}));
 for(let world=1;world<90;world++){
  move=stepJumpPreview(move,{jump:world===1},{world,animation:world%2===0,airJumpEnabled:true,targetX:400});
  if(move.jumpState?.phase==="landing")states.push(move);
 }
 const start=(m,actor=m.actor)=>enterItachiFirstJ({...actor,actorSymbol:566},{attack:true},{alive:true,grounded:true,fromLanding:true,actorSnapshot:{move:m}});
 assert.deepEqual([...new Set(states.filter(hasJumpLandingAttack).map(s=>s.actor.frame))],[63,64,65]);
 for(const s of states)assert.equal(start(s)?.frame??null,s.actor.frame>=63?136:null);
 const witness=states.find(hasJumpLandingAttack);assert.equal(start({...witness}),null);
 assert.equal(start(witness,{...witness.actor,frame:61}),null);
 assert.equal(start(witness,{...witness.actor,y:492.2}),null);
});
