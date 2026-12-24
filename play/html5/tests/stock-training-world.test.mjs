import test from "node:test";
import assert from "node:assert/strict";
import {
  createStockTrainingWorld,createUnverifiedStockTrainingSimulation,isStockTrainingWorldState,stepStockTrainingWorld,
} from "../core/stock-training-world.mjs";

function fixture(){
  const initial=createUnverifiedStockTrainingSimulation();
  let state=initial.state;
  return {initial,get state(){return state;},step(inputs,options){
    const result=stepStockTrainingWorld(state,inputs,options);
    state=result.state;
    return result;
  }};
}
const pair=a=>[a.p1,a.p2];

test("unverified kernel fixtures cannot mint a live Mode40 owner or reuse an expired clock snapshot",()=>{
  assert.equal(createStockTrainingWorld(),null);
  assert.equal(createStockTrainingWorld({resources:{mode:40},loadingReceipts:Array(6).fill({})}),null);
  const f=fixture(),prior=f.state;
  assert(!isStockTrainingWorldState(prior));
  assert.equal(prior.verified,false);
  assert.throws(()=>stepStockTrainingWorld({...prior}),TypeError);
  f.step();
  assert.throws(()=>stepStockTrainingWorld(prior),TypeError);
  assert.equal(prior.battle.clock.snapshot().renderAnimateFrame,0);
  assert.equal(prior.battle.clock.reset,undefined);
  assert.equal(f.state.battle.clock.snapshot().renderAnimateFrame,1);
});

test("Mode40 initialize has no opening lock, active human walk/jump and no timer even over 62 walls",()=>{
  const f=fixture();
  const {battle}=f.state;
  assert.equal(battle.phase,"battle");
  assert.deepEqual(pair(battle).map(a=>[a.id,a.hp,a.qi,a.fzqi,a.energy]),
    [["ichigo",1000,300,100,100],["naruto",1000,300,100,100]]);
  const clock=battle.clock.snapshot();
  assert.equal(clock.gameTimeMax,-1);
  assert.equal(clock.displayTime,null);
  f.step([{right:true},{left:true}]);
  const move=f.step();
  assert(Math.abs(move.state.battle.p1.x-battle.p1.x-3)<1e-8);
  assert(Math.abs(move.state.battle.p2.x-battle.p2.x+4)<1e-8);
  f.step([{}, {jump:true}]);
  let minY=Infinity;
  for(let i=0;i<77;i++)minY=Math.min(minY,f.step().state.battle.p2.y);
  assert.equal(minY,453.75);
  assert.equal(f.state.battle.clock.snapshot().renderTimeFrame,0);
  assert.equal(f.state.battle.clock.snapshot().isTimerOver,false);
  assert.equal(f.state.battle.result,null);
});

