import test from "node:test";
import assert from "node:assert/strict";
import {createHomeLocalRoute} from "../core/stock-home-local-route.mjs";
const defer=()=>{let resolve;return {promise:new Promise(r=>{resolve=r;}),resolve};};
test("2P waits for its own actual menu confirmation and ready resources; navigation cancels a stale deferred build",async()=>{
  let builds=0,opens=[],messages=[],closes=0,disposes=0;const gate=defer();
  const lane=createHomeLocalRoute({prepare:()=>{builds++;return gate.promise;},reserve:()=>({close(){closes++;}}),
    alive:()=>true,onNotice:id=>messages.push(id),open:(r,cb,context)=>{opens.push([r,cb,context]);return true;}});
  assert.equal(builds,0);assert.equal(lane.open("old"),false);lane.confirm();assert.equal(builds,1);
  assert.equal(lane.open("A"),false);lane.cancel();assert.equal(closes,1);
  const route={unlock(){},dispose(){disposes++;}};gate.resolve(route);await gate.promise;await new Promise(queueMicrotask);
  assert.deepEqual(opens,[]);assert.equal(builds,1);
  lane.confirm();assert(lane.open("B"));assert.equal(opens[0][1],"B");assert.equal(closes,1);lane.dispose();assert.equal(disposes,1);
});
test("failed optional local owner leaves title available, never opens a CPU or mock board",async()=>{
  let opens=0,notices=[];const gate=defer(),lane=createHomeLocalRoute({prepare:()=>gate.promise,reserve:()=>null,
    alive:()=>true,onNotice:s=>notices.push(s),open:()=>{opens++;return true;}});
  lane.confirm();assert.equal(lane.open(()=>{}),false);gate.resolve(null);await gate.promise;await new Promise(queueMicrotask);
  assert.deepEqual(notices,["preparing","unavailable"]);assert.equal(opens,0);lane.dispose();
});
