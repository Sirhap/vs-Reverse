import test from "node:test";
import assert from "node:assert/strict";
import {
  createStockTrainingRestoreState,isStockTrainingRestoreReceipt,isStockTrainingRestoreState,
  stepStockTrainingRestore,
} from "../core/stock-training-restore.mjs";

const defaultSeat=Object.freeze({hp:1000,hpMax:1000,actionState:0,qi:0,fzqi:100});
function fixture(start={}){
  let stats={p1:{...defaultSeat,...start.p1},p2:{...defaultSeat,...start.p2}};
  const init=createStockTrainingRestoreState(stats);
  let {state}=init;
  stats=structuredClone(init.receipt.seats);
  function step(delta={},opts={worldRan:true}){
    for(const seat of ["p1","p2"])Object.assign(stats[seat],delta[seat]);
    const result=stepStockTrainingRestore(state,stats,opts);
    state=result.state;
    stats=structuredClone(result.receipt.seats);
    return result;
  }
  return {init,step,get state(){return state;},get stats(){return stats;}};
}
const restored=r=>r.patches.map(({seat,key,delta})=>[seat,key,delta]);

test("Mode40 initialization assigns both Qi before any wall and leaves FZ/stamina alone",()=>{
  const input={p1:{...defaultSeat,qi:27,fzqi:45,energy:13},p2:{...defaultSeat,qi:300}};
  const init=createStockTrainingRestoreState(input);
  assert(isStockTrainingRestoreState(init.state));
  assert(isStockTrainingRestoreReceipt(init.receipt));
  assert(!isStockTrainingRestoreState({...init.state}));
  assert(!isStockTrainingRestoreReceipt({...init.receipt}));
  assert(Object.isFrozen(init.state.p1)&&Object.isFrozen(init.receipt.seats.p2)&&Object.isFrozen(init.receipt.patches[0]));
  assert.equal(init.state.wall,0);
  assert.deepEqual(init.state.p1,{});
  assert.deepEqual(init.state.p2,{});
  assert.deepEqual(restored(init.receipt),[["p1","qi",273],["p2","qi",0]]);
  assert.deepEqual(init.receipt.seats.p1,{hp:1000,hpMax:1000,actionState:0,qi:300,fzqi:45});
  assert.equal(input.p1.energy,13);
  assert.equal(input.p1.qi,27);
  assert.throws(()=>stepStockTrainingRestore({...init.state},input,{worldRan:true}),TypeError);
});

test("contact and thaw count, held hitstop and manual pause do not; 21/22 alone relatch",()=>{
  const trial=fixture();
  const contact=trial.step({p2:{hp:960,actionState:21}});
  assert.equal(contact.state.p2.hp,60);
  for(let i=0;i<23;i++){
    const hold=trial.step({}, {worldRan:false});
    assert.equal(hold.state.p2.hp,60);
    assert.equal(hold.state.world,1);
    assert.deepEqual(hold.receipt.patches,[]);
  }
  assert.equal(trial.step({p2:{actionState:22}}).state.p2.hp,60);
  const thaw=trial.step({p2:{actionState:24}});
  assert.equal(thaw.state.p2.hp,59);
  for(let i=0;i<58;i++)trial.step({p2:{actionState:23}});
  assert.equal(trial.state.p2.hp,1);
  const manual=trial.step({}, {worldRan:false});
  assert.equal(manual.state.p2.hp,1);
  assert.equal(manual.receipt.seats.p2.hp,960);
  const full=trial.step();
  assert.equal(full.state.p2.hp,0);
  assert.deepEqual(restored(full.receipt),[["p2","hp",40]]);
  assert.equal(full.receipt.seats.p2.actionState,23,"restore does not change hurt/down/death state");
});

test("plain HP deficits and independently spent Qi/FZ arm at t0 without predecrement",()=>{
  const trial=fixture({p1:{hp:450,hpMax:450}});
  assert.deepEqual(trial.step({p1:{hp:425},p2:{qi:200}}).state.p1,{hp:120,qi:0,fzqi:0});
  const staggered=trial.step({p2:{fzqi:0}});
  assert.deepEqual(staggered.state.p2,{hp:0,qi:119,fzqi:120});
  for(let i=0;i<118;i++)trial.step();
  assert.deepEqual(trial.state.p2,{hp:0,qi:1,fzqi:2});
  assert.deepEqual(restored(trial.step().receipt),[["p1","hp",25],["p2","qi",100]]);
  assert.deepEqual(restored(trial.step().receipt),[["p2","fzqi",100]]);
});

test("disabled expiry is not retroactive, preserves all gate state, and rearms from zero",()=>{
  const trial=fixture();
  const disabled={worldRan:true,flags:{RECOVER_HP:false,RECOVER_QI:false,RECOVER_FZ_QI:false}};
  trial.step({p1:{hp:920,qi:190,fzqi:50}},disabled);
  for(let i=0;i<119;i++)trial.step({},disabled);
  assert.deepEqual(trial.state.p1,{hp:1,qi:1,fzqi:1});
  assert.deepEqual(trial.step({},disabled).receipt.patches,[]);
  const reenabled=trial.step();
  assert.deepEqual(reenabled.state.p1,{hp:120,qi:120,fzqi:120});
  assert.deepEqual(reenabled.receipt.patches,[]);
  for(let i=0;i<119;i++)trial.step({},disabled);
  const onlyFZ=trial.step({}, {worldRan:true,flags:{RECOVER_HP:false,RECOVER_QI:false,RECOVER_FZ_QI:true}});
  assert.deepEqual(restored(onlyFZ.receipt),[["p1","fzqi",50]]);
  assert.equal(onlyFZ.receipt.seats.p1.hp,920);
  assert.equal(onlyFZ.receipt.seats.p1.qi,190);
});

test("positive counters ignore interim caps; exact assignments preserve native order",()=>{
  const trial=fixture();
  const all={hp:990,qi:275,fzqi:25};
  trial.step({p1:all,p2:all});
  const interim=trial.step({p1:{hp:1000,qi:300,fzqi:100}});
  assert.deepEqual(interim.state.p1,{hp:119,qi:119,fzqi:119});
  for(let i=0;i<118;i++)trial.step();
  const expired=trial.step();
  assert.deepEqual(restored(expired.receipt),[
    ["p1","hp",0],["p1","qi",0],["p1","fzqi",0],["p2","hp",10],["p2","qi",25],["p2","fzqi",75],
  ]);
});

test("hurt at full restores its latch regardless of flag; over-cap FZ is not an exact maximum",()=>{
  const trial=fixture();
  const hurt=trial.step({p1:{actionState:21,fzqi:100.1}},{worldRan:true,flags:{RECOVER_HP:false}});
  assert.deepEqual(hurt.state.p1,{hp:60,qi:0,fzqi:120});
  assert.equal(hurt.receipt.seats.p1.fzqi,100.1);
  assert.equal(trial.step({p1:{actionState:22}}).state.p1.hp,60);
  assert.equal(trial.step({p1:{actionState:0}}).state.p1.hp,59);
});
