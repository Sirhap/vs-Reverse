// Negative/unit checks for the browser-observation helper, NOT game-play proof.
import test from "node:test";
import assert from "node:assert/strict";
import {createArcadeStageClockProbe} from "./helpers/arcade-stage-clock.mjs";

const fixture=(winner=1)=> {
 const exitClock={round:3,gameTime:30,gameTimeMax:30,displayTime:30,isTimerOver:false,renderTimeFrame:17,renderAnimateFrame:1,renderAnimateGap:1};
 const receipt={winner,completedRound:2,cause:"ko",p1Wins:winner===1?2:0,p2Wins:winner===2?2:0};
 const after={...exitClock,round:1};
 return {sourceIndex:winner===1?0:1,destinationIndex:1,receipt,exitClock,handoff:{before:{...exitClock},after,sameClock:true},fightTime:30};
};
for(const winner of [1,2])test("observer verifies exact source clock and actual retained residue through "+(winner===1?"Winner":"Continue"),()=>{
 const args=fixture(winner),p=createArcadeStageClockProbe(args),after=args.handoff.after;
 p.observe({...after,renderAnimateFrame:0},{active:false});
 p.observe({...after,renderAnimateFrame:1},{active:false});
 let worldTick=0;
 for(let r=18;r<=30;r++){
  assert.equal(p.observe({...after,renderTimeFrame:r-1},{active:true,worldTick:++worldTick,animation:false}),false);
  assert.equal(p.observe({...after,renderTimeFrame:r,renderAnimateFrame:0},{active:true,worldTick:++worldTick,animation:true}),false);
  assert.equal(p.observe({...after,renderTimeFrame:r,renderAnimateFrame:0},{active:true,worldTick,animation:true}),false);
 }
 assert.equal(p.observe({...after,renderTimeFrame:0,gameTime:29,displayTime:29},{active:true,worldTick:++worldTick,animation:true}),true);
 const result=p.result();
 assert.equal(result.firstCountdownAnimations,14);assert.equal(result.start,17);
 assert.deepEqual(result.trace.at(-1),[0,29]);
});
test("observer rejects wrong stage, changed exit, zero residue, clock reset and missing actual decrement",()=>{
 const a=fixture();
 for(const wrong of [
   {...a,destinationIndex:2},
   {...a,exitClock:{...a.exitClock,renderTimeFrame:0}},
   {...a,handoff:{...a.handoff,sameClock:false}},
   {...a,handoff:{...a.handoff,before:{...a.exitClock,renderTimeFrame:18}}},
   {...a,handoff:{...a.handoff,after:{...a.handoff.after,renderTimeFrame:0}}},
 ])assert.throws(()=>createArcadeStageClockProbe(wrong));
 const p=createArcadeStageClockProbe(a);assert.throws(()=>p.result());
 assert.throws(()=>p.observe({...a.handoff.after,renderTimeFrame:19},{active:true,worldTick:2,animation:true}));
 assert.throws(()=>p.observe({...a.handoff.after,renderTimeFrame:18},{active:false}));
 assert.throws(()=>p.observe({...a.handoff.after,renderTimeFrame:0,displayTime:29},{active:true,worldTick:1,animation:true}));
 const q=createArcadeStageClockProbe(a);
 assert.throws(()=>q.observe({...a.handoff.after,renderTimeFrame:18},{active:true,worldTick:1,animation:false}),"countdown cannot increment on non-animation world callback");
 const z=createArcadeStageClockProbe(a);
 assert.throws(()=>z.observe(a.handoff.after,{active:true,worldTick:1,animation:true}),"clock cannot ignore a live animation callback");
});
