import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";

const village=JSON.parse(readFileSync(new URL("../assets/liuhunjie/stage.json",import.meta.url))).geometry;
const hooks={stepActor:makeLocalStockStep({capabilities:{p1:["jump"],p2:["jump"]}}),
  pushBodies:(p1,p2)=>({p1,p2}),resolveContacts:(p1,p2)=>({p1,p2})};
test("the same real player jump lands on the selected village roof but on the city ground",()=>{
  function land(stage){
    let w=createLocalDuel({mode:40,createActor:createLocalStockActor,stage});
    for(let i=0;i<60;i++)w=stepLocalDuel(w,[{right:true},{}],hooks);
    for(let i=0;i<130;i++)w=stepLocalDuel(w,[{jump:i===2},{}],hooks);
    return w.p1;
  }
  const a=land(village),b=land(XIANSHI_STAGE);
  assert.equal(a.y,471.05);
  assert.equal(b.y,570);
});
