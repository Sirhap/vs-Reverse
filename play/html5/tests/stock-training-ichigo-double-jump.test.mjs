import test from "node:test";
import assert from "node:assert/strict";
import {makeLocalStockStep,createLocalStockActor} from "../core/local-duel-actors.mjs";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "../core/local-duel-contact.mjs";
import * as narutoJ from "../core/stock-naruto-j.mjs";

test("P1 signed-air route enables only the original training two-jump budget; unsupplied/media-other-mode stays single",()=>{
  const stepActor=makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1"]}});
  const hooks={stepActor,pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts};
  for(const [mode,ichigoAirJump,expected] of [[40,true,2],[40,false,1],[22,true,1]]){
    let state=createLocalDuel({createActor:createLocalStockActor,mode,fightTime:-1});
    const cues={p1:[],p2:[]};let minY=570;
    for(let i=0;i<180;i++){
      state=stepLocalDuel(state,[{jump:true},{jump:true}],{...hooks,ichigoAirJump});
      minY=Math.min(minY,state.p1.y);
      for(const seat of ["p1","p2"]){
        const e=state[seat].move.evidence;
        if(e.tick===state.tick&&["launch","air-launch","land"].includes(e.event))
          cues[seat].push([e.event,e.jumpTimes]);
      }
    }
    assert.deepEqual(cues.p1,expected===2?[["launch",1],["air-launch",0],["land",2]]:[["launch",1],["land",2]]);
    assert.deepEqual(cues.p2,[["launch",1],["land",2]]);
    assert.equal(state.p1.frame,1);
    assert.equal(state.p1.y,570);
    assert(expected===2?570-minY>220:Math.abs(570-minY-116.25)<.01);
  }
});
