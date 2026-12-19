import test from "node:test";
import assert from "node:assert/strict";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "../core/local-duel-contact.mjs";
import {createStockCpuOpeningTrial,readOriginalNarutoNeutralRange} from "../core/stock-cpu-opening-trial.mjs";
import * as narutoJ from "../core/stock-naruto-j.mjs";
const rules={cpuP2CatchVerified:true,stepActor:makeLocalStockStep({
  narutoJ,capabilities:{p1:["walk","ground-j1"],p2:["walk","ground-j1","guard"]}}),
  pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts};

test("first-form Naruto AImain F2 regular attack uses the original source width and root registration",()=>{
  const r=readOriginalNarutoNeutralRange("attack");
  const expect={x:2.75,y:((-268)*(65582/65536)-478)/20,
    width:(32920/65536)*1319/20,height:(32142/65536)*810*(65582/65536)/20};
  for(const key of Object.keys(expect))assert(Math.abs(expect[key]-r[key])<1e-12,key);
  assert.equal(readOriginalNarutoNeutralRange("undefined-action"),null);
});

test("fixed-level opening trial supplies old command first, then walks and lands a real Naruto F132",()=>{
  let b=createLocalDuel({createActor:createLocalStockActor}),firstDecision=null,previousMovement=null,hit;
  const cpu=createStockCpuOpeningTrial();
  for(let i=0;i<100;i++){
    const old=b; b=stepLocalDuel(b,[{right:i<5},cpu.next({enabled:i>=4})],{...rules,starting:i<4});
    cpu.afterWorld(b,old,i>=4);
    const r=cpu.read();
    if(!firstDecision&&r.decision)firstDecision={record:r.decision,world:b.outerTick,sameX:b.p2.x===old.p2.x};
    if(!previousMovement&&old.p2.x>b.p2.x)previousMovement={world:b.outerTick,delta:b.p2.x-old.p2.x};
    if(b.contacts.length){hit=b.contacts[0];break;}
  }
  assert(firstDecision.sameX&&firstDecision.record.commands.left);
  assert(previousMovement.world>=firstDecision.world+2&&Math.abs(previousMovement.delta+4)<1e-8);
  assert.equal(cpu.read().phase,"complete");
  assert.deepEqual([hit.attacker,hit.target,hit.sourceFrame,hit.rawDamage,b.p1.hp],["p2","p1",132,20,980]);
});
