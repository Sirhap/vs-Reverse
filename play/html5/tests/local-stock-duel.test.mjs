import test from "node:test";
import assert from "node:assert/strict";
import { createLocalStockActor, makeLocalStockStep, localStockDrawable } from "../core/local-duel-actors.mjs";
import { pushLocalStockBodies, resolveLocalStockContacts, localStockCatchKnownFailed } from "../core/local-duel-contact.mjs";
import { createLocalDuel, stepLocalDuel } from "../core/local-duel-state.mjs";
import * as narutoJ from "../core/stock-naruto-j.mjs";

const hooks = {
  stepActor: makeLocalStockStep({ narutoJ, capabilities: {
    p1: ["walk","jump","ground-j1","ground-j2"], p2: ["walk","jump","ground-j1","guard"],
  } }),
  pushBodies: pushLocalStockBodies,
  resolveContacts: resolveLocalStockContacts,
};
test("same local session: independent movement, original natural jump, guarded and unguarded contact", () => {
  let state = createLocalDuel({ createActor: createLocalStockActor });
  const step = (p1={},p2={}) => { state = stepLocalDuel(state, [p1,p2],hooks); return state; };
  step({right:true});
  const p2x = state.p2.x;
  assert.equal(state.p1.x, 374.1);
  step();
  assert.equal(state.p1.x,377.1);
  assert.equal(state.p2.x,p2x);
  let apex = state.p1.y;
  step({jump:true});
  for (let i=0;i<75;i++) {
    step();
    apex = Math.min(apex,state.p1.y);
  }
  assert.equal(apex,453.75);
  assert.equal(state.p1.frame,1);
  for (let i = 0; i < 31; i++) step({right:true},{left:true});
  step();
  assert.ok(state.p2.x - state.p1.x >= 37 && state.p2.x - state.p1.x <= 44);
  for (let i=0;i<9;i++) step({}, {down:true});
  assert.equal(state.p2.frame,1018);
  assert.equal(localStockDrawable(state.p2).timeline,"guard");
  step({attack:true}, {down:true});
  const contacts = [];
  for (let i=0;i<45;i++) contacts.push(...step({}, {down:contacts.length===0}).contacts);
  assert.deepEqual(contacts.map(x=>[x.kind,x.hpAfter]),[["block",998]]);
  assert.equal(state.p2.frame,1);
  step({attack:true});
  const next = [];
  for (let i=0;i<45;i++) next.push(...step().contacts);
  assert.deepEqual(next.map(x=>[x.kind,x.hpAfter]),[["hit",958]]);
});

test("Naruto can use his own authentic first J against grounded Ichigo without P1 input", () => {
  let state = createLocalDuel({ createActor: createLocalStockActor });
  for (let i = 0; i < 31; i++) state = stepLocalDuel(state, [{right:true},{left:true}],hooks);
  state = stepLocalDuel(state, [{},{}],hooks);
  state = stepLocalDuel(state, [{},{attack:true}],hooks);
  const contacts = [...state.contacts];
  for (let i=0;i<45;i++) {
    state = stepLocalDuel(state, [{},{}],hooks);
    contacts.push(...state.contacts);
  }
  assert.deepEqual(contacts.map(x=>[x.attacker,x.target,x.id,x.sourceFrame,x.hpAfter]),[["p2","p1","k1",132,980]]);
  assert.equal(state.p1.frame,1);
  assert.equal(state.p2.frame,1);
});

test("lethal ordinary held input dispatches an authored KO only behind approved result lane", () => {
  for (const enabled of [false,true]) {
    let state = createLocalDuel({createActor:createLocalStockActor});
    // Unit fixture only; the browser acceptance starts at original full life.
    state = {...state,p2:{...state.p2,x:417.1,hp:40}};
    const h={...hooks,allowOrdinaryGroundKo:enabled};
    state = stepLocalDuel(state,[{attack:true},{}],h);
    for(let t=0;t<22;t++) state=stepLocalDuel(state,[{},{}],h);
    if(enabled){
      assert.equal(state.phase,"ko-result");
      assert.equal(state.ko.result.winner,1);
      assert.equal(state.p2.hp,0);
      assert.equal(state.p2.alive,false);
      assert.equal(state.p2.frame,1033);
    }else{
      assert.equal(state.phase,"battle");
      assert.equal(state.p2.hp,40);
    }
  }
});

test("Mode21 Naruto direction+J falls back to original F128 when authored catch distance excludes a throw",()=>{
 let s=createLocalDuel({createActor:createLocalStockActor});const go=(p1={},p2={})=>s=stepLocalDuel(s,[p1,p2],hooks);
 for(let i=0;i<12;i++)go({},{left:true});const old=s.p2.x;
 go({},{left:true,attack:true});assert.equal(s.p2.active,"attack");assert.equal(s.p2.frame,128);assert.equal(s.p2.x,old-4);assert.equal(s.p2.facing,-1);assert.equal(s.p2.vecX,0);
 const frames=[],contacts=[];for(let i=0;i<35;i++){go();frames.push(s.p2.frame);contacts.push(...s.contacts);}
 assert(frames.includes(132));assert.equal(s.p2.frame,1);assert.equal(contacts.length,0);
 for(let i=0;i<30&&s.p2.x-s.p1.x>41;i++)go({right:true},{left:true});go();
 go({},{left:true,attack:true});assert.equal(s.p2.active,"attack");for(let i=0;i<48;i++){go();contacts.push(...s.contacts);}
 assert.deepEqual(contacts.map(x=>[x.attacker,x.sourceFrame,x.hpAfter]),[["p2",132,980]]);
});

test("Mode21 close buffered catch candidate stays unadmitted; absent cache cannot authorize fallback",()=>{
 let s=createLocalDuel({createActor:createLocalStockActor});const go=(p1={},p2={})=>s=stepLocalDuel(s,[p1,p2],hooks);
 for(let i=0;i<55&&s.p2.x-s.p1.x>15;i++)go({right:true},{left:true});
 for(let i=0;i<8;i++)go();
 assert(s.p2.x-s.p1.x<25);
 assert.equal(localStockCatchKnownFailed(s.p2,s.p1),false);
 go({},{left:true,attack:true});assert.notEqual(s.p2.active,"attack");
 const a=createLocalStockActor("naruto",{slot:"p2",x:640,y:570,facing:-1}),b=createLocalStockActor("ichigo",{slot:"p1",x:380,y:570,facing:1});
 assert(localStockCatchKnownFailed(a,b));assert(!localStockCatchKnownFailed({...a,cachedBodyFrame:null},b));
});
