// Source-world regression: the source RNG for this test is fixed, not a natural browser sample.
// Spend no artificial Qi and do not replace either actor, positions, clock, or HP.
import assert from "node:assert/strict";
import test from "node:test";
import {createStockCpuLiveNeutral} from "../core/stock-cpu-live-neutral.mjs";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "../core/local-duel-contact.mjs";
import * as narutoJ from "../core/stock-naruto-j.mjs";

test("naturally earned first 100 Qi must not disable signed ground CPU decisions",()=>{
  const hooks={stepActor:makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1","guard"]}}),
    pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,cpuP2CatchVerified:true,trackQi:true};
  const cpu=createStockCpuLiveNeutral({rng:()=>.95,narutoZhao3:true,ordinaryGroundDash:true,groundedJump:true,meleeEvidence:true});
  let world=createLocalDuel({createActor:createLocalStockActor,mode:22});
  let crossing=null,lowHit=0,highDecision=null,highHit=null,neutralWindows=0;
  // 0.95 rejects optional special draws; Level 6 ordinary ground J threshold is 10/10.
  // Reenter legal spacing after each real knockback without forcing either actor's position.
  for(let i=0;i<3500&&world.phase==="battle"&&!highHit;i++){
    const previous=world,dx=previous.p2.x-previous.p1.x;
    const toward=Math.abs(dx)>30||previous.p1.facing!==Math.sign(dx);
    const key=toward&&["idle","walk"].includes(previous.p1.pose)?{[dx>0?"right":"left"]:true}:{};
    const cpuKey=cpu.next({enabled:true,round:world.clock.snapshot().round});
    world=stepLocalDuel(previous,[key,cpuKey],hooks);
    cpu.afterWorld(world,previous,true,true,false,{opposingActive:false,fzqi:100});
    const decision=cpu.read().lastDecision;
    const hit=world.contacts.find(c=>c.attacker==="p2"&&c.target==="p1"&&c.id==="k1");
    if(hit&&(previous.p2.qi??0)<100){lowHit++;if(world.p2.qi>=100)crossing={tick:world.outerTick,before:previous.p2.qi,after:world.p2.qi,p1hp:world.p1.hp};}
    if(crossing&&world.outerTick>crossing.tick){
      if(world.animation&&world.p1.actionState===0&&world.p2.actionState===0&&world.p2.qi>=100)neutralWindows++;
      if(world.p2.qi>=100&&decision?.tick===world.outerTick&&decision.commands?.attack&&!highDecision)
        highDecision={tick:world.outerTick,qi:world.p2.qi};
      if(hit&&highDecision&&world.outerTick>highDecision.tick)highHit={tick:world.outerTick,frame:hit.sourceFrame,hp:world.p1.hp};
    }
    if(crossing&&!highDecision&&world.outerTick-crossing.tick>180)break;
  }
  console.log(JSON.stringify({lowHit,crossing,neutralWindows,highDecision,highHit}));
  assert.equal(lowHit,30,"30 actual 20-damage J1 hits pay 3.4 Qi apiece");
  assert(crossing&&crossing.before<100&&crossing.after>=100&&crossing.p1hp===400);
  assert(highDecision,"at >=100 Qi, passing an ordinary J while optional supers fail must still reach the fighter");
  assert(highHit&&highHit.hp===380,"the next signed J must execute and cause real contact");
});
