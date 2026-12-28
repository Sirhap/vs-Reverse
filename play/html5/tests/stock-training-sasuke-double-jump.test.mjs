import assert from "node:assert/strict";
import test from "node:test";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "../core/local-duel-contact.mjs";

test("only the normal Sasuke P2 training bridge spends the second jump",()=>{
 const move=makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:["walk","jump"]}});
 for(const [mode,permit,id,count] of [[40,true,"sasuke",2],[40,false,"sasuke",1],[22,true,"sasuke",1],[40,true,"naruto",1]]){
  let state=createLocalDuel({mode,fightTime:-1,createActor:(stock,p)=>createLocalStockActor(p.slot==="p2"?id:stock,p)});
  const events=[];let apex=Infinity;
  for(let t=0;t<200;t++){
   state=stepLocalDuel(state,[{},{jump:true}],{pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,stepActor:(a,b,i,c)=>move(a,b,i,{...c,sasukeAirJump:permit})});
   const e=state.p2.move.evidence;if(e.tick===state.tick&&["launch","air-launch","land"].includes(e.event))events.push(e.event);
   apex=Math.min(apex,state.p2.y);
  }
  assert.deepEqual(events,count===2?["launch","air-launch","land"]:["launch","land"]);
  if(count===2)assert(apex<350);
  assert.equal(state.p2.frame,1);
 }
});


test("the #602 P2 training bridge uses its own 35/40/45/50/55 frames and exactly two jumps",()=>{
 const move=makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:["walk","jump"]}});
 for(const [mode,permit,id,count] of [[40,true,"sasuke_xz",2],[40,false,"sasuke_xz",1],[22,true,"sasuke_xz",1],[40,true,"sasuke",1]]){
  let state=createLocalDuel({mode,fightTime:-1,createActor:(stock,p)=>createLocalStockActor(p.slot==="p2"?id:stock,p)});
  const events=[],frames=new Set();let apex=Infinity;
  for(let t=0;t<200;t++){
   state=stepLocalDuel(state,[{},{jump:true}],{pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,stepActor:(a,b,i,c)=>move(a,b,i,{...c,sasukeXzAirJump:permit})});
   const e=state.p2.move.evidence;if(e.tick===state.tick&&["launch","air-launch","land"].includes(e.event))events.push(e.event);
   apex=Math.min(apex,state.p2.y);frames.add(state.p2.frame);
  }
  assert.deepEqual(events,count===2?["launch","air-launch","land"]:["launch","land"]);
  if(count===2){assert(apex<350);for(const f of [35,40,45,56,1])assert(frames.has(f),"missing "+f+" "+[...frames]);}
  assert.equal(state.p2.frame,1);
 }
});
