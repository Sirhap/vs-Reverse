import assert from "node:assert/strict";
import test from "node:test";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "../core/local-duel-contact.mjs";
import {createLocalDuelResult,stepLocalDuelResult} from "../core/local-duel-result-flow.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
import {createStockRematchTimedResult,stepStockRematchTimedResult,commitStockRematchTimedRestart} from "../core/stock-rematch-timed-result.mjs";

const open=Object.freeze({actionEnabled:true});
const fresh=()=>createLocalDuel({createActor:createLocalStockActor});
const controls=Object.freeze({
  stepActor:makeLocalStockStep({capabilities:{p1:["walk","jump","ground-j1","ground-j2"],p2:["walk","jump","guard"]}}),
  pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,
});
const tick=(s,input)=>stepLocalDuel(s,input,controls);

function naturalP1Hit(battle){
  let s=battle;
  for(let i=0;i<55&&s.p2.x-s.p1.x>50;i++)s=tick(s,[{right:true},{left:true}]);
  assert(s.p2.x-s.p1.x<=50);
  for(let i=0;i<4;i++)s=tick(s,[]);
  s=tick(s,[{attack:true},{}]);
  let found=false;
  for(let i=0;i<80;i++){
    if(s.contacts.some(c=>c.kind==="hit"&&c.attacker==="p1"&&c.sourceFrame===131))found=true;
    s=tick(s,[]);
  }
  assert(found,"actual stock F131 ordinary contact required");
  assert.deepEqual([s.p1.hp,s.p2.hp],[1000,960]);
  return s;
}

function untilTimeout(battle){
  let s=battle;
  for(let i=0;i<4000&&s.phase==="battle";i++)s=tick(s,[]);
  assert.equal(s.phase,"time-over");
  return s;
}

test("stock timer really expires after a natural J; reset rematch starts zero score and does not import the old timeout",()=>{
  const old=untilTimeout(naturalP1Hit(fresh()));
  const oldResult=stepLocalDuelResult(createLocalDuelResult(),{opening:open,game:old,uiAnimation:false,p1:old.p1,p2:old.p2});
  assert.deepEqual([oldResult.core.p1Wins,oldResult.core.p2Wins,old.clock.snapshot().isTimerOver],[1,0,true]);
  assert.throws(()=>createStockRematchTimedResult(old),TypeError);
  old.clock.reset();
  const reset={...fresh(),clock:old.clock};
  const newer=createStockRematchTimedResult(reset);
  assert.notEqual(newer.ending,oldResult);
  assert.deepEqual([newer.ending.core.round,newer.ending.core.p1Wins,newer.ending.core.p2Wins,reset.clock.snapshot().displayTime],
    [1,0,0,60]);
  assert.equal(reset.clock.snapshot().renderTimeFrame,0);
  assert.equal(reset.clock.snapshot().isTimerOver,false);
  assert.equal(oldResult.core.p1Wins,1);
  const genuine=stepStockRematchTimedResult(newer,{battle:reset,opening:open});
  assert.deepEqual(genuine.events.map(e=>e.type),["open-round"]);
  assert.deepEqual([genuine.state.ending.core.p1Wins,genuine.state.ending.core.p2Wins],[0,0]);
});

