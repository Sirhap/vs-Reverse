import test from "node:test";
import assert from "node:assert/strict";
import {createStockRematchTimeResult,ownsCompletedStockSeriesClock,readCompletedStockSeriesClock,claimCompletedStockSeriesClock,readCompletedLocalKoSeriesClock,claimCompletedLocalKoSeriesClock}
  from "../core/stock-rematch-time-result-runtime.mjs";
import * as ending from "../core/local-duel-result-flow.mjs";
import * as stage from "../core/stock-settlement-stage.mjs";
import * as pose from "../core/stock-winner-pose.mjs";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "../core/local-duel-contact.mjs";

test("only the live double-win F26 terminal owner issues a one-use clean clock handoff",()=>{
  const host=createStockRematchTimeResult({ending:{core:ending,play(){}},
    victory:{camera:stage,pose,play(){}},transition:{core:stage},roundUi:{play(){}},returnSelector:true});
  let battle=createLocalDuel({createActor:createLocalStockActor}),seededRound=0;
  const makeActorStep=makeLocalStockStep({capabilities:{p1:[],p2:[]}});
  assert.equal(host.issueCompletedSeriesExit(),null);
  for(let tick=0;tick<11000&&!host.selectorReady();tick++){
    const world={world:tick,animation:tick%2===0},round=host.beforeWorld(world,battle);
    if(round?.starting!==true&&battle.clock.snapshot().round!==seededRound){
      seededRound=battle.clock.snapshot().round;
      // Unit fixture: fixed unequal health; the timer, score, cues and
      // transition all still execute through their real source controllers.
      battle={...battle,p2:{...battle.p2,hp:960}};
    }
    const previous=battle;
    battle=stepLocalDuel(battle,[],{stepActor:makeActorStep,pushBodies:pushLocalStockBodies,
      resolveContacts:resolveLocalStockContacts,starting:round?.starting===true});
    battle=host.afterWorld(battle,world,battle.tick!==previous.tick,previous);
  }
  assert(host.selectorReady());
  assert.equal(host.read().transitionFrame,26);
  assert.deepEqual([host.read().phase,host.read().p1Wins,host.read().p2Wins,battle.clock.snapshot().round],
    ["character-select",2,0,3]);
  const exit=host.issueCompletedSeriesExit();
  assert.deepEqual(exit,{completedRound:2,p1Wins:2,p2Wins:0});
  assert.equal(host.issueCompletedSeriesExit(),null);
  assert.equal(claimCompletedStockSeriesClock({...exit}),null);
  assert(ownsCompletedStockSeriesClock(exit,battle.clock));
  assert.equal(readCompletedStockSeriesClock({...exit}),null);
  assert.equal(readCompletedStockSeriesClock(exit),battle.clock);
  host.confirmSelectorBuilt();
  assert.equal(host.selectorReady(),false);
  assert.equal(claimCompletedStockSeriesClock(exit),battle.clock);
  assert.equal(claimCompletedStockSeriesClock(exit),null);
  assert.equal(readCompletedStockSeriesClock(exit),null);
});