for(const [attacker,target,expectedFrame,damage] of [
  ["p1","p2",131,40],["p2","p1",132,20],
]){
  test(`native ${attacker} human J: hit → held freeze → thaw → HP restore exactly 60 worlds after hurt`,()=>{
    const f=fixture();
    for(let i=0;i<31;i++)f.step([{right:true},{left:true}]);
    f.step();
    f.step(attacker==="p1"?[{attack:true},{}]:[{},{attack:true}]);
    let hit;
    for(let i=0;i<15&&!hit;i++){
      const next=f.step();
      if(next.receipt.contacts.length)hit=next;
    }
    assert(hit,"authentic movement must reach the original J overlap");
    assert.deepEqual(hit.receipt.contacts.map(c=>[c.attacker,c.target,c.kind,c.sourceFrame,c.hpAfter]),
      [[attacker,target,"hit",expectedFrame,1000-damage]]);
    assert.equal(hit.state.battle.tick,40);
    assert.equal(hit.state.battle.freeze,3);
    assert.equal(hit.receipt.worldRan,true);
    assert.equal(hit.receipt.hudBefore[target].hp,1000,"source HUD samples before the collision");
    assert.equal(hit.state.restore[target].hp,60);
    const paused=f.step([],{paused:true});
    assert.equal(paused.state.battle.tick,40);
    assert.equal(paused.state.battle.freeze,3);
    assert.equal(paused.receipt.hudRan,false);
    for(const countdown of [2,1]){
      const held=f.step();
      assert.equal(held.state.battle.tick,40);
      assert.equal(held.state.battle.freeze,countdown);
      assert.equal(held.state.restore[target].hp,60);
      assert(!held.receipt.worldRan);
      assert(held.receipt.hudRan);
      assert.equal(held.receipt.hudBefore[target].hp,1000-damage);
      assert.equal(held.receipt.contacts.length,0);
    }
    const thaw=f.step();
    assert(thaw.receipt.worldRan);
    assert.equal(thaw.state.battle.tick,41);
    assert.equal(thaw.state.battle.freeze,0);
    let firstIdle,restoration;
    for(let i=0;i<100&&!restoration;i++){
      const next=f.step();
      if(next.state.battle[target].actionState===0&&!firstIdle)firstIdle=next;
      if(next.receipt.restore.patches.length)restoration=next;
      assert.equal(next.receipt.contacts.length,0);
    }
    assert(firstIdle&&restoration);
    assert.equal(firstIdle.state.battle.tick,66);
    assert.equal(firstIdle.state.restore[target].hp,59);
    assert.equal(restoration.state.battle.tick,125);
    assert.deepEqual(restoration.receipt.restore.patches,[{
      seat:target,key:"hp",before:1000-damage,after:1000,delta:damage,reason:"training-restore",
    }]);
    assert.equal(restoration.receipt.hudBefore[target].hp,1000-damage);
    assert.equal(f.step().receipt.hudBefore[target].hp,1000);
    assert.deepEqual(pair(f.state.battle).map(a=>[a.hp,a.qi,a.fzqi]),[[1000,300,100],[1000,300,100]]);
    assert.equal(f.state.battle.phase,"battle");
  });
}

test("held neutral Ichigo J uses F135 grant, true J2 overlap and no training stamina debit",()=>{
  const f=fixture();
  for(let i=0;i<31;i++)f.step([{right:true},{left:true}]);
  f.step();
  const contacts=[],entries=[];
  for(let i=0;i<66;i++){
    const {state,receipt}=f.step(i<30?[{attack:true},{}]:[]);
    contacts.push(...receipt.contacts.map(c=>[c.id,c.sourceFrame,c.hpAfter]));
    if(state.battle.p1.attackEvent)entries.push(state.battle.p1.attackEvent);
    assert.equal(state.battle.p1.energy,100);
    assert.equal(state.battle.p2.energy,100);
    assert.equal(state.battle.p1.qi,300);
    assert.equal(state.battle.p2.qi,300);
  }
  assert.deepEqual(entries,[127,144]);
  assert.deepEqual(contacts,[["k1",131,960],["k2",148,910]]);
  assert.equal(f.state.battle.p1.frame,1);
});

test("Mode40 P2 ordinary J can hit living Ichigo through 20 → 0 → 0 HP",()=>{
 const f=fixture();const hits=[];
 let idle=0;
 for(let i=0;i<3500&&hits.length<51;i++){
  const {p1,p2}=f.state.battle,gap=p2.x-p1.x,move=Math.abs(gap)>38,free=p1.frame===1&&p2.frame===1&&!f.state.battle.freeze;
  idle=!move&&free?idle+1:0;
  const result=f.step([move?{[gap>0?"right":"left"]:true}:{},idle>2&&idle%2?{attack:true}:{}]);
  hits.push(...result.receipt.contacts);
 }
 assert.equal(hits.length,51);assert.deepEqual(hits.map(h=>h.hpAfter),Array.from({length:51},(_,i)=>Math.max(0,1000-20*(i+1))));
 assert.deepEqual(hits.slice(-2).map(h=>[h.hpBefore,h.hpAfter,h.hpLost,h.sourceFrame,h.effect.symbolId]),[[20,0,20,132,662],[0,0,0,132,662]]);
 assert(f.state.battle.p1.alive);assert.equal(f.state.battle.p1.frame,777);assert.equal(f.state.battle.freeze,3);
 let steps=0,lastHurt=0,healed;
 for(let i=0;i<120&&!healed;i++){const x=f.step();if(x.receipt.restore.worldRan)steps++;if(x.state.battle.p1.actionState===21)lastHurt=steps;
  healed=x.receipt.restore.patches.some(p=>p.seat==="p1"&&p.key==="hp"&&p.before===0&&p.after===1000);}
 assert(healed);assert.equal(steps-lastHurt,60);assert.equal(f.state.battle.phase,"battle");
});
