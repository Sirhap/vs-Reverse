import test from "node:test";
import assert from "node:assert/strict";
import {traceStockLevel6Neutral} from "../core/stock-level6-neutral.mjs";
import {createStockCpuLiveNeutral} from "../core/stock-cpu-live-neutral.mjs";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "../core/local-duel-contact.mjs";

const cpu={pose:"idle",state:0,alive:true,inAir:false,x:637.1,y:570,facing:-1,energy:100,qi:0};
const target={pose:"walk",state:0,alive:true,inAir:false,x:371.1,y:570,facing:-1};
const keys=["attack","skill1","skill2","zhao1","zhao2","zhao3"];
const fixture={level:6,otherTargets:0,defenseWasHeld:false,targetCanBeHit:true,exactAuthoredGeometry:true,
  inRange:Object.fromEntries(keys.map(k=>[k,false])),breaksDefense:{skill1:true,skill2:false,zhao1:false,zhao2:false,zhao3:false},
  ordinarySameFacingTarget:true,ordinaryGroundDash:true};
const trace=(cpu,target,moveFrame=0,fixtureOverride={},rng=()=>.95)=>traceStockLevel6Neutral({
  cpu,target,moveFrame,fixture:{...fixture,...fixtureOverride},rng});
const mirror=a=>({...a,x:1000-a.x,facing:-a.facing});

test("source same-facing neutral pursues in either direction without a dash, even on a zero draw",()=>{
  for(const [c,t,direction] of [[cpu,target,"left"],[mirror(cpu),mirror(target),"right"]]){
    const d=trace(c,t,0,{},()=>0);
    // Zero also wins numerous unconnected candidates; choose .95 for a clean
    // movement result, but the dash draw itself must be rejected at zero.
    assert.equal(d?.draws[0].threshold,0);
    assert.equal(d.draws[0].passed,false);
    const pursuit=trace(c,t);
    assert.equal(pursuit.commands[direction],true);
    assert.equal(pursuit.commands.dash,undefined);
    assert.equal(pursuit.nextMoveFrame,1);
  }
});
test("source same-facing fallback steps toward target at keep 40 without consuming the saturated timer",()=>{
  for(const [c,t,direction] of [[cpu,{...target,x:cpu.x-40},"left"],[mirror(cpu),mirror({...target,x:cpu.x-40}),"right"]]){
    for(const pose of ["idle","walk"]){
      const d=trace({...c,pose},t,60);
      assert.equal(d?.commands?.[direction],true);
      assert.equal(d.nextMoveFrame,60);
      assert.equal(d.draws.find(v=>v.id==="move").threshold,10);
    }
  }
});
test("same-facing admission is explicitly limited to source grounded ordinary neutral",()=>{
  assert.equal(trace(cpu,target,0,{ordinarySameFacingTarget:false}),null);
  assert.equal(trace(cpu,{...target,state:14,pose:"jump",inAir:true,y:480},0,{ordinaryJumpTarget:true}),null);
  assert.equal(trace(cpu,{...target,state:20,pose:"guard"},0,{ordinaryGuardTarget:true}),null);
  assert.equal(trace(cpu,{...target,state:21,pose:"hurt"},0,{ordinaryHurtTarget:true}),null);
  assert.equal(trace(cpu,{...target,y:480},0,{ordinaryRoofTarget:true}),null);
  assert.equal(trace(cpu,{...target,alive:false}),null);
  assert.equal(trace(cpu,{...target,facing:0}),null);
  assert.equal(trace(cpu,target,0,{otherTargets:1}),null);
  assert.equal(trace(cpu,target,0,{targetCanBeHit:false}),null);
  assert.equal(trace(cpu,target,0,{exactAuthoredGeometry:false}),null);
});
test("previous opposite-facing dash and ordinary movement remain source-identical at key boundaries",()=>{
  const opposing={...target,facing:1};
  for(const gap of [39,40,40.01,200,200.01,266])for(const energy of [39.99,40,100])for(const pose of ["idle","walk"])for(const timer of [0,59,60]){
    const c={...cpu,x:opposing.x+gap,energy,pose};
    for(const roll of [.8999,.9,.95]){
      const withOption=trace(c,opposing,timer,{},()=>roll);
      const withoutOption=trace(c,opposing,timer,{ordinarySameFacingTarget:false},()=>roll);
      assert.deepEqual(withOption,withoutOption);
      assert.equal(withOption.draws[0].threshold,energy>=40&&gap>200?9:0);
    }
  }
});
test("actual Mode22 world samples real retained A retreat and moves ordinary Naruto, without a dash",()=>{
  let state=createLocalDuel({createActor:createLocalStockActor,mode:22});
  const cpuController=createStockCpuLiveNeutral({rng:()=>.95,ordinaryGroundDash:true});
  const hooks={stepActor:makeLocalStockStep({capabilities:{p1:["jump"],p2:["jump"]}}),
    pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts};
  const start=state.p2.x, decisions=[], rows=[];
  for(let i=0;i<12;i++){
    const previous=state;
    state=stepLocalDuel(state,[{left:true},cpuController.next({enabled:true})],hooks);
    cpuController.afterWorld(state,previous,true);
    const receipt=cpuController.read();
    if(state.animation){rows.push({world:state.tick,p1:state.p1.x,p2:state.p2.x,facing:[state.p1.facing,state.p2.facing],phase:receipt.phase});
      if(receipt.lastDecision?.tick===state.outerTick)decisions.push(receipt.lastDecision);}
  }
  console.log("actual signed Mode22 worlds",JSON.stringify(rows));
  assert.equal(state.p1.facing,-1);assert.equal(state.p2.facing,-1);
  assert(state.p2.x<start-20,"CPU pursues while both fighters face left");
  assert(decisions.length>=4,"ordinary animation callbacks continue sampling");
  assert(decisions.every(d=>d.commands.left&&!d.commands.right&&!d.commands.dash&&d.dash.threshold===0));
  const previous=state;
  const next=stepLocalDuel(state,[{left:true},cpuController.next({enabled:false})],{...hooks,pauseWorld:true});
  cpuController.afterWorld(next,previous,false);assert.deepEqual(cpuController.next({enabled:false}),{left:false,right:false,attack:false});
});