test("final ordinary KO brands only the opt-in clock, retaining 0 or nonzero countdown residue", async()=>{
  const {resolveStockFirstJContact}=await import("../core/stock-first-j.mjs");
  const {beginStockNormalJKo}=await import("../core/stock-normal-j-ko.mjs");
  const a={fighterId:"ichigo",seat:1,actorSymbol:642,frame:131,actionLabel:"砍1",actionState:10,
    x:374.1,y:570,facing:1,grounded:true,alive:true,powerRate:1};
  const v={fighterId:"naruto",seat:2,actorSymbol:737,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",
    x:414.1,y:570,facing:-1,grounded:true,alive:true,canBeHit:true,hitGap:0,allowLoseHP:true,
    defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,hp:17,hpMax:1000};
  const hit=resolveStockFirstJContact({animationTick:true,attacker:a,victim:v});
  const death=beginStockNormalJKo({mode:21,autoEndRoundAble:true,endLocked:false,isTimerOver:false,
    dieDispatched:true,singleOpposingNormalContact:true,allowLoseHPBefore:true,attacker:a,victim:v,hit});
  assert(death);
  for(const [remainder, allowLocalKoClockExit, clonedDeath, mutate, priorWinners=[1]] of [
    [0,true,false,false],[7,true,false,false],[7,false,false,false],[7,true,true,false],[7,true,false,true],
    [7,true,false,false,[1,2]],[0,true,false,false,[null,1]],
    [7,true,true,false,[1,2]],[7,true,false,true,[1,2]],
  ]){
    // Unit fixture isolates the series receipt; the browser separately owns
    // trusted fatal input, KO card delays and actor death animation.
    let cardAdvanced=false;
    const ko={begin(){},cues(){},reset(){},advance(state){
      const cardCompleted=!cardAdvanced;cardAdvanced=true;
      return {state:{...state,p2:{...state.p2,actionState:30}},cardCompleted,worldRan:true};
    }};
    const host=createStockRematchTimeResult({ending:{core:ending,play(){}},
      victory:{camera:stage,pose,play(){}},transition:{core:stage},roundUi:{play(){}},
      returnSelector:true,allowLocalKoClockExit,ko});
    const stepActor=makeLocalStockStep({capabilities:{p1:[],p2:[]}});
    let battle=createLocalDuel({createActor:createLocalStockActor}), injected=false,seededRound=0;
    const finalRound=priorWinners.length+1;
    for(let tick=0;tick<11000&&!host.selectorReady();tick++){
      const world={world:tick,animation:tick%2===0};
      const round=host.beforeWorld(world,battle);
      const previous=battle;
      const number=battle.clock.snapshot().round;
      if(number<finalRound&&round?.starting!==true&&number!==seededRound){
        seededRound=number;const winner=priorWinners[number-1];
        if(winner){const loser=winner===1?"p2":"p1";battle={...battle,[loser]:{...battle[loser],hp:960}};}
      }
      if(!injected&&round?.actionEnabled===true&&number===finalRound){
        while(battle.clock.snapshot().renderTimeFrame<remainder)battle.clock.tick();
        battle={...battle,phase:"ko-result",ko:clonedDeath?{...death}:death,p2:{...battle.p2,hp:0,alive:false,actionState:21}};
        injected=true;
      }else{
        battle=stepLocalDuel(battle,[],{stepActor,pushBodies:pushLocalStockBodies,
          resolveContacts:resolveLocalStockContacts,starting:round?.starting===true});
      }
      battle=host.afterWorld(battle,world,battle.tick!==previous.tick,previous);
    }
    assert(host.selectorReady());
    const exit=host.issueCompletedSeriesExit();
    if(!allowLocalKoClockExit||clonedDeath){assert.equal(exit,null);continue;}
    assert.deepEqual(exit,{completedRound:finalRound,p1Wins:2,p2Wins:priorWinners.filter(w=>w===2).length});
    assert.equal(battle.clock.snapshot().round,finalRound+1);
    assert.equal(host.issueCompletedSeriesExit(),null);
    assert.equal(battle.clock.snapshot().renderTimeFrame,remainder);
    assert.equal(readCompletedStockSeriesClock(exit),null);
    assert.equal(claimCompletedStockSeriesClock(exit),null);
    assert.equal(readCompletedLocalKoSeriesClock({...exit}),null);
    assert.equal(claimCompletedLocalKoSeriesClock({...exit}),null);
    assert.equal(readCompletedLocalKoSeriesClock(exit),battle.clock);
    if(mutate){battle.clock.nextRound();assert.equal(claimCompletedLocalKoSeriesClock(exit),null);}
    else {
      assert.equal(claimCompletedLocalKoSeriesClock(exit),battle.clock);
      assert.equal(claimCompletedLocalKoSeriesClock(exit),null);
    }
  }
});
