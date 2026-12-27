import test from "node:test";
import assert from "node:assert/strict";
import {makeLocalStockStep,createLocalStockActor} from "../core/local-duel-actors.mjs";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
const stepActor=makeLocalStockStep({capabilities:{p1:["jump","walk"],p2:["jump","walk"]}});
for(const [id,mode,signed,second] of [["renji",40,true,true],["renji",40,false,false],["renji",12,true,false],["chad",40,true,true],["chad",40,false,false],["chad",12,true,false],["kakashi",40,true,false]]){
 test(`shared jump media and ordinary scope only: ${id}/${mode}/${signed}`,()=>{
  let s=createLocalDuel({createActor:(name,p)=>createLocalStockActor(p.slot==="p2"?id:name,p),mode,fightTime:-1}),events=[];
  for(let i=0;i<160;i++){s=stepLocalDuel(s,[{}, {jump:true}],{stepActor,pushBodies:(p1,p2)=>({p1,p2}),resolveContacts:(p1,p2)=>({p1,p2}),narutoAirJump:signed});
   const e=s.p2.move.evidence;if(e.event)events.push([e.event,e.jumpTimes]);}
  assert.deepEqual(events.filter(x=>["launch","air-launch","land"].includes(x[0])),second?[["launch",1],["air-launch",0],["land",2]]:[["launch",1],["land",2]]);assert.equal(s.p2.y,570);
 });
}
