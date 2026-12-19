import test from "node:test";
import assert from "node:assert/strict";
import {createLocalDuelResult,stepLocalDuelResult} from "../core/local-duel-result-flow.mjs";

const open = {actionEnabled:true};
function simulate(outcome, steps=320) {
  let run=createLocalDuelResult();
  const trace=[];
  for(let w=0;w<steps;w++){
    const game=w<2 ? {phase:"battle"} : {phase:"time-over",result:{cause:"time-over",round:1,outcome}};
    run=stepLocalDuelResult(run,{opening:w===0?open:null,game,uiAnimation:w%2===0,p1:{hp:1000,actionState:0},p2:{hp:980,actionState:0}});
    trace.push(run);
    if(run.events.some(e=>e.type==="start-next-round")) break;
  }
  return trace;
}
test("true timeout tie paints original TIME OVER then DRAW and no invented winner",()=>{
  const rows=simulate({draw:true,winner:null,loser:null});
  assert.deepEqual(rows.flatMap(r=>r.events.filter(e=>e.type==="sound").map(e=>e.soundId)),[190,193]);
  assert.equal(rows[2].card.frame,220);
  assert.ok(rows.some(r=>r.card?.frame===222));
  assert.ok(rows.some(r=>r.card?.frame===267));
  assert.ok(rows.some(r=>r.card?.frame===268));
  assert.ok(rows.at(-1).events.some(e=>e.type==="start-next-round"));
  assert.equal(rows.at(-1).core.p1Wins,0);
  assert.equal(rows.at(-1).core.p2Wins,0);
});
test("winner card advances at original native pace but does not fabricate victory motion or transition",()=>{
  const rows=simulate({draw:false,winner:1,loser:2});
  assert.deepEqual(rows.flatMap(r=>r.events.filter(e=>e.type==="sound").map(e=>e.soundId)),[190]);
  assert.ok(rows.some(r=>r.card?.kind==="winner"&&r.card.frame===56&&r.card.perfect));
  assert.equal(rows.at(-1).core.p1Wins,1);
  assert.ok(rows.every(r=>!r.events.some(e=>e.type==="winner-pose"||e.type==="transition-in")));
});

test("the signed rematch KO winner UI observes death on the next scheduled wall",()=>{
  let state=createLocalDuelResult();
  const game={phase:"ko-result",ko:{result:{cause:"ko",winner:1,loser:2},loserAlive:false,loserHp:0}};
  const input={opening:open,game,uiAnimation:false,p1:{hp:1000,actionState:0},p2:{hp:0,actionState:30}};
  state=stepLocalDuelResult(state,{...input,koCardCompleted:true,loserActionStateAtUi:23});
  assert.equal(state.core.presentation,"ko-await-dead");
  state=stepLocalDuelResult(state,{...input,loserActionStateAtUi:30});
  assert.equal(state.core.winnerDelay,120);
  for(let i=0;i<119;i++)state=stepLocalDuelResult(state,{...input,loserActionStateAtUi:30});
  assert.equal(state.card,null);
  state=stepLocalDuelResult(state,{...input,loserActionStateAtUi:30});
  assert.equal(state.card.kind,"winner");
  assert(state.events.some(e=>e.type==="show-win-marks"&&e.wins===1));
});
