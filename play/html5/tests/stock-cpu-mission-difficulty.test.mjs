import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import * as mission from "../core/stock-arcade-mission.mjs";
import {loadStockCpuLevel,saveStockCpuLevel} from "../core/stock-cpu-level-pref.mjs";
import {traceStockLevel6Neutral} from "../core/stock-level6-neutral.mjs";
import {createStockCpuLiveNeutral} from "../core/stock-cpu-live-neutral.mjs";
const {decodeOriginalArcadeMission,createStockSingleArcade,noteStockArcadeResult,advanceStockArcadeStage,chooseStockArcadeContinue,resumeStockArcadeSelection}=mission;
const catalog=await decodeOriginalArcadeMission(await readFile(new URL("../assets/stock-arcade/mission.json",import.meta.url)));
const first={comicType:0,p1:"ichigo",assist:"kon",aiLevel:2,keyMode:1};
const keys=["attack","skill1","skill2","zhao1","zhao2","zhao3"];
const cpu={id:"naruto",state:0,pose:"idle",alive:true,inAir:false,x:650,y:570,facing:-1,energy:100,qi:0};
const target={id:"ichigo",state:0,pose:"idle",alive:true,inAir:false,x:400,y:570,facing:1};
const f=level=>({level,ordinaryInheritedDifficulty:true,otherTargets:0,defenseWasHeld:false,targetCanBeHit:true,exactAuthoredGeometry:true,
 inRange:Object.fromEntries(keys.map(k=>[k,false])),breaksDefense:{skill1:true,skill2:false,zhao1:false,zhao2:false,zhao3:false},ordinaryGroundDash:true});
const trace=(level,options={})=>traceStockLevel6Neutral({cpu,target,moveFrame:60,rng:()=>.95,fixture:f(level),...options});
const draw=(d,id)=>d.draws.find(x=>x.id===id);
const cpuRead=level=>createStockCpuLiveNeutral({level}).read().sourceLevel;
test("memory-only original singleton defaults 6, config applies only upon signed Arcade initialization and re-initialization",()=>{
 const stored=new Map(),storage=()=>({getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)});
 assert.equal(mission.readStockMissionCpuLevel?.(),6);
 assert.equal(loadStockCpuLevel(storage),1);
 assert(saveStockCpuLevel(storage,2));assert.equal(mission.readStockMissionCpuLevel(),6);
 const before=createStockCpuLiveNeutral({level:mission.readStockMissionCpuLevel()});
 const run=createStockSingleArcade(catalog,first,()=>0);
 assert.equal(mission.readStockMissionCpuLevel(),2);
 assert.equal(cpuRead(mission.readStockMissionCpuLevel()),2);
 assert.equal(before.read().sourceLevel,6);
 assert(saveStockCpuLevel(storage,5));assert.equal(mission.readStockMissionCpuLevel(),2);
 assert.throws(()=>createStockSingleArcade({...catalog},first,()=>0));
 assert.throws(()=>createStockSingleArcade(catalog,{...first,aiLevel:6},()=>1));
 assert.equal(mission.readStockMissionCpuLevel(),2);
 const result=noteStockArcadeResult(run,{winner:1});assert.equal(mission.readStockMissionCpuLevel(),2);
 const next=advanceStockArcadeStage(result,{aiLevel:5},()=>.5);assert.equal(mission.readStockMissionCpuLevel(),5);
 const retry=chooseStockArcadeContinue(noteStockArcadeResult(next,{winner:2}),true);
 assert.equal(mission.readStockMissionCpuLevel(),5);
 resumeStockArcadeSelection(retry,{...first,aiLevel:1},()=>0);assert.equal(mission.readStockMissionCpuLevel(),1);
});
test("ordinary source tables sample inherited columns with same RNG order and exact cutoffs",()=>{
 const decisions=[1,2,3,4,5,6].map(level=>trace(level));
 assert(decisions.every(Boolean));
 for(const [id,expected] of [
  ["dash",[.5,1,2,5,7,9]],["attack",[.5,1,4,6,8,10]],["skill1",[0,.2,.5,2,1,0]],
  ["skill2",[.1,.5,1,3,2,.2]],["catch1",[0,.5,1,0,0,0]],["assist",[0,.02,.05,.05,0,0]],
  ["move",[3,5,7,8,9,10]],["jump",[.01,0,0,0,0,0]],["jumpDown",[.01,0,0,0,0,0]],["downJump",[0,0,.2,1,3,5]]
 ]) assert.deepEqual(decisions.map(d=>draw(d,id).threshold),expected,id);
 const r=()=>{let n=0;return ()=>n++===0?.0999:.95;};
 assert.equal(trace(2,{rng:r()}).commands.dash,true);
 assert.equal(draw(trace(2,{rng:()=>.1}),"dash").passed,false);
 assert.equal(draw(trace(4,{cpu:{...cpu,energy:39}}),"dash").threshold,.5);
 assert.equal(draw(trace(4,{cpu:{...cpu,x:580,energy:39}}),"dash").threshold,0);
 assert.equal(draw(trace(4,{cpu:{...cpu,x:580}}),"dash").threshold,.1);
 assert.equal(trace(0),null);assert.equal(trace(7),null);
 assert.equal(trace(5,{fixture:{...f(5),ordinaryInheritedDifficulty:false}}),null);
 assert.equal(trace(5,{cpu:{...cpu,id:"sasuke"}}),null);
});
test("lower-level nonzero neutral aid and earlier unconsumed skills are explicit boundaries, never fake J/dash",()=>{
 const rolls=Array(15).fill(.95),level=2,fixture={...f(level),inRange:{...f(level).inRange,attack:true}};
 rolls[0]=.05;rolls[1]=.05;rolls[9]=.001;
 const aid=trace(level,{rng:undefined,tape:rolls,fixture});
 assert.equal(draw(aid,"assist").passed,true);assert.equal(aid.boundary,"assist");assert.equal(aid.commands,null);
 rolls[9]=.002;rolls[2]=.01;fixture.inRange.skill1=true;
 const skill=trace(level,{rng:undefined,tape:rolls,fixture});
 assert.equal(skill.boundary,"skill1");assert.equal(skill.commands,null);
 rolls[2]=.95;
 const j=trace(level,{rng:undefined,tape:rolls,fixture});
 assert.equal(j.boundary,null);assert.equal(j.commands.attack,true);
});

