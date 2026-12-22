import assert from "node:assert/strict";
import test from "node:test";
import {createUnverifiedStockTrainingSimulation,stepStockTrainingWorld} from "../core/stock-training-world.mjs";

for(const reason of ["rear","startup"])test(`Mode40: ${reason} guard takes the first active J hit, not a late block`,()=>{
  let {state}=createUnverifiedStockTrainingSimulation({allowNarutoGuard:true});
  const step=(p1={},p2={})=>{
    const next=stepStockTrainingWorld(state,[p1,p2]);state=next.state;return next.receipt;
  };
  for(let n=0;n<32;n++)step({right:true},{left:true});
  step();
  const rear={down:true,right:true};
  for(let n=0;n<16;n++)step({},reason==="rear"?rear:{});
  if(reason==="rear")assert.deepEqual([state.battle.p2.frame,state.battle.p2.facing,state.battle.p2.defenseActive],[1018,1,true]);
  let receipt;
  for(let n=0;n<16&&!receipt;n++){
    const defend=reason==="rear"?rear:{down:state.battle.p1.frame>=130};
    receipt=step({attack:n===0},defend).contacts[0];
  }
  assert.deepEqual([receipt?.reason,receipt?.kind,receipt?.sourceFrame,receipt?.hpBefore,receipt?.hpAfter],
    [reason,"hit",131,1000,960]);
  assert(receipt.hitRect.width>0&&receipt.hitRect.height>0);
  assert.deepEqual([state.battle.p2.frame,state.battle.p2.energy,state.battle.p2.defenseActive],[1033,100,false]);
});
