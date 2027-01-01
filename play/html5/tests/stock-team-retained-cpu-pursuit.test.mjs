import test from "node:test";
import assert from "node:assert/strict";
import {traceStockLevel6Neutral} from "../core/stock-level6-neutral.mjs";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";

// Source-kernel fixture only: identity symbols represent separate seat-2 owner
// instances here, never a signed runtime receipt. Mode12 actual KO/intro is
// independently checked in the real player-naruto-loss browser route.
const api=await import("../core/stock-team-cpu-pursuit.mjs").catch(()=>null);
const actor=(id,key,identity,x,facing)=>({...createLocalStockActor(id,{x,y:570,facing,slot:"p2"}),teamActorKey:key,teamActorIdentity:identity,qi:0});
const owner=actor("ichigo","p2_ichigo",Symbol("ichigo"),430,-1);
const target=(id,x)=>({id,state:0,pose:"idle",alive:true,inAir:false,x,y:570,facing:1});
const keys=["attack","skill1","skill2","zhao1","zhao2","zhao3"];
const fixture={level:6,otherTargets:0,defenseWasHeld:false,targetCanBeHit:true,exactAuthoredGeometry:true,
 inRange:Object.fromEntries(keys.map(k=>[k,false])),breaksDefense:Object.fromEntries(keys.map(k=>[k,k==="skill1"]))};
const trace=(a,t,moveFrame)=>traceStockLevel6Neutral({cpu:{...a,state:a.actionState,inAir:a.inAir===true},target:t,moveFrame,fixture,rng:()=>.95});

test("retained source P2 pursuit follows owner identity, not a replacement P1 target",()=>{
 assert(api,"source pursuit lifecycle is missing");
 const {createStockTeamCpuPursuit,readStockTeamCpuPursuit,advanceStockTeamCpuPursuit}=api;
 const old=createStockTeamCpuPursuit(owner);
 assert.equal(readStockTeamCpuPursuit(old,owner),0);
 const stopped=trace(owner,target("naruto",400),readStockTeamCpuPursuit(old,owner));
 assert(stopped);assert.equal(stopped.nextMoveFrame,60);assert(!stopped.draws.some(d=>d.id==="move"));
 assert(advanceStockTeamCpuPursuit(old,owner,stopped));
 const retained={...owner,x:650}; // original round reset changes spatial state, not seat identity
 const rebound=createStockTeamCpuPursuit(retained,old);
 assert.notEqual(rebound,old);assert.equal(readStockTeamCpuPursuit(rebound,retained),60);
 assert.equal(readStockTeamCpuPursuit(old,owner),null);assert.equal(advanceStockTeamCpuPursuit(old,owner,stopped),false);
 const next=trace(retained,target("lee",400),readStockTeamCpuPursuit(rebound,retained));
 assert(next.draws.some(d=>d.id==="move"&&d.threshold===10));assert.equal(next.draws.length,15);
 assert(advanceStockTeamCpuPursuit(rebound,retained,next));assert.equal(readStockTeamCpuPursuit(rebound,retained),0);
});
test("new P2 starts fresh even when role ID matches; foreign/copy receipts cannot advance the old pursuit",()=>{
 assert(api);
 const {createStockTeamCpuPursuit,readStockTeamCpuPursuit,advanceStockTeamCpuPursuit}=api;
 const stopped=trace(owner,target("naruto",400),0);
 for(const foreign of [actor("naruto","p2_naruto",Symbol("naruto"),650,-1),
   actor("ichigo","p2_ichigo",Symbol("different ichigo"),650,-1)]){
   const old=createStockTeamCpuPursuit(owner);assert(advanceStockTeamCpuPursuit(old,owner,stopped));
   assert.equal(readStockTeamCpuPursuit({...old},owner),null);
   assert.equal(advanceStockTeamCpuPursuit(old,owner,{nextMoveFrame:61}),false);
   assert.equal(createStockTeamCpuPursuit({...owner,slot:"p1"},old),null);
   const fresh=createStockTeamCpuPursuit(foreign,old);
   assert.notEqual(fresh,old);assert.equal(readStockTeamCpuPursuit(fresh,foreign),0);
   assert.equal(readStockTeamCpuPursuit(old,foreign),null);
   assert.equal(advanceStockTeamCpuPursuit(old,foreign,stopped),false);
   assert.equal(readStockTeamCpuPursuit(old,owner),null);
   const first=trace(foreign,target("lee",400),readStockTeamCpuPursuit(fresh,foreign));
   assert.equal(first.draws.length,14);assert(!first.draws.some(d=>d.id==="move"));
 }
});