import {createLocalStockActor} from "../core/local-duel-actors.mjs";
import {traceStockNarutoAirJumpJ} from "../core/stock-cpu-naruto-air-decision.mjs";
test("actual Mode22 controller uses inherited neutral attack and dash draws; wrong mode cannot sample",()=>{
 const make=(id,x,slot,facing)=>({...createLocalStockActor(id,{x,y:570,facing,slot}),renderX:x,qi:0});
 const p1=make("ichigo",400,"p1",1),p2=make("naruto",650,"p2",-1);
 const state={mode:22,tick:2,outerTick:2,phase:"battle",animation:true,freeze:0,contacts:[],p1,p2};
 const context={opposingActive:false,fzqi:100};
 const decide=(level,world=state)=>{let calls=0;const c=createStockCpuLiveNeutral({level,ordinaryGroundDash:true,meleeEvidence:true,groundedJump:true,narutoZhao3:true,rng:()=>calls++===0?.099:.95});
   c.afterWorld(world,{...world,tick:1},true,true,false,context);return [c.read(),c.next({enabled:true,round:1}),calls];};
 const [low,command,count]=decide(2);
 assert.equal(low.sourceLevel,2);assert.equal(low.lastDecision.dash.threshold,1);assert.equal(low.lastDecision.attack.threshold,1);
 assert(command.dash);assert.equal(count,14);
 const [cold]=decide(6);assert.deepEqual([cold.sourceLevel,cold.lastDecision.dash.threshold,cold.lastDecision.attack.threshold],[6,9,10]);
 const [wrong,key,calls]=decide(2,{...state,mode:40});assert.equal(wrong.lastDecision,null);assert(!key.dash);assert.equal(calls,0);
});

