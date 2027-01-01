import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk} from "../core/stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";

// Walk and jump from the actual map spawn; do not set airborne flags, grants,
// budgets or the platform contact by hand. Each actor exercises both roofs.
function prepare(id,seat,roofIndex,{held=false}={}){
  const roof=stage.floors[roofIndex],side=roofIndex===0?"left":"right",
    inward=side==="left"?"right":"left";
  let state=createJumpPreviewState(createStockWalk(id,{
    ...stage["p"+seat+"pos"],facing:seat===1?1:-1,
  })),world=0;
  const tick=(keys={},opts={})=>state=stepJumpPreview(state,keys,{
    world:++world,animation:world%2===0,jumpEnabled:true,airJumpEnabled:true,...opts,
  });
  const until=(predicate,keys={},opts={})=>{
    for(let i=0;i<260;i++)if(predicate(tick(keys,opts)))return state;
    assert.fail("movement transition did not occur");
  };
  until(s=>roofIndex===0?s.actor.x<roof.xTo-35:s.actor.x>roof.xFrom+35,{[side]:true});
  tick();
  until(s=>s.actor.y<roof.y-20,{jump:true});
  until(s=>s.actor.pose==="idle"&&s.actor.y===roof.y,held?{jump:true}:{},held?{airJumpEnabled:false}:{});
  if(held)assert.equal(state.releaseRequired,true);
  until(s=>roofIndex===0?s.actor.x>roof.xTo:s.actor.x<roof.xFrom,{[inward]:true,...(held?{jump:true}:{})});
  assert.equal(state.actor.inAir,false,"floor was sampled before horizontal displacement on prior world");
  assert.equal(state.jumpState,null);
  return {tick,until,previous:state,roof};
}

for(const [id,seat] of [["ichigo",1],["naruto",2]])for(const roofIndex of [0,1]){
  const label=id+" roof "+roofIndex;
  test(label+": a one-world K at passive fall entry admits same-world air jump and two-jump limit",()=>{
    const {tick,until,previous}=prepare(id,seat,roofIndex);
    const first=tick({jump:true});
    assert.equal(first.actor.inAir,true);
    assert(first.jumpState.jumping&&!first.jumpState.jumpGranted,
      "fall() grants K before renderAirAction polls it on this world");
    console.log(JSON.stringify({label,from:previous.evidence,to:first.evidence}));
    const launch=tick();
    assert.equal(launch.jumpState.jumpTimes,1);
    assert.equal(launch.actor.frame,59);
    until(s=>s.jumpState?.inAir&&s.jumpState.jumpGranted);
    tick({jump:true});
    const second=until(s=>s.jumpState?.jumpTimes===0);
    assert.equal(second.actor.frame,59);
    until(s=>s.jumpState?.inAir&&s.jumpState.jumpGranted);
    const third=tick({jump:true});
    assert.equal(third.jumpState.jumpTimes,0);
    assert.equal(third.jumpState.jumpDelay,0);
    assert.notEqual(third.evidence.event,"air-launch");
    const landed=until(s=>s.jumpState?.phase==="landing");
    assert.equal(landed.jumpState.jumpTimes,2);
    until(s=>s.jumpState===null&&s.actor.pose==="idle");
  });
  for(const [reason,keys,opts] of [
    ["no K",{},{}],
    ["J suppresses K",{jump:true,attack:true},{}],
    ["air permission off",{jump:true},{airJumpEnabled:false}],
    ["roofDrop is not air permission",{jump:true},{airJumpEnabled:false,roofDropEnabled:true}],
    ["jump assets not admitted",{jump:true},{jumpEnabled:false}],
    ["actions disabled",{jump:true},{enabled:false}],
  ])test(label+": "+reason+" leaves passive fall unchanged",()=>{
    const {tick}=prepare(id,seat,roofIndex);
    const first=tick(keys,opts);
    assert.deepEqual([first.jumpState.phase,first.jumpState.jumpTimes,first.jumpState.jumpGranted],["fall",2,true]);
  });
  test(label+": existing K release latch does not invent a new jump at ledge",()=>{
    const {tick}=prepare(id,seat,roofIndex,{held:true});
    const first=tick({jump:true});
    assert.deepEqual([first.jumpState.phase,first.jumpState.jumpTimes,first.releaseRequired],["fall",2,true]);
    tick();
    const second=tick({jump:true});
    assert(second.jumpState.jumping);
  });
}
