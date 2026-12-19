import test from "node:test";
import assert from "node:assert/strict";
import { createLocalStockActor, makeLocalStockStep, localStockDrawable } from "../core/local-duel-actors.mjs";
import { pushLocalStockBodies, resolveLocalStockContacts } from "../core/local-duel-contact.mjs";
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
