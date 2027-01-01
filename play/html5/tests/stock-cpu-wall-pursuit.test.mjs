import test from "node:test";
import assert from "node:assert/strict";
import {createStockCpuLiveNeutral} from "../core/stock-cpu-live-neutral.mjs";
import {traceStockLevel6Neutral} from "../core/stock-level6-neutral.mjs";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "../core/local-duel-contact.mjs";
import * as narutoJ from "../core/stock-naruto-j.mjs";

const hooks={stepActor:makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1","guard"]}}),
  pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,cpuP2CatchVerified:true};
const empty={left:false,right:false,attack:false};
function runRetreat(direction){
  const cpu=createStockCpuLiveNeutral({rng:()=>.95,narutoZhao3:true,ordinaryGroundDash:true,groundedJump:true,meleeEvidence:true});
  let state=createLocalDuel({createActor:createLocalStockActor,mode:22});
  const walls=[],hits=[];let postHit=null; const key=direction===1?"right":"left";
  const onWall=()=>state.p1.isTouchSide&&state.p1.facing===direction&&state.p2.facing===direction&&
    state.p1.pose==="walk"&&state.p2.actionState===0&&state.p1.grounded&&state.p2.grounded&&
    state.p1.y===570&&state.p2.y===570&&Math.sign(state.p1.x-state.p2.x)===direction;
  function route(input){
    const previous=state,keys=cpu.next({enabled:true,round:state.clock.snapshot().round});
    state=stepLocalDuel(state,[input,keys],hooks);cpu.afterWorld(state,previous,true);
    const d=cpu.read(),contact=state.contacts.find(hit=>hit.attacker==="p2"&&hit.target==="p1");
    if(onWall())walls.push({tick:state.tick,p1:state.p1.x,p2:state.p2.x,gap:Math.abs(state.p1.x-state.p2.x),
      animation:state.animation,wall:[state.p1.isTouchSide,state.p2.isTouchSide],phase:d.phase,used:keys,
      ...(d.lastDecision?.tick===state.outerTick?{decision:d.lastDecision}:{}),hp:state.p1.hp});
    if(contact&&walls.length){
      hits.push({tick:state.tick,contact,hp:state.p1.hp,frozen:state.freeze});
      postHit=cpu.next({enabled:true,round:state.clock.snapshot().round});
    }
  }
  // Cross in the ordinary world using real directional K, no actor/spawn writes.
  if(direction===1){
    for(let i=0;i<70&&state.p2.x-state.p1.x>85;i++)route({right:true});
    for(let i=0;i<4;i++)route({right:true,jump:true});
  }
  for(let i=0;i<320;i++){
    route({[key]:true});
    if(hits.length)break;
  }
  return {key,state,walls,hits,postHit};
}
for(const direction of [-1,1])test("retained physical retreat onto real wall still naturally admits ordinary CPU pursuit: "+direction,()=>{
  const {key,state,walls,hits,postHit}=runRetreat(direction);
  assert(walls.length>=5,"real map-side clamp and same-facing grounded pair");
  const first=walls[0],qualified=walls.filter(r=>r.animation&&r.decision?.commands?.[key]&&r.decision.dash?.threshold===0);
  console.log(JSON.stringify({direction,first,near:qualified.filter(r=>r.gap<=50).slice(0,3),
    resumed:qualified.slice(0,6),last: walls.at(-1),hit:hits[0]&&{tick:hits[0].tick,hp:hits[0].hp,id:hits[0].contact.id,type:hits[0].contact.hitType},postHit}));
  assert(first.gap>40,"wall reached before normal melee keep");
  assert(qualified.length>=3,"CPU source AI must continue sampling lawful same-facing pursuit after actual wall contact");
  assert(qualified.some(r=>direction*(r.p2-first.p2)>20),"CPU really closes distance after player touches wall");
  assert(qualified.every(r=>r.decision.dash.passed===false&&!r.decision.commands.dash));
  assert(walls.every(r=>r.wall[0]&&r.p1<=1000&&r.p1>=0&&r.p2>=0&&r.p2<=1000));
  assert(qualified.some(r=>r.gap<=50),"approach continues into original melee range");
  assert(hits.length,"existing signed ordinary J contact is admitted at real wall approach");
  assert.equal(hits[0].contact.id,"k1");assert.equal(hits[0].contact.hitType,2);
  assert.equal(hits[0].hp,980);assert.deepEqual(postHit,empty,"real freeze/hurt must clear later CPU commands");
});
test("original same-facing fallback at 40 and strict opposite-facing stop are unchanged",()=>{
 const fields=["attack","skill1","skill2","zhao1","zhao2","zhao3"];
 const fixture={level:6,otherTargets:0,defenseWasHeld:false,targetCanBeHit:true,exactAuthoredGeometry:true,
   inRange:Object.fromEntries(fields.map(k=>[k,false])),breaksDefense:{skill1:true,skill2:false,zhao1:false,zhao2:false,zhao3:false},
   ordinarySameFacingTarget:true,ordinaryGroundDash:true};
 for(const direction of [-1,1]){
  const key=direction===1?"right":"left",x=direction===1?950:50;
  const cpu={pose:"idle",state:0,alive:true,inAir:false,x,y:570,facing:direction,energy:100,qi:0};
  for(const gap of [39.999,40,40.001]){
   const target={pose:"walk",state:0,alive:true,inAir:false,x:x+direction*gap,y:570,facing:direction};
   const choose=t=>traceStockLevel6Neutral({cpu,target:t,moveFrame:60,fixture,rng:()=>.95});
   const same=choose(target),opp=choose({...target,facing:-direction});
   assert.equal(same.commands[key],true);assert.equal(same.nextMoveFrame,gap<=40?60:0);
   assert.equal(opp.commands[key],gap>40);
   assert.equal(same.draws[0].threshold,0);assert.equal(opp.draws[0].threshold,0);
  }
 }
});