test("inherited pressure and native AIR never sample level-six rows silently",()=>{
 const make=(id,x,slot,facing)=>({...createLocalStockActor(id,{x,y:570,facing,slot}),renderX:x,qi:0});
 const p1={...make("ichigo",480,"p1",1),active:"attack",pose:"attack",actionState:10,actionLabel:"砍1",frame:127,cachedBodyFrame:127};
 const p2=make("naruto",545,"p2",-1),state={mode:22,tick:2,outerTick:2,phase:"battle",animation:true,freeze:0,contacts:[],p1,p2};
 const decide=(level,rolls)=>{let n=0;const c=createStockCpuLiveNeutral({level,narutoZhao3:true,guardTarget:true,rng:()=>rolls[n++]??.95});
  c.afterWorld(state,{...state,tick:1},true,true,false,{opposingActive:false});return c.read().lastDecision;};
 const rolls=Array(14).fill(.95);rolls[13]=.099;
 const pressure=decide(2,rolls);
 assert.equal(pressure.pressure.draws.find(d=>d.id==="attack").threshold,1);
 assert.equal(pressure.pressure.draws.find(d=>d.id==="zhao3").threshold,0);
 assert.equal(pressure.pressure.draws.find(d=>d.id==="defense-start").threshold,1);
 assert.equal(pressure.boundary,"defense");assert.equal(pressure.commands.down,undefined);
 assert.equal(decide(6,rolls).pressure.draws.find(d=>d.id==="defense-start").threshold,9);
 const air=(level,roll)=>{let n=0;return traceStockNarutoAirJumpJ({level,cpu:{...cpu,state:14,inAir:true,y:530,x:510},
   target:{...target,x:477},moveFrame:0,rng:()=>n++===1?roll:.95,attackRange:true,skillRange:false,groundTarget:true});};
 assert.equal(air(2,.0999).commands.airJ,true);assert.equal(air(2,.1).commands.airJ,undefined);
 assert.equal(draw(air(2,.1),"attackAIR").threshold,1);assert.equal(draw(air(2,.1),"skillAIR").threshold,.5);
 assert.equal(draw(air(6,.1),"attackAIR").threshold,10);
});

test("lower high-Qi guard keeps exact original super columns and distinct FZ request, not a fake super action",()=>{
 const lvl=3,fixture={...f(lvl),ordinaryGuardTarget:true,ordinaryNarutoHighQi:true,ordinaryNarutoHighQiGuard:true,ordinaryAssist:true,
   inRange:{...f(lvl).inRange,bisha:true,bishaUp:true,bishaSuper:true},
   breaksDefense:{...f(lvl).breaksDefense,bisha:true,bishaUp:false,bishaSuper:true}};
 const guarded={...target,state:20,pose:"guard"},rolls=Array(17).fill(.95);rolls[8]=.0999;
 const d=trace(lvl,{target:guarded,cpu:{...cpu,qi:100},fixture,moveFrame:60,rng:undefined,tape:rolls});
 assert.equal(draw(d,"bisha").threshold,1);assert.equal(draw(d,"bishaUp").threshold,1);
 assert.equal(draw(d,"assist").threshold,.05);
 assert.equal(d.boundary,"bishaUp");assert.equal(d.commands,null);
});

test("lower difficulty multiple successful skills dispatch in source order, not lottery order",()=>{
 const lvl=4,fixture={...f(lvl),inRange:{...f(lvl).inRange,skill1:true,skill2:true,zhao1:true}};
 const rolls=Array(15).fill(.95);
 rolls[2]=.1;rolls[3]=.1;rolls[4]=.1;
 const r=trace(lvl,{fixture,rng:undefined,tape:rolls});
 assert(draw(r,"skill1").passed&&draw(r,"skill2").passed&&draw(r,"zhao1").passed);
 assert.equal(r.boundary,"skill2");assert.equal(r.commands,null);
 rolls[2]=rolls[3]=.95;rolls[1]=.1;fixture.inRange.attack=true;
 const j=trace(lvl,{fixture,rng:undefined,tape:rolls});
 assert(draw(j,"zhao1").passed);assert.equal(j.boundary,null);assert.equal(j.commands.attack,true);
});

test("inherited normal high-Qi Bisha selects peer signed consumer only for genuine winning request",()=>{
 const lvl=2,fixture={...f(lvl),ordinaryNarutoHighQi:true,ordinaryGroundBisha:true,
   inRange:{...f(lvl).inRange,bisha:true,bishaUp:true,bishaSuper:true},
   breaksDefense:{...f(lvl).breaksDefense,bisha:true,bishaUp:false,bishaSuper:true}};
 const actor={...cpu,qi:100},rolls=Array(17).fill(.95);rolls[7]=.01999;
 function r(){return trace(lvl,{cpu:actor,fixture,rng:undefined,tape:rolls});}
 assert.equal(draw(r(),"bisha").threshold,.2);assert.equal(r().commands.bisha,true);
 rolls[7]=.02;assert.equal(r().commands.bisha,undefined);
 rolls[7]=.01999;rolls[8]=.03;assert.equal(r().boundary,"bishaUp");assert.equal(r().commands,null);
 rolls[8]=.95;rolls[11]=.001;assert.equal(r().boundary,"assist");assert.equal(r().commands,null);
 rolls[11]=.95;fixture.ordinaryGroundBisha=false;assert.equal(r().boundary,"bisha");assert.equal(r().commands,null);
});
