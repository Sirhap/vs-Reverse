import test from 'node:test';
import assert from 'node:assert/strict';

// The host's actual CPU pause-transition boundary is shared with this
// source-level regression. The original menu state and actor/world kernels
// provide real pending walk, J and defense decisions without action mutation.
import {createStockCpuLiveNeutral} from '../core/stock-cpu-live-neutral.mjs';
import {createLocalDuel,stepLocalDuel,restartLocalDuelRound} from '../core/local-duel-state.mjs';
import {createLocalStockActor,makeLocalStockStep} from '../core/local-duel-actors.mjs';
import {pushLocalStockBodies,resolveLocalStockContacts} from '../core/local-duel-contact.mjs';
import {createStockPracticePauseState,stepStockPracticePauseState} from '../core/stock-practice-pause-state.mjs';
import {resetStockRematchCpuPauseInput} from '../core/stock-rematch-intro-preview.mjs';
const idle={left:false,right:false,attack:false};
const hooks={stepActor:makeLocalStockStep({capabilities:{p1:['walk','jump','ground-j1'],p2:['walk','jump','ground-j1','guard']}}),pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts};
function setup({fightTime=60,pressureGuard=true,narutoZhao3=true}={}){
  let value=.95,draws=0,state=createLocalDuel({createActor:createLocalStockActor,mode:22,fightTime});
  const cpu=createStockCpuLiveNeutral({rng:()=>{draws++;return value;},narutoZhao3,pressureGuard,meleeEvidence:true});
  const round=()=>state.clock.snapshot().round;
  function route(human={},enabled=true,extra={}){
    const prev=state,keys=cpu.next({enabled,round:round()});
    state=stepLocalDuel(state,[human,keys],{...hooks,...extra});
    cpu.afterWorld(state,prev,enabled);
    return keys;
  }
  return {cpu,route,round,get state(){return state},get draws(){return draws},roll(v){value=v},nextRound(){state=restartLocalDuelRound(state,{createActor:createLocalStockActor,verifiedDraw:true,verifiedWinnerTransfer:true});}};
}
const pending=s=>s.cpu.read().lastDecision?.commands;
function produce(s,action){
  if(action==='move'){s.route();s.route();assert(pending(s)?.left);return;}
  if(action==='J'){
    for(let i=0;i<100;i++){s.route({right:true});if(pending(s)?.attack)return;}
    assert.fail('ordinary J not naturally sampled under controlled source roll');
  }
  for(let i=0;i<36;i++)s.route({right:true});
  s.roll(.65);
  for(let i=0;i<12;i++){s.route({attack:true});if(pending(s)?.down)return;}
  assert.fail('ordinary defense not sampled against source early J');
}
function pauseResume(s,via){
  let menu=createStockPracticePauseState(),receipts=[];
  const before=s.state,clock=before.clock.snapshot(),beforeDraws=s.draws;
  for(const input of via==='escape'?[{back:true},{},{back:true}]:[{back:true},{},{select:true},{}]){
    const n=stepStockPracticePauseState(menu,input,{});
    menu=n.state;const r=n.receipt;
    receipts.push([r.opened,r.resumed,r.blockWorld]);
    // Same transition receipt as createStockTrainingPauseController.onPaused.
    if(r.opened||r.resumed||r.returnTitle)resetStockRematchCpuPauseInput({
      initialCpu:true,cpuController:s.cpu,sasukePlayer:null,clock:before.clock,
    });
    assert.equal(s.state,before);assert.deepEqual(s.state.clock.snapshot(),clock);
    assert.equal(s.draws,beforeDraws,'menu must not advance AI draws');
    if(!r.blockWorld)return {keys:s.route(),receipts};
  }
  assert.fail('menu never resumed');
}
for(const action of ['move','J','S'])for(const via of ['escape','continue']){
  test(`P0 pending ${action}: ${via} resume never consumes the prior sample`,()=>{
    const s=setup();produce(s,action);const old=pending(s),tick=s.state.tick;
    const got=pauseResume(s,via);
    console.log(JSON.stringify({action,via,tick,resumeTick:s.state.tick,old,resumeKeys:got.keys,menu:got.receipts}));
    assert.deepEqual(got.keys,idle);
  });
}
test('non-default adapters remain outside this pause-input slice',()=>{
  const s=setup();
  produce(s,'J');
  const expected=pending(s);
  for(const opts of [{initialCpu:false,cpuController:s.cpu,sasukePlayer:null},
    {initialCpu:true,cpuController:null,sasukePlayer:null},
    {initialCpu:true,cpuController:s.cpu,sasukePlayer:{}}]){
    resetStockRematchCpuPauseInput({...opts,clock:s.state.clock});
    assert.deepEqual(s.cpu.next({enabled:true,round:s.round()}),expected);
  }
});
test('actual normal P1 J hit on CPU body clears future CPU commands',()=>{
  const s=setup({pressureGuard:false});
  for(let i=0;i<46;i++)s.route({right:true});
  assert(pending(s)?.attack);let hit=null;
  for(let i=0;i<40;i++){s.route({attack:true});hit=s.state.contacts.find(c=>c.target==='p2');if(hit)break;}
  assert(hit);assert.equal(s.state.p2.hp,960);assert.equal(s.state.p2.actionState,21);
  const next=s.cpu.next({enabled:true,round:s.round()});assert.deepEqual(next,idle);
  console.log(JSON.stringify({hurtTick:s.state.tick,hp:s.state.p2.hp,state:s.state.p2.actionState,frame:s.state.p2.frame,next}));
});
test('genuine one-second configured timeout, legal draw reset and new-round gate do not leak old input',()=>{
  for(const narutoZhao3 of [true,false]){
    const s=setup({fightTime:1,narutoZhao3});
    for(let i=0;i<70&&s.state.phase==='battle';i++)s.route();
    assert.equal(s.state.phase,'time-over');assert.equal(s.state.result.outcome.draw,true);
    s.nextRound();
    assert.equal(s.round(),2);const opening=s.route({},false,{starting:true});assert.deepEqual(opening,idle);
    const first=s.route();assert.deepEqual(first,idle);
    console.log(JSON.stringify({narutoZhao3,round:s.round(),opening,first}));
  }
});