test("natural P1 timed win flows through TIME OVER, winner, F26 callback and one new round on the original rematch clock",()=>{
  let battle=fresh();
  let timed=createStockRematchTimedResult(battle);
  timed=stepStockRematchTimedResult(timed,{battle,opening:open}).state;
  battle=untilTimeout(naturalP1Hit(battle));
  assert.deepEqual(battle.result,{cause:"time-over",round:1,outcome:{winner:1,loser:2,draw:false}});
  assert.deepEqual([battle.clock.snapshot().displayTime,battle.clock.snapshot().renderTimeFrame],[0,0]);
  const events=[],frames=[];
  let request,earlierCallback=false;
  for(let w=0;w<1100;w++){
    const run=stepStockRematchTimedResult(timed,{battle,opening:open,uiAnimation:w%2===0,winnerPoseReady:true});
    timed=run.state;
    for(const e of run.events){
      if(e.type==="transition-complete"){
        assert.equal(timed.overlay.frame,26);
        assert.equal(timed.overlay.direction,"in");
        assert.equal(battle.clock.snapshot().round,1);
        earlierCallback=true;
      }
      if(e.type==="start-next-round")request=e;
      events.push(e);
    }
    if(timed.overlay.attached&&frames.at(-1)!==timed.overlay.frame)frames.push(timed.overlay.frame);
    if(request)break;
  }
  assert(earlierCallback);
  assert.deepEqual(events.filter(e=>e.type==="sound").map(e=>e.soundId),[190]);
  assert(events.some(e=>e.type==="show-time-over"));
  assert(events.some(e=>e.type==="show-winner"&&e.seat===1));
  assert.equal(events.filter(e=>e.type==="round-end").length,1);
  assert.equal(events.some(e=>e.type==="return-select"),false);
  assert.deepEqual(frames,[...Array.from({length:17},(_,i)=>i+10),45]);
  assert.ok(request&&request.round===2);
  assert.equal(battle.clock.snapshot().round,1);
  assert.equal(commitStockRematchTimedRestart(timed,battle,{...request},{createActor:createLocalStockActor}).committed,false);
  const commit=commitStockRematchTimedRestart(timed,battle,request,{createActor:createLocalStockActor});
  assert.equal(commit.committed,true);
  assert.equal(commit.battle.clock,battle.clock);
  assert.deepEqual([commit.battle.clock.snapshot().round,commit.battle.clock.snapshot().displayTime,
    commit.battle.p1.hp,commit.battle.p2.hp,commit.state.ending.core.p1Wins,commit.state.ending.core.p2Wins],
    [2,60,1000,1000,1,0]);
  assert.deepEqual([commit.battle.p1.x,commit.battle.p2.x],[XIANSHI_STAGE.p1pos.x,XIANSHI_STAGE.p2pos.x]);
  assert.equal(commit.battle.phase,"battle");
  assert.equal(commit.state.ending.core.phase,"round-intro");
  assert.equal(commitStockRematchTimedRestart(timed,battle,request,{createActor:createLocalStockActor}).committed,false);
  const remaining=[45];
  let next=commit.state;
  for(let i=0;i<50&&next.overlay.attached;i++){
    const r=stepStockRematchTimedResult(next,{battle:commit.battle});
    next=r.state;
    if(remaining.at(-1)!==next.overlay.frame)remaining.push(next.overlay.frame);
  }
  assert.deepEqual(remaining,Array.from({length:17},(_,i)=>i+45));
  assert.equal(next.overlay.attached,false);
});

test("forged timeout before the real clock expires and authentic draw both fail closed without scoring",()=>{
  const s=fresh(),adapter=createStockRematchTimedResult(s);
  const forged={...s,phase:"time-over",result:{cause:"time-over",round:1,outcome:{winner:1,loser:2,draw:false}}};
  const denied=stepStockRematchTimedResult(adapter,{battle:forged,opening:open});
  assert.deepEqual(denied.events,[{type:"timed-result-scope-boundary",phase:"time-over"}]);
  assert.equal(denied.state.ending.core.p1Wins,0);
  const draw=untilTimeout(s);
  assert.equal(draw.result.outcome.draw,true);
  const actual=stepStockRematchTimedResult(adapter,{battle:draw,opening:open});
  assert.equal(actual.state.ending.core.p1Wins,0);
  assert.equal(actual.state.ending.core.p2Wins,0);
  assert.equal(actual.state.ending.card,null);
  assert.throws(()=>stepStockRematchTimedResult(adapter,{battle:fresh()}),TypeError);
});
