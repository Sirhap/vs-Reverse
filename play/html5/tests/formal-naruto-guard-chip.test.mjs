import test from "node:test";
import assert from "node:assert/strict";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {resolveLocalStockContacts,pushLocalStockBodies,localStockWorldBody} from "../core/local-duel-contact.mjs";
import {beginStockNormalJKo} from "../core/stock-normal-j-ko.mjs";
import * as narutoJ from "../core/stock-naruto-j.mjs";

function naturalArena(){
 const stepActor=makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump","ground-j1","ground-j2"],p2:["walk","jump","ground-j1","guard"]}});
 let finalSamples;
 const opts={stepActor,pushBodies:pushLocalStockBodies,resolveContacts:(a,b,ctx)=>{
  const result=resolveLocalStockContacts(a,b,ctx);
  if(result.contacts.some(c=>c.firstChip===2))finalSamples=[a,b];
  return result;
 },allowOrdinaryGroundKo:true,trackQi:true};
 let s=createLocalDuel({createActor:createLocalStockActor,mode:21,fightTime:-1});
 const act=(p1={},p2={})=>s=stepLocalDuel(s,[p1,p2],opts);
 const wait=(pred,step=()=>act(),max=240)=>{
  for(let i=0;i<max&&!pred(s);i++)step();
  assert(pred(s),JSON.stringify({tick:s.tick,p1:[s.p1.x,s.p1.frame,s.p1.active,s.p1.facing],p2:[s.p2.x,s.p2.frame,s.p2.active,s.p2.facing,s.p2.hp,s.p2.energy,s.p2.defenseActive]}));
  return s;
 };
 const neutral=()=>wait(s=>!s.freeze&&s.p1.active==="move"&&s.p2.active==="move"&&s.p1.frame===1&&s.p2.frame===1);
 const aim=()=>{
  neutral();
  if(s.p2.x>760){
   wait(s=>s.p2.x<520,()=>act({left:true},{left:true}));
   for(let i=0;i<4;i++)act();
   neutral();
  }
  if(s.p1.facing!==1||s.p2.facing!==-1)act({right:true},{left:true});
  wait(s=>s.p2.x-s.p1.x<=32,()=>act({right:true},{left:true}));
  for(let i=0;i<4;i++)act();
  neutral();
  assert(s.p2.x>s.p1.x&&s.p2.x-s.p1.x<=32);
  assert.deepEqual([s.p1.facing,s.p2.facing],[1,-1]);
 };
 const strike=(guarded,minimumEnergy=8)=>{
  aim();
  if(guarded){
   wait(s=>s.p2.active==="guard"&&s.p2.defenseActive===true&&s.p2.energy>=minimumEnergy&&!s.p2.defenseHiting,
     ()=>act({},{down:true}));
  }
  if(s.animation)act({},guarded?{down:true}:{});
  const pre=s;
  act({attack:true},guarded?{down:true}:{});
  for(let i=0;i<20&&!s.contacts.length;i++)act({},guarded?{down:true}:{});
  return {pre,hit:s};
 };
 return {strike,act,get s(){return s;},get finalSamples(){return finalSamples;}};
}
for(const [label,minimumEnergy] of [["normal guard stamina",8],["would-be broken guard",0]])test("Mode21 P2 real guarded J1 first chip at two HP dispatches one DIE: "+label,()=>{
 const arena=naturalArena();
 for(let i=0;i<24;i++){
   const {hit}=arena.strike(false);
   assert.equal(hit.contacts.length,1);assert.equal(hit.p2.hp,1000-40*(i+1));
 }
 for(let i=0;i<19;i++){
   const {pre,hit}=arena.strike(true);
   assert(pre.p2.defenseActive&&pre.p2.energy>=8);
   assert.equal(hit.contacts.length,1);
   assert.equal(hit.contacts[0].kind,"block");
   assert.equal(hit.contacts[0].chip,2);
   assert.equal(hit.p2.hp,40-2*(i+1));
 }
 assert.deepEqual([arena.s.p1.hp,arena.s.p2.hp],[1000,2]);
 const {pre,hit}=arena.strike(true,minimumEnergy);
 console.log(JSON.stringify({label,tick:pre.tick,pre:[pre.p2.hp,pre.p2.energy,pre.p2.frame,pre.p2.defenseActive],after:[hit.p2.hp,hit.p2.energy,hit.p2.alive,hit.p2.frame,hit.phase],contacts:hit.contacts.map(c=>[c.kind,c.sourceFrame,c.hpBefore,c.hpAfter,c.chip])}));
 assert.equal(hit.contacts.length,1);
 assert.equal(hit.contacts[0].kind,"ko");
 assert.deepEqual([hit.p2.hp,hit.p2.alive,hit.p2.frame,hit.phase,hit.ko.result.winner],[0,false,1033,"ko-result",1]);
 assert.equal(hit.contacts[0].firstChip,2);assert.equal(hit.contacts[0].hpLost,2);assert.equal(hit.contacts[0].rawDamage,40);
 assert.equal(hit.contacts[0].breakFx,undefined);assert.equal(hit.contacts[0].guardFx,undefined);
 assert.equal(hit.p2.energy,hit.contacts[0].energyBefore);assert(hit.p2.energy>=pre.p2.energy);
 assert(label==="would-be broken guard"?hit.p2.energy<8:hit.p2.energy>=8);
 assert(Math.abs(hit.p1.qi-pre.p1.qi-6.8)<1e-7||hit.p1.qi===300);
 assert(Math.abs(hit.p2.qi-pre.p2.qi-3.2)<1e-7||hit.p2.qi===300);
 // Re-enter the exact real signed snapshots only to check certificate
 // validation; fabricated/mutated records are negative component probes.
 const source=(a,seat)=>({...a,seat,fighterId:a.id,actorSymbol:seat===1?642:737,
  body:localStockWorldBody(a),powerRate:1,defenseRate:1,flatDefense:0,allowLoseHP:true,
  hpMax:a.hpMax??1000,hitGap:a.hitGap??0,canBeHit:(a.hitGap??0)===0&&a.canBeHit!==false,
  defending:a.active==="guard",steel:false,hurtOverride:false});
 assert.equal(arena.finalSamples.length,2);
 const [attacker,victim]=arena.finalSamples.map((a,i)=>source(a,i+1));
 const receipt=hit.contacts[0];
 const input={mode:21,attacker,victim,hit:receipt,autoEndRoundAble:true,endLocked:false,
  isTimerOver:false,dieDispatched:true,singleOpposingNormalContact:true,allowLoseHPBefore:true};
 assert.equal(beginStockNormalJKo(input)?.result.winner,1);
 for(const changed of [
  {mode:22}, {attacker:{...attacker,x:attacker.x-200}},
  {victim:{...victim,cachedBodyFrame:null}},
  {victim:{...victim,energy:victim.energy+1}},
  {hit:{...receipt,firstChip:undefined}},
  {hit:{...receipt,firstChip:3}},
  {hit:{...receipt,hitRect:{...receipt.hitRect,width:receipt.hitRect.width+.001}}},
  {hit:{...receipt,reason:"rear"}},
  {endLocked:true}
 ])assert.equal(beginStockNormalJKo({...input,...changed}),null);

});
