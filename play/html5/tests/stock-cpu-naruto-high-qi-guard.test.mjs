// Source callback fixture. The signed guard is reached by the real fighter controller;
// Qi here selects a source boundary, not a claim of naturally earned browser meter.
import test from "node:test";
import assert from "node:assert/strict";
import {traceStockLevel6Neutral} from "../core/stock-level6-neutral.mjs";
import {createStockCpuLiveNeutral} from "../core/stock-cpu-live-neutral.mjs";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "../core/local-duel-contact.mjs";
import {hasFirstIchigoGuardGrant} from "../core/stock-guard.mjs";

const cpu={id:"naruto",pose:"idle",state:0,alive:true,inAir:false,x:600,y:570,facing:-1,energy:100,qi:100};
const target={id:"ichigo",pose:"guard",state:20,alive:true,inAir:false,x:565,y:570,facing:1};
const keys=["attack","skill1","skill2","zhao1","zhao2","zhao3","bisha","bishaUp","bishaSuper"];
const none=Object.fromEntries(keys.map(k=>[k,false]));
const fixture={level:6,otherTargets:0,defenseWasHeld:false,targetCanBeHit:true,exactAuthoredGeometry:true,
  ordinaryNarutoHighQi:true,ordinaryNarutoHighQiGuard:true,ordinaryGuardTarget:true,ordinaryAssist:true,inRange:none,
  breaksDefense:{skill1:true,skill2:false,zhao1:false,zhao2:false,zhao3:false,bisha:true,bishaUp:false,bishaSuper:true}};
function run({actor={},enemy={},flags={},rolls={}}={}){
  let cursor=0;
  return traceStockLevel6Neutral({cpu:{...cpu,...actor},target:{...target,...enemy},fixture:{...fixture,...flags},moveFrame:0,rng:()=>rolls[cursor++]??.95});
}
test("held S with earned-meter thresholds samples 10/0/(10) at the source order and independent assist .5/10",()=>{
  for(const [qi,pose,assistIndex,expected] of [[99.99,"idle",9,[]],[100,"idle",11,[10,0]],[299.99,"idle",11,[10,0]],[300,"idle",12,[10,0,10]],[300,"walk",9,[10,0]]]){
    const d=run({actor:{qi,pose},enemy:{x:480},rolls:{[assistIndex]:.04999}});
    assert.deepEqual(d?.draws.filter(v=>v.id.startsWith("bisha")).map(v=>v.threshold),expected);
    assert.deepEqual(d.draws[assistIndex],{id:"assist",threshold:.5,value:.04999,passed:true});
    assert.equal(d.commands.assist,true);assert.equal(d.boundary,null);
    assert.equal(run({actor:{qi,pose},enemy:{x:480},rolls:{[assistIndex]:.05}})?.commands?.assist,undefined);
  }
});
test("assist precedes actual selected unsupported super or surviving catch, preserving follow-up instead of inventing input",()=>{
  const d=run({enemy:{x:480},flags:{inRange:{...none,bisha:true,bishaUp:true}},rolls:{8:0,11:.049}});
  assert.equal(d?.boundary,"assist-followup:bisha");
  assert.deepEqual(d.commands,{left:false,right:false,attack:false,assist:true});
  const cbs=run({actor:{qi:300},enemy:{x:480},flags:{inRange:{...none,bisha:true,bishaSuper:true}},rolls:{12:.01}});
  assert.equal(cbs.boundary,"assist-followup:bishaSuper");
  const catch1=run({flags:{inRange:{...none,bisha:true}},rolls:{11:.01}});
  assert.equal(catch1.boundary,"assist-followup:catch1");
  const failedAssist=run({enemy:{x:480},flags:{inRange:{...none,bisha:true}},rolls:{11:.05}});
  assert.equal(failedAssist.boundary,"bisha");assert.equal(failedAssist.commands,null);
  for(const flags of [{ordinaryNarutoHighQiGuard:false},{ordinaryGuardTarget:false},{otherTargets:1}])
    assert.equal(run({flags}),null);
});

const hooks={stepActor:makeLocalStockStep({capabilities:{p1:["walk","ichigo-guard"],p2:["walk"]}}),
  pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts};
function signedGuard(){
  let prev,state=createLocalDuel({createActor:createLocalStockActor,mode:22});
  for(let i=0;i<32;i++){
    prev=state;state=stepLocalDuel(state,[{down:true},{}],hooks);
    if(state.animation&&state.p1.frame===756&&state.p1.defenseActive&&hasFirstIchigoGuardGrant(state.p1))return [state,prev];
  }
  throw Error("no signed F756 guard");
}
test("actual guard controller admission does not couple ordinary Qi and FZ meter; rejected context stays unsupported",()=>{
  const [state,prev]=signedGuard(),withQi={...state,p2:{...state.p2,qi:102}};
  for(const fzqi of [0,99.99,100]){
    let cursor=0;
    const controller=createStockCpuLiveNeutral({rng:()=>cursor++===11?.049:.95,narutoZhao3:true,ordinaryAssist:true,guardTarget:true});
    controller.afterWorld(withQi,prev,true,true,false,{opposingActive:false,fzqi});
    const d=controller.read().lastDecision;
    assert.equal(d?.assist?.requested,true);assert.equal(d.assist.meterReady,fzqi>=100);
    assert.deepEqual(d.supers.map(v=>[v.id,v.threshold,v.inRange]),[["bisha",10,false],["bishaUp",0,false]]);
    assert.equal(controller.next({enabled:true}).assist,true);
    controller.afterWorld(withQi,prev,true,true,false,{opposingActive:true,fzqi});
    assert.equal(controller.read().lastDecision.boundary,"additional-opposing-target");
    assert.equal(controller.next({enabled:true}).assist,undefined);
  }
  // Matching public fields alone are not the original held guard receipt;
  // nor is an additional active fighter or a stopped/assisted world.
  const noGuardReceipt={...withQi,p1:Object.fromEntries(Object.entries(withQi.p1))};
  for(const [world,unassisted] of [[noGuardReceipt,true],[withQi,false],[{...withQi,mode:21},true]]){
    const controller=createStockCpuLiveNeutral({rng:()=>.049,narutoZhao3:true,ordinaryAssist:true,guardTarget:true});
    controller.afterWorld(world,prev,true,unassisted,false,{opposingActive:false,fzqi:100});
    assert.equal(controller.read().lastDecision,null);
    assert.equal(controller.next({enabled:true}).assist,undefined);
  }
});
