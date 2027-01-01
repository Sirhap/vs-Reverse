import test from "node:test";
import assert from "node:assert/strict";
import {createStockRematchTimeResult,readCompletedStockSeriesClock,ownsCompletedStockSeriesClock,claimCompletedStockSeriesClock} from "../core/stock-rematch-time-result-runtime.mjs";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {ownsBattleTimeout} from "../core/battle-clock.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "../core/local-duel-contact.mjs";
import * as endingCore from "../core/local-duel-result-flow.mjs";
import * as camera from "../core/stock-settlement-stage.mjs";
import * as pose from "../core/stock-winner-pose.mjs";
import * as narutoJ from "../core/stock-naruto-j.mjs";

// Actual public world, actor/collision, 60-second clock and source result/card
// timeline. No HP/round/KO injection for positive scenarios. Paint/audio
// remain host boundaries here; the browser companion covers real media.
const noop=()=>null;
const bindings={ending:{core:endingCore,play:noop,paint:noop},victory:{camera,pose,play:noop},transition:{core:camera,paint:noop},roundUi:{paint:noop,play:noop}};
const hooks={stepActor:makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1","guard"]}}),
  pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,trackQi:true};
const resources=a=>({qi:a.qi??0,energy:a.energy,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true});
const actors=b=>[b.p1,b.p2];
function playSeries(winners,{forgeFinalLease=false}={}){
  let battle=createLocalDuel({createActor:createLocalStockActor,mode:21,fightTime:60});
  const clock=battle.clock,result=createStockRematchTimeResult({mode:21,...bindings,returnSelector:true});
  const receipts=[],hits=[],rounds=[],cards=new Set();
  assert.equal(result.selectorReady(),false);assert.equal(result.issueCompletedSeriesExit(),null);
  let hitRound=null,forged=false,openingLocked=0;
  for(let outer=1;outer<=80000&&!result.selectorReady();outer++){
    const which=battle.clock.snapshot().round,win=winners[which-1],keys=[{},{}];
    if(win&&hitRound!==which&&battle.phase==="battle"){
      const [a,b]=win===1?[battle.p1,battle.p2]:[battle.p2,battle.p1];
      keys[win-1]=Math.abs(a.x-b.x)>34?(b.x>a.x?{right:true}:{left:true}):{attack:true};
    }
    const world={animation:outer%2===0},opening=result.beforeWorld(world,battle),previous=battle;
    battle=stepLocalDuel(battle,keys,{...hooks,starting:opening?.starting===true});
    if(opening?.starting){
      openingLocked++;assert.equal(battle.contacts.length,0);
      assert.deepEqual(actors(battle).map(a=>a.hp),[1000,1000]);
    }
    const hit=battle.contacts?.find(c=>c.attacker==="p"+win&&c.target==="p"+(3-win));
    if(win&&hit&&hitRound!==which){
      hitRound=which;hits.push({round:which,seat:win,hp:actors(battle).map(a=>a.hp),id:hit.id,tick:battle.tick});
    }
    if(battle.phase==="time-over"&&!receipts.some(r=>r.round===which)){
      assert(ownsBattleTimeout(clock,battle.result),"actual one-shot clock receipt");
      receipts.push({round:which,result:battle.result.outcome,hp:actors(battle).map(a=>a.hp)});
      // Explicit negative only: copied terminal timeout may look plausible but
      // cannot obtain a genuine owner lease. Scores in all positive paths
      // derive from untouched real world/contact/clock.
      if(forgeFinalLease&&which===winners.length){
        battle={...battle,result:Object.freeze({...battle.result,outcome:Object.freeze({...battle.result.outcome})})};
        assert.equal(ownsBattleTimeout(clock,battle.result),false);forged=true;
      }
    }
    const beforeRestart=battle,oldResources=actors(battle).map(resources);
    battle=result.afterWorld(battle,world,battle.tick>previous.tick,previous);
    assert.equal(battle.clock,clock,"same source GameCtrl clock");
    const r=result.read();if(r.card)cards.add(r.card.kind);
    if(battle.phase==="battle"&&beforeRestart.phase==="time-over"){
      const next=battle.clock.snapshot();
      rounds.push({round:next.round,hp:actors(battle).map(a=>a.hp),timer:next.displayTime,resources:actors(battle).map(resources)});
      assert.equal(next.round,which+1);assert.equal(next.displayTime,60);
      assert.deepEqual(actors(battle).map(a=>a.hp),[1000,1000]);assert.deepEqual(actors(battle).map(resources),oldResources);
      assert.equal(result.selectorReady(),false);assert.equal(result.issueCompletedSeriesExit(),null);
    }
  }
  assert(result.selectorReady(),"real two-win series must reach source F26 selector boundary");
  const state=result.read(),snapshot=clock.snapshot();
  assert.equal(state.phase,"character-select");assert.equal(state.transitionFrame,26);
  assert.equal(state.completedRound,winners.length);assert.equal(snapshot.round,winners.length+1);
  assert.equal(snapshot.displayTime,60);assert.equal(snapshot.renderTimeFrame,0);assert.equal(snapshot.isTimerOver,false);
  assert.deepEqual(receipts.map(r=>r.result.winner),winners);
  assert.deepEqual(hits.map(h=>h.seat),winners.filter(Boolean));
  assert(cards.has("timeOver")&&cards.has("winner"));
  if(winners.includes(null))assert(cards.has("draw"));
  if(forgeFinalLease)assert(forged);
  const exit=result.issueCompletedSeriesExit();
  console.log(JSON.stringify({winners,receipts,hits,rounds,openingLocked,cards:[...cards],snapshot,exit,lease:!!readCompletedStockSeriesClock(exit),forgeFinalLease}));
  return {exit,clock,result,snapshot};
}
for(const winners of [[1,1],[2,2],[1,2,1],[2,1,2],[null,1,1],[null,2,2]])test("actual timed series grants only the genuine next-bout lease: "+winners.join("/"),()=>{
  const {exit,clock,result}=playSeries(winners);
  assert.deepEqual(exit,{completedRound:winners.length,p1Wins:winners.filter(x=>x===1).length,p2Wins:winners.filter(x=>x===2).length});
  assert.equal(readCompletedStockSeriesClock({...exit}),null,"copied receipt rejected");
  assert(ownsCompletedStockSeriesClock(exit,clock));assert.equal(readCompletedStockSeriesClock(exit),clock);
  assert.equal(result.issueCompletedSeriesExit(),null,"only one issue");
  assert.equal(claimCompletedStockSeriesClock(exit),clock);assert.equal(readCompletedStockSeriesClock(exit),null);assert.equal(claimCompletedStockSeriesClock(exit),null);
});
test("a structurally copied terminal timeout cannot grant an owned lease",()=>{
  const {exit}=playSeries([1,1],{forgeFinalLease:true});assert.equal(exit,null);
});
test("an advanced source divider cannot consume a stale terminal lease",()=>{
 const {exit,clock,snapshot}=playSeries([1,1]);assert(exit);
 clock.tick({starting:true,p1Hp:1000,p2Hp:1000});
 assert.notDeepEqual(clock.snapshot(),snapshot);assert.equal(readCompletedStockSeriesClock(exit),null);assert.equal(claimCompletedStockSeriesClock(exit),null);
});
test("training cannot instantiate a formal terminal result owner",()=>{
 assert.throws(()=>createStockRematchTimeResult({mode:40,...bindings,returnSelector:true}),RangeError);
});
