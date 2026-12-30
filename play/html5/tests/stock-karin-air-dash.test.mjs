import test from "node:test";
import assert from "node:assert/strict";
import {createJumpPreviewState,stepJumpPreview,hasKarinAirDashGrant} from "../core/jump-preview-state.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";

test("Karin original air-dash grant is a native airborne jump receipt with remaining jump capacity",()=>{
 for(const facing of [1,-1]){
  let move=createJumpPreviewState(createStockWalk("karin",{x:500,y:570,facing}));let second=false,used=false;
  assert.equal(hasKarinAirDashGrant(move),false);
  for(let world=1;world<150;world++){
   let jump=world===2;const prior=move.jumpState;
   if(!second&&prior?.inAir&&prior.jumpTimes===1&&prior.jumpGranted){jump=true;second=true;}
   move=stepJumpPreview(move,{jump},{world,animation:world%2===0,targetX:500+60*facing,airJumpEnabled:true});
   assert.equal(hasKarinAirDashGrant({...move}),false);
   const j=move.jumpState;if(!j)continue;
   if(j.inAir&&j.horizontalAirGrant&&j.jumpTimes===1)assert.equal(hasKarinAirDashGrant(move),true);
   if(j.inAir&&j.jumpTimes===0){used=true;assert.equal(hasKarinAirDashGrant(move),false);}
   if(!j.inAir)assert.equal(hasKarinAirDashGrant(move),false);
  }
  assert(second&&used);
 }
});
