import test from "node:test";
import assert from "node:assert/strict";
import {createUnverifiedStockTrainingSimulation,stepStockTrainingWorld} from "../core/stock-training-world.mjs";

function practice(){
  let {state}=createUnverifiedStockTrainingSimulation({groundDashSeat:1});
  function step(input={}){
    const r=stepStockTrainingWorld(state,[input,{}]);state=r.state;return r.receipt;
  }
  function press(i){
    step();
    const receipt=step({dash:true,[i%2?"left":"right"]:true});
    assert(receipt.dash.events.some(e=>e.type==="dash-enter"),"missing real dash "+i);
    const a=state.battle.p1;
    let end;
    for(let i=0;i<40&&!end;i++)end=step().dash.events.find(e=>e.type==="dash-idle");
    assert(end,"uninterrupted dash did not return to idle");return a;
  }
  step();
  return {step,press,get actor(){return state.battle.p1;}};
}
test("six physically admitted dashes distinguish exactly 20 from zero and recover by original animation callbacks",()=>{
  const f=practice();
  for(let n=0;n<6;n++){
    const a=f.press(n);
    assert.deepEqual([a.energy,a.energyOverLoad],[Math.max(0,80-20*n),n===5]);
  }
  assert(!f.step({dash:true}).dash.events.length,"Overloaded and under 20 must refuse");
  let sawFirst=false,prior=f.actor,cross;
  for(let i=0;i<180&&!cross;i++){
    f.step();const current=f.actor;
    if(current.energy!==prior.energy){
      if(!sawFirst){assert.equal(prior.energyCooldown,0);assert.equal(current.energy,.6);sawFirst=true;}
      assert(Math.abs(current.energy-prior.energy-.6)<1e-8);
      if(!current.energyOverLoad)cross=[prior.energy,current.energy];
    }
    prior=current;
  }
  assert(sawFirst&&cross&&cross[0]<=30&&cross[1]>30);
  const old=f.actor.energy;
  while(f.actor.energy===old)f.step();
  assert.equal(f.actor.energy,old+2);
});
test("an overloaded fighter regaining at least 20 may spend it; retrieving the next dash is not blocked by the 24-callback regen gap",()=>{
  const f=practice();
  for(let i=0;i<6;i++)f.press(i);
  while(f.actor.energy<20)f.step();
  assert(f.actor.energyOverLoad);
  const before=f.actor.energy;
  const a=f.press(6);
  assert(a.energyOverLoad&&a.energy>=before-20&&a.energy<1);
  assert(a.energyCooldown>=23);
});
