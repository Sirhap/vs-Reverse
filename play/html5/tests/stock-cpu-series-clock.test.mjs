import test from "node:test";
import assert from "node:assert/strict";
import * as resultApi from "../core/stock-rematch-time-result-runtime.mjs";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "../core/local-duel-contact.mjs";
import {ownsStockNormalJKo} from "../core/stock-normal-j-ko.mjs";
import * as ending from "../core/local-duel-result-flow.mjs";
import * as camera from "../core/stock-settlement-stage.mjs";
import * as pose from "../core/stock-winner-pose.mjs";
import * as narutoJ from "../core/stock-naruto-j.mjs";

// Only the presentation bridge is stubbed. Actual public actors, original
// 50% life, contact/KO, timer and result controller generate the positive
// receipt; no game state, health, chance, or clock manipulation.
const noop=()=>null;
const hooks={stepActor:makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1"]}}),
  pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,allowOrdinaryGroundKo:true,trackQi:true};
function series(winners,{finish="ko",fightTime=60,forgeTimeout=false}={}){
  let shown=false;
  const ko={begin(){shown=false;},cues:noop,reset:noop,witness:noop,advance(state){
    const cardCompleted=!shown;shown=true;const key="p"+state.ko.result.loser;
    return {state:{...state,[key]:{...state[key],actionState:30}},cardCompleted,worldRan:true};
  }};
  const host=resultApi.createStockRematchTimeResult({mode:22,ending:{core:ending,play:noop},victory:{camera,pose,play:noop},
    transition:{core:camera},roundUi:{play:noop},ko,allowCpuGroundJKo:true,allowCpuSeriesReselect:true});
  let battle=createLocalDuel({createActor:createLocalStockActor,mode:22,mode22Life:.5,fightTime}),last=null,hitRound=null;
  const clock=battle.clock,results=[],contacts=[];
  assert.equal(host.claimCpuSeriesReselect(),null);
  for(let outer=1;outer<30000&&!host.selectorReady()&&!(forgeTimeout&&host.read().parked);outer++){
    const round=clock.snapshot().round,winner=winners[round-1],keys=[{},{}];
    const final=round===winners.length&&finish==="ko";
    if(winner&&battle.phase==="battle"&&(hitRound!==round||final)){
      const [a,b]=winner===1?[battle.p1,battle.p2]:[battle.p2,battle.p1];
      keys[winner-1]=Math.abs(a.x-b.x)>34?(b.x>a.x?{right:true}:{left:true}):{attack:true};
    }
    const world={world:outer,animation:outer%2===0},opening=host.beforeWorld(world,battle),previous=battle;
    battle=stepLocalDuel(battle,keys,{...hooks,starting:opening?.starting===true});
    const hits=battle.contacts.filter(h=>h.attacker==="p"+winner&&h.hpAfter<h.hpBefore);
    if(hits.length){hitRound=round;contacts.push(...hits);}
    if(previous.phase==="battle"&&battle.phase!=="battle"){
      last=clock.snapshot();results.push({round,cause:battle.phase,winner});
      if(final)assert(ownsStockNormalJKo(battle.ko,22),"real original ground lethal source");
      if(forgeTimeout&&round===winners.length&&battle.phase==="time-over")
        battle={...battle,result:Object.freeze({...battle.result,outcome:Object.freeze({...battle.result.outcome})})};
    }
    battle=host.afterWorld(battle,world,battle.tick!==previous.tick,previous);
    assert.equal(battle.clock,clock);
  }
  if(forgeTimeout){
    assert.equal(host.claimCpuSeriesReselect(),null);assert.equal(host.selectorReady(),false);return {};
  }
  assert(host.selectorReady(),"must complete genuine two-win source series");
  assert.equal(host.read().transitionFrame,26);
  const snapshot=clock.snapshot(),exit=host.claimCpuSeriesReselect();
  assert(exit);assert.equal(exit.completedRound,winners.length);assert.equal(host.claimCpuSeriesReselect(),null);
  assert.deepEqual(results.map(r=>r.winner),winners);assert(contacts.length>1);
  return {host,clock,snapshot,last,exit};
}
test("genuine final Mode22 KO keeps the original nonzero timer divider across the one-use CPU-series handoff",()=>{
  const {host,clock,snapshot,last,exit}=series([1,1]);
  assert.equal(last.round,2);assert(last.renderTimeFrame>0,"genuine KO happened between seconds");
  assert.equal(snapshot.renderTimeFrame,last.renderTimeFrame);assert.equal(snapshot.round,3);
  assert.equal(resultApi.readCompletedCpuSeriesClock?.(exit),clock,"legacy CPU exit discards its original clock owner");
  assert.equal(resultApi.readCompletedCpuSeriesClock({...exit}),null);
  host.confirmSelectorBuilt();
  assert.equal(resultApi.claimCompletedCpuSeriesClock?.(exit),clock);
  assert.equal(resultApi.claimCompletedCpuSeriesClock(exit),null);
  clock.reset({fightTime:60});const first=clock.snapshot();
  assert.equal(first.round,1);assert.equal(first.gameTime,60);assert.equal(first.renderTimeFrame,last.renderTimeFrame);
  let animation=0;while(clock.snapshot().displayTime===60){if(clock.tick({p1Hp:500,p2Hp:500}).animation)animation++;}
  assert.equal(animation,31-last.renderTimeFrame,"new bout first countdown consumes only original remaining divider");
  console.log(JSON.stringify({finalKO:last,issued:snapshot,reset:first,firstCountdownAnimation:animation}));
});
test("a genuine CPU TIME series clock is isolated and later mutation invalidates its lease",()=>{
  const {clock,exit,snapshot}=series([2,2],{finish:"time-over",fightTime:30});
  assert.equal(snapshot.renderTimeFrame,0);assert.equal(snapshot.gameTime,30);
  assert.equal(resultApi.readCompletedCpuSeriesClock?.(exit),clock);
  clock.tick({starting:true,p1Hp:500,p2Hp:500});
  assert.equal(resultApi.readCompletedCpuSeriesClock(exit),null);
  assert.equal(resultApi.claimCompletedCpuSeriesClock(exit),null);
});

test("the original CPU P2 third-round KO also preserves a separable owner and cannot enter Mode21",()=>{
  const {clock,exit,snapshot}=series([2,1,2]);
  assert.deepEqual(exit,{completedRound:3,p1Wins:1,p2Wins:2});
  assert.equal(snapshot.round,4);assert.equal(resultApi.readCompletedCpuSeriesClock(exit),clock);
  assert.equal(resultApi.readCompletedStockSeriesClock(exit),null);
  assert.equal(resultApi.readCompletedLocalKoSeriesClock(exit),null);
  assert.equal(resultApi.claimCompletedCpuSeriesClock(exit),clock);
});
test("a copied final Mode22 timeout cannot authorize a clock lease",()=>{
  series([1,1],{finish:"time-over",fightTime:30,forgeTimeout:true});
});
