import test from "node:test";
import assert from "node:assert/strict";
import {startCpuNarutoZhao3,stepCpuNarutoZhao3} from "../core/stock-cpu-naruto-zhao3.mjs";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
const spawn=(facing=-1,qi=0)=>({...createLocalStockActor("naruto",{x:550,y:570,facing,slot:"p2"}),qi});
const cpuInput=Object.freeze({zhao3:true});
test("unstopped Mode22 CPU 招3 pays no up-front qi, charges once and cannot repeat sounds while frozen",()=>{
  let s=startCpuNarutoZhao3(spawn(-1,298),cpuInput,{mode:22,actionEnabled:true});
  assert.deepEqual([s.frame,s.qi,s.actionState],[490,298,11]);
  const audio=[],rows=[];
  for(let t=1;t<=180&&s.phase!=="idle";t++){
    s=stepCpuNarutoZhao3(s,{worldRan:true,animation:t%2===0});
    rows.push(s);if(s.soundId)audio.push([s.frame,s.soundId]);
    if(s.frame===494&&s.soundId){const held=stepCpuNarutoZhao3(s,{worldRan:false,animation:true});
      assert.deepEqual([held.frame,held.x,held.y,held.soundId,held.qi],[494,s.x,s.y,null,300]);s=held;}
  }
  assert.deepEqual(audio,[[494,84],[495,58],[503,84],[505,115]]);
  const at=f=>rows.find(r=>r.frame===f);
  assert.deepEqual([at(491).steel,at(495).steel,at(496).steel,at(496).vecX,at(496).vecY],[true,true,false,-16,-19.2]);
  const launch=rows[rows.indexOf(at(496))+1];
  assert.deepEqual([launch.x,launch.y,launch.inAir],[542,560.4,true]);
  assert(rows.some(r=>r.frame===69&&r.inAir));assert(rows.some(r=>r.frame===74&&!r.inAir));
  assert.deepEqual([s.frame,s.y,s.inAir,s.qi,s.phase],[1,570,false,300,"idle"]);
});
test("wrong mode, seat, grounded state or missing AI command cannot launch; mirrors displacement",()=>{
  for(const [a,c,ctx] of [[spawn(),cpuInput,{mode:40,actionEnabled:true}],
    [{...spawn(),slot:"p1"},cpuInput,{mode:22,actionEnabled:true}],
    [{...spawn(),inAir:true},cpuInput,{mode:22,actionEnabled:true}],
    [spawn(),{attack:true},{mode:22,actionEnabled:true}],[spawn(),cpuInput,{mode:22,actionEnabled:false}]]){
    assert.equal(startCpuNarutoZhao3(a,c,ctx),null);
  }
  let s=startCpuNarutoZhao3(spawn(1),cpuInput,{mode:22,actionEnabled:true});
  for(let i=0;i<6;i++)s=stepCpuNarutoZhao3(s,{worldRan:true,animation:true});
  assert.deepEqual([s.frame,s.vecX,s.vecY,s.qi],[496,16,-19.2,5]);
});

import {createStockCpuLiveNeutral} from "../core/stock-cpu-live-neutral.mjs";
test("a natural neutral #737 decision consumes a qualified 招3 once, never through disable, hurt or round switch",()=>{
  const makeActor=(id,x,slot,facing)=>({...createLocalStockActor(id,{x,y:570,facing,slot}),renderX:x,qi:0});
  const state={mode:22,tick:1,outerTick:1,phase:"battle",animation:true,freeze:0,contacts:[],
    p1:makeActor("ichigo",476,"p1",1),p2:makeActor("naruto",550,"p2",-1)};
  let i=0;
  const cpu=createStockCpuLiveNeutral({narutoZhao3:true,rng:()=>i++===6?0:.99});
  const decision=()=>{i=0;cpu.afterWorld(state,{...state,tick:0},true);};
  decision();assert.equal(cpu.next({enabled:true,round:1}).zhao3,true);
  cpu.afterWorld({...state,tick:2,p2:{...state.p2,actionState:21,active:"hurt"}},state,true);
  assert.equal(cpu.next({enabled:true,round:1}).zhao3,undefined);
  decision();assert.equal(cpu.next({enabled:false,round:1}).zhao3,undefined);
  decision();assert.equal(cpu.next({enabled:true,round:2}).zhao3,undefined);
});
test("early frontal J pressure: surviving source 招3 precedes 招2, 招1 and defense; earlier skill/catch still block",()=>{
 const make=(id,x,slot,facing)=>({...createLocalStockActor(id,{x,y:570,facing,slot}),renderX:x,qi:0});
 const p1={...make("ichigo",480,"p1",1),active:"attack",pose:"attack",actionState:10,actionLabel:"砍1",frame:127,cachedBodyFrame:127};
 const p2=make("naruto",545,"p2",-1);
 function decide(rolls,override={},context={opposingActive:false}){
   const s={mode:22,tick:1,outerTick:1,phase:"battle",animation:true,freeze:0,contacts:[],p1,p2,...override};
   let i=0;const c=createStockCpuLiveNeutral({narutoZhao3:true,guardTarget:true,rng:()=>rolls[i++]??.95});
   c.afterWorld(s,{...s,tick:0},true,true,false,context);
   return c.read().lastDecision;
 }
 const rolls=[.95,.95,.95,.95,0,0,0,.95,.95,.95,.95,.95,.95,.1];
 const positive=decide(rolls);
 assert.equal(positive.commands.zhao3,true);assert.equal(positive.commands.down,undefined);
 assert.equal(positive.pressure.draws.find(v=>v.id==="zhao3").threshold,2);
 assert.equal(positive.pressure.draws.find(v=>v.id==="zhao3").passed,true);
 const defenseOnly=Array(14).fill(.95);defenseOnly[13]=.1;
 const withheld=decide(defenseOnly);
 assert.equal(withheld.boundary,"defense");assert.equal(withheld.commands.down,undefined);
 assert(withheld.pressure.draws.find(v=>v.id==="defense-start").passed);
 const missed=Array(14).fill(.95);assert.equal(decide(missed).commands.zhao3,undefined);
 const earlier=rolls.slice();earlier[3]=0;
 assert.equal(decide(earlier).commands.zhao3,undefined);
 const edge=rolls.slice();edge[6]=.2;assert.equal(decide(edge).commands.zhao3,undefined);
 assert.equal(decide(rolls,{}, {opposingActive:true})?.commands.zhao3,undefined);
 assert.equal(decide(rolls,{p1:{...p1,hp:80}})?.commands.zhao3,undefined);
 assert.equal(decide(rolls,{p1:{...p1,frame:130,cachedBodyFrame:130}})?.commands.zhao3,undefined);
 const catchRoll=rolls.slice();catchRoll[7]=0;
 assert.equal(decide(catchRoll,{p2:{...p2,x:525,renderX:525}}).commands.zhao3,undefined);
});
