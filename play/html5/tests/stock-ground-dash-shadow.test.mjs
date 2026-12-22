import test from "node:test";
import assert from "node:assert/strict";
import {createStockGroundDashShadow,isStockGroundDashShadowReadState} from "../core/stock-ground-dash-shadow.mjs";

function fixture(fighter="ichigo"){
  const seat=fighter==="ichigo"?1:2,authorized=new WeakSet();
  const clock=createStockGroundDashShadow({acceptReceipt:r=>authorized.has(r)});
  const receipt=(type,frame,phase)=> {
    const r=Object.freeze({seat,fighter,frame,phase,events:Object.freeze([Object.freeze({type,frame,seat})])});
    authorized.add(r);
    return r;
  };
  const actor=(frame,x=500)=>({active:"dash",pose:"dash",slot:`p${seat}`,id:fighter,frame,x:x+100,renderX:x,
    y:600,renderY:570,facing:seat===1?1:-1});
  return {clock,receipt,actor,seat};
}

test("only owned F35 launch starts, captures previous rendered anchor on effect callback 3, newest first",()=>{
  for(const fighter of ["ichigo","naruto"]){
    const {clock,receipt,actor,seat}=fixture(fighter);
    const launch=receipt("dash-launch",35,"motion");
    assert.equal(clock.consume({...launch}),false);
    assert.equal(clock.consume(launch),true);
    assert.equal(clock.consume(launch),false);
    assert.equal(clock.read().oldestFirst.length,0);
    clock.advance(false,actor(35));
    for(let fx=1;fx<=6;fx++)clock.advance(true,actor(35+fx,500+fx));
    const state=clock.read();
    assert(isStockGroundDashShadowReadState(state));
    assert(!isStockGroundDashShadowReadState({...state}));
    assert.deepEqual(state.oldestFirst.map(x=>x.id),[1,2]);
    assert.deepEqual(state.paintOrder.map(x=>x.id),[2,1]);
    const [fresh]=state.paintOrder;
    assert.deepEqual([fresh.fighterId,fresh.seat,fresh.capturedAtFx,fresh.frame,fresh.x,fresh.y,fresh.facing,fresh.alpha],
      [fighter,seat,6,41,506,570,seat===1?1:-1,.8-.1]);
    assert.deepEqual(fresh.rgbOffset,seat===1?[-200,-200,-200]:[255,0,0]);
  }
});

test("brake is not a stop, F49 marks no additional captures; tails use source splice skip",()=>{
  const {clock,receipt,actor}=fixture("naruto");
  clock.consume(receipt("dash-launch",35,"motion"));
  for(let i=1;i<=5;i++)clock.advance(true,actor(37));
  assert.equal(clock.consume(receipt("dash-stop",44,"brake")),false);
  clock.advance(true,actor(44));
  clock.advance(false,actor(48));
  assert.deepEqual(clock.read().oldestFirst.map(r=>r.frame),[37,44]);
  for(let i=7;i<=9;i++)clock.advance(true,actor(48));
  assert.equal(clock.consume(receipt("dash-idle",49,"idle")),true);
  assert.deepEqual(clock.read().oldestFirst.map(r=>r.frame),[37,44,48]);
  clock.advance(true,actor(48));
  const before=clock.read().oldestFirst.find(r=>r.id===2).alpha;
  clock.advance(true,actor(48));
  const after=clock.read();
  assert.equal(after.oldestFirst.find(r=>r.id===2).alpha,before);
  assert(after.events.some(e=>e.type==="shadow-bitmap-remove"&&e.id===1&&e.skippedSuccessor===2));
  assert(!after.active&&after.retained);
  for(let i=0;i<20&&clock.read().oldestFirst.length;i++)clock.advance(true,actor(48));
  assert.deepEqual(clock.read().oldestFirst,[]);
  assert(clock.read().retained);
  clock.advance(true,actor(48));
  assert(!clock.read().retained);
  assert.equal(clock.read().events[0].type,"shadow-view-remove");
});

test("held prior actor still gets independent snapshots; manual pause is no callbacks",()=>{
  const {clock,receipt,actor}=fixture();
  clock.consume(receipt("dash-launch",35,"motion"));
  const same=actor(35,374.1);
  for(let i=0;i<9;i++)clock.advance(true,same);
  const before=clock.read();
  assert.deepEqual(before.paintOrder.map(x=>x.frame),[35,35,35]);
  for(let i=0;i<10;i++)assert.deepEqual(clock.read(),before);
});

test("a renewed dash reuses the fading view's capture cadence rather than resetting its counter",()=>{
  const {clock,receipt,actor}=fixture();
  clock.consume(receipt("dash-launch",35,"motion"));
  for(let i=0;i<5;i++)clock.advance(true,actor(37));
  assert.equal(clock.read().oldestFirst.length,1); // Two callbacks since the last capture.
  clock.consume(receipt("dash-idle",49,"idle"));
  clock.advance(true,actor(1)); // Stopped effects fade without advancing capture cadence.
  clock.consume(receipt("dash-launch",35,"motion"));
  clock.advance(true,actor(35));
  assert.equal(clock.read().oldestFirst.length,2);
});
