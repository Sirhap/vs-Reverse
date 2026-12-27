import assert from "node:assert/strict";
import test from "node:test";
import {createLocalStockActor, makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
const camera={zoom:1,targetRect:{x:0,y:0,width:1000,height:600}};
function harness({enabled=true,mode=40}={}){
 const step=makeLocalStockStep({capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump"]}});
 let p1=createLocalStockActor("ichigo",{slot:"p1",x:370,y:570,facing:1}),tick=0;
 const p2=createLocalStockActor("naruto",{slot:"p2",x:650,y:570,facing:-1});
 const go=(sample={})=>{++tick;p1=step(p1,p2,sample,{tick,animation:tick%2===0,mode,ichigoAirJ:enabled,ichigoAirJump:enabled,actionEnabled:true,stage:XIANSHI_STAGE,camera});return p1;};
 return {go,current:()=>p1};
}
test("original touchFloor attack grant waits through F75 then admits normal J before F79 idle",()=>{
 const h=harness();h.go({jump:true});
 while(h.current().move.jumpState?.phase!=="landing"&&h.current().move.evidence.tick<150)h.go();
 assert([74,75].includes(h.current().frame));
 while(h.current().frame!==76&&h.current().move.evidence.tick<160){h.go({attack:true});assert.notEqual(h.current().attackEvent,127);}
 assert.equal(h.current().move.jumpState.landingAttackGranted,true);
 const n=h.go({attack:true});assert.equal(n.attackEvent,127);
 assert.equal(n.actionState,10);assert.equal(n.airJSpent,false);
});
test("landing grants only the ordinary J; disabled role, wrong mode and directional veto stay closed",()=>{
 for(const [opts,input] of [
  [{enabled:false},{attack:true}],
  [{mode:22},{attack:true}],
  [{},{attack:true,up:true}],
  [{},{attack:true,down:true}],
  [{},{attack:true,jump:true}],
  [{},{skill:true}],
 ]){
  const h=harness(opts);h.go({jump:true});
  while(h.current().frame!==76&&h.current().move.evidence.tick<160)h.go();
  assert.equal(h.current().frame,76);
  const out=h.go(input);assert.notEqual(out.attackEvent,127);
  assert.equal(out.active,"move");
 }
});
