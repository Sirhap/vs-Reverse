import assert from "node:assert/strict";
import test from "node:test";
import {createStockTrainingWorld,createUnverifiedStockTrainingSimulation,isStockTrainingGroundDashReceipt,
  stepStockTrainingWorld} from "../core/stock-training-world.mjs";
import {localStockDrawable} from "../core/local-duel-actors.mjs";

const near=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} should match ${b}`);
const opts={1:{x:374.1,final:550.35,stopX:539.1,sign:1,travel:7.5,stop:46},
  2:{x:637.1,final:442.1,stopX:457.1,sign:-1,travel:10,stop:44}};
const key=(seat,input)=>seat===1?[input,{}]:[{},input];
function fixture(seat){
  let {state}=createUnverifiedStockTrainingSimulation({groundDashSeat:seat});
  return {get state(){return state;},step(input,options){
    const {state:next,receipt}=stepStockTrainingWorld(state,input,options);
    state=next;
    return {receipt,b:state.battle,actor:state.battle[`p${seat}`]};
  }};
}
function transition(f,kind,initial=null){
  let entry=initial;
  for(let i=0;i<65;i++){
    if(entry?.receipt.dash.events.some(e=>e.type===kind))return entry;
    entry=f.step();
  }
  assert.fail("missing "+kind);
}

for(const seat of [1,2])for(const parity of [0,1])test(`seat ${seat} held ground L, native entry parity ${parity}, tail and handoff`,()=>{
  const f=fixture(seat),spec=opts[seat],other=3-seat;
  for(let i=0;i<=parity;i++)f.step();
  const stand=f.state.battle[`p${seat}`],partner=f.state.battle[`p${other}`];
  const enter=f.step(key(seat,{dash:true}));
  const e=enter.receipt.dash.events[0];
  assert.deepEqual(e,{type:"dash-enter",frame:34,x:spec.x,y:570,facing:spec.sign,seat});
  assert(Object.isFrozen(e));
  assert(!isStockTrainingGroundDashReceipt(enter.receipt.dash));
  assert.equal(enter.actor.active,"dash");
  assert.equal(enter.actor.actionState,15);
  assert.equal(enter.actor.isAllowBeHit,false);
  assert.equal(enter.actor.isApplyG,false);
  assert.equal(enter.actor.energy,80);
  assert.equal(enter.actor.energyCooldown,parity?24:23);
  assert.equal(enter.actor.x,stand.x);
  if(parity){
    assert.equal(enter.actor.frame,34);
    assert.equal(enter.actor.isCross,false);
    assert.equal(enter.actor.vecX,0);
  }
  const launch=transition(f,"dash-launch",enter);
  assert.equal(launch.actor.frame,35);
  assert.equal(launch.actor.x,stand.x);
  assert(launch.actor.isCross);
  assert.equal(launch.actor.vecX,spec.travel*2*spec.sign);
  assert.equal(localStockDrawable(launch.actor).timeline,"dash");
  const first=f.step();
  near(first.actor.x,spec.x+spec.travel*spec.sign);
  assert.equal(first.receipt.dash.events.length,0);
  const stop=transition(f,"dash-stop");
  assert.equal(stop.actor.frame,spec.stop);
  assert.equal(stop.actor.actionState,0);
  assert(stop.actor.isAllowBeHit&&!stop.actor.isCross);
  assert(!stop.actor.isApplyG);
  assert.equal(stop.actor.active,"dash");
  near(stop.actor.x,spec.stopX);
  const full=f.step(key(seat,{attack:true}));
  near(full.actor.x,spec.stopX+spec.travel*spec.sign);
  assert.equal(full.actor.vecX,spec.travel*spec.sign);
  assert.equal(full.actor.active,"dash","state 0 in stop slice does not grant J");
  const half=f.step(key(seat,{jump:true}));
  near(half.actor.x,spec.final);
  assert(Math.abs(half.actor.vecX)===0);
  const idle=transition(f,"dash-idle");
  assert.equal(idle.receipt.dash.frame,49);
  assert.equal(idle.actor.frame,1);
  assert.equal(idle.actor.active,"move");
  assert(idle.actor.isApplyG&&idle.actor.isAllowBeHit);
  near(idle.actor.x,spec.final);
  assert.equal(idle.actor.energyCooldown,9);
  assert.equal(idle.actor.energy,80);
  assert.equal(idle.actor.hp,1000);
  assert.equal(idle.b[`p${other}`].x,partner.x);
  assert.equal(idle.b[`p${other}`].hp,1000);
  assert.equal(idle.receipt.contacts.length,0);
  const move=spec.sign===1?{right:true}:{left:true};
  f.step(key(seat,move));
  const paid=f.step();
  near(paid.actor.x,spec.final+(seat===1?3:4)*spec.sign);
  for(let i=0;i<70;i++)f.step();
  assert.equal(f.state.battle[`p${seat}`].energy,100);
  assert.equal(f.state.battle[`p${seat}`].energyCooldown,0);
  assert.equal(f.state.dash.phase,"idle");
});

test("standing proof rejects extra seat, unauthenticated art, down, airborne, and unavailable grant",()=>{
  assert.equal(createStockTrainingWorld({groundDashSeat:1,dashPack:{}}),null);
  assert.throws(()=>createUnverifiedStockTrainingSimulation({groundDashSeat:3}),TypeError);
  assert.throws(()=>createUnverifiedStockTrainingSimulation({groundDashSeat:2,allowKon:true}),TypeError);
  const f=fixture(1);
  f.step();
  assert.equal(f.step(key(2,{dash:true})).receipt.dash.phase,"waiting");
  assert.equal(f.step(key(1,{dash:true,down:true})).receipt.dash.phase,"waiting");
  assert.equal(f.step([{dash:true},{left:true}]).receipt.dash.phase,"waiting");
  assert.equal(f.state.battle.p1.energy,100);
  f.step(key(1,{jump:true}));
  for(let i=0;i<10;i++)assert.equal(f.step(key(1,{dash:true})).receipt.dash.phase,"waiting");
  assert(f.state.battle.p1.inAir);
});

test("paused dash keeps pose and energy; short opposite direction honors classic XOR without restarts",()=>{
  const f=fixture(1);
  f.step();f.step();
  const enter=f.step(key(1,{dash:true,left:true}));
  assert.equal(enter.actor.facing,-1);
  assert.equal(enter.actor.frame,34);
  for(let i=0;i<13;i++){
    const p=f.step([],{paused:true});
    assert.equal(p.actor.frame,34);
    assert.equal(p.actor.energyCooldown,24);
    assert(!p.receipt.worldRan);
    assert.deepEqual(p.receipt.dash.events,[]);
  }
  let numLaunch=0,numIdle=0;
  for(let i=0;i<45;i++){
    const p=f.step(key(1,{dash:true}));
    numLaunch+=p.receipt.dash.events.filter(e=>e.type==="dash-launch").length;
    numIdle+=p.receipt.dash.events.filter(e=>e.type==="dash-idle").length;
  }
  assert.equal(numLaunch,1);assert.equal(numIdle,1);
  near(f.state.battle.p1.x,197.85);
  const xor=fixture(1);
  xor.step();
  assert.equal(xor.step(key(1,{dash:true,left:true,right:true})).actor.facing,1);
});

test("after F49 both roles can genuinely walk the remaining gap and land a fresh ordinary J",()=>{
  for(const seat of [1,2]){
    const f=fixture(seat),direction=seat===1?{right:true}:{left:true};
    f.step();
    transition(f,"dash-idle",f.step(key(seat,{dash:true})));
    const gap=()=>f.state.battle.p2.x-f.state.battle.p1.x;
    for(let i=0;i<30&&gap()>43;i++)f.step(key(seat,direction));
    f.step();
    assert(gap()<43);
    f.step(key(seat,{attack:true}));
    let contact;
    for(let i=0;i<22&&!contact;i++)contact=f.step().receipt.contacts[0];
    assert(contact);
    assert.deepEqual([contact.attacker,contact.kind,contact.hpAfter],seat===1?["p1","hit",960]:["p2","hit",980]);
    assert.equal(f.state.dash.phase,"idle");
  }
});
