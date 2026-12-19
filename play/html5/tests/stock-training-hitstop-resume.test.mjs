import test from "node:test";
import assert from "node:assert/strict";
import {createUnverifiedStockTrainingSimulation,stepStockTrainingWorld} from "../core/stock-training-world.mjs";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";

function hitFixture(opts={}){
  let {state}=createUnverifiedStockTrainingSimulation(opts);
  function step(input,options){
    const result=stepStockTrainingWorld(state,input,options);
    state=result.state;
    return result.receipt;
  }
  for(let i=0;i<31;i++)step([{right:true},{left:true}]);
  step();
  step([{attack:true},{}]);
  let hit;
  for(let i=0;i<22&&!hit;i++){
    const r=step();
    if(r.contacts.length)hit=r;
  }
  assert(hit);
  assert.equal(state.battle.freeze,3);
  return {step,hit,get state(){return state;}};
}

test("real Mode40 impact→manual pause→early resume runs world over genuine 3→2→1→0 residue",()=>{
  const f=hitFixture();
  const hitTick=f.state.battle.tick,hitClock=f.state.battle.clock.snapshot(),hurtX=f.state.battle.p2.x;
  assert(f.hit.hitstop.restarted);
  assert.equal(f.hit.contacts[0].hpAfter,960);
  for(let i=0;i<19;i++){
    // A resume flag on a blocked/Continue wall is not usable yet.
    const r=f.step([{jump:true},{}],{paused:true,resumeHitstop:true});
    assert.deepEqual(r.hitstop,{before:3,after:3,authorized:false,throughResidual:false,restarted:false});
    assert(!r.worldRan&&!r.hudRan);
    assert.equal(f.state.battle.tick,hitTick);
    assert.equal(f.state.battle.p2.x,hurtX);
    assert.deepEqual(f.state.battle.clock.snapshot(),hitClock);
    assert.equal(f.state.restore.world,hitTick);
  }
  const r=f.step([], {resumeHitstop:true});
  assert.deepEqual(r.hitstop,{before:3,after:2,authorized:true,throughResidual:true,restarted:false});
  assert(r.worldRan&&r.hudRan);
  assert.equal(f.state.battle.tick,hitTick+1);
  assert.equal(f.state.restore.world,hitTick+1);
  assert(f.state.resumingHitstop);
  assert.notEqual(f.state.battle.p2.x,hurtX);
  const t=f.step();
  assert.deepEqual(t.hitstop,{before:2,after:1,authorized:false,throughResidual:true,restarted:false});
  assert(t.worldRan&&f.state.resumingHitstop);
  const zero=f.step();
  assert.deepEqual(zero.hitstop,{before:1,after:0,authorized:false,throughResidual:false,restarted:false});
  assert(zero.worldRan&&!f.state.resumingHitstop);
  assert.equal(f.state.battle.tick,hitTick+3);
  assert.equal(f.state.battle.p2.hp,960);
});

test("caller flag without manual pause is inert; a new manual pause cancels prior carry",()=>{
  const f=hitFixture();
  const rejected=f.step([], {resumeHitstop:true});
  assert(!rejected.hitstop.authorized);
  assert(!rejected.worldRan);
  assert.equal(f.state.battle.freeze,2);
  f.step([], {paused:true});
  assert(f.step([], {resumeHitstop:true}).hitstop.authorized);
  assert(f.state.resumingHitstop&&f.state.battle.freeze===1);
  const again=f.step([], {paused:true});
  assert(!f.state.resumingHitstop&&again.hitstop.after===1);
  assert(!again.worldRan);
  const normal=f.step();
  assert(normal.worldRan&&!normal.hitstop.authorized&&!normal.hitstop.throughResidual);

  const g=hitFixture();
  g.step([], {paused:true});
  g.step([], {resumeHitstop:true}); // real residual 2
  g.step([], {paused:true});
  const noCue=g.step();
  assert.deepEqual(noCue.hitstop,{before:2,after:1,authorized:false,throughResidual:false,restarted:false});
  assert(!noCue.worldRan);
  assert(g.step().worldRan);
});

test("assist-capable fixtures never accept the ordinary-only early-resume rule",()=>{
  for(const opts of [{allowKon:true},{allowGarra:true},{allowSequentialAssists:true}]){
    const f=hitFixture(opts);
    f.step([], {paused:true});
    const r=f.step([], {resumeHitstop:true});
    assert(!r.worldRan);
    assert.equal(r.hitstop,undefined);
    assert.equal(f.state.battle.freeze,2);
  }
});

test("low-level source callback replaces residual hitstop when a fresh contact starts a new freeze",()=>{
  let restarts=[];
  const seeded={...createLocalDuel({createActor:createLocalStockActor,fightTime:-1}),freeze:3};
  const hooks={
    stepActor:a=>a,pushBodies:(p1,p2)=>({p1,p2}),
    resolveContacts:(p1,p2)=>({p1,p2,freeze:3,contacts:[{fixtureOnly:true}]}),
    onHitstopRestart(n){restarts.push(n);},
  };
  // Fake contact payload only at the shared-hook unit boundary, not a claim
  // of a source J trade; prove the authored fresh counter beats residual 2.
  const hit=stepLocalDuel(seeded,[],{...hooks,continueResidualHitstop:true});
  assert.equal(hit.tick,1);
  assert.equal(hit.freeze,3);
  assert.deepEqual(restarts,[3]);
  restarts=[];
  const held=stepLocalDuel(hit,[],hooks);
  assert.equal(held.freeze,2);
  assert.equal(held.tick,1);
  assert.deepEqual(held.contacts,[]);
  assert.deepEqual(restarts,[]);
});
